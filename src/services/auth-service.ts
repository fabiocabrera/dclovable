import { seedUsers } from "@/data/seed";
import { getAvatarInitials, hashPassword } from "@/lib/auth-crypto";
import { LoginInput, RegisterInput, User } from "@/types/auth";
import { readStorage, writeStorage } from "./storage";

const USERS_KEY = "domus-capital:users";
const SESSION_KEY = "domus-capital:session-user-id";

export function bootstrapAuth(): void {
  const users = readStorage<User[]>(USERS_KEY, []);
  if (users.length === 0) {
    writeStorage(USERS_KEY, seedUsers);
  }
}

export function getUsers(): User[] {
  return readStorage<User[]>(USERS_KEY, []);
}

export function getCurrentUserId(): string | null {
  return readStorage<string | null>(SESSION_KEY, null);
}

export function getCurrentUser(): User | null {
  const currentUserId = getCurrentUserId();
  if (!currentUserId) {
    return null;
  }

  return getUsers().find((user) => user.id === currentUserId) ?? null;
}

export function loginUser({ email, password }: LoginInput): User {
  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = hashPassword(password);
  const user = getUsers().find(
    (candidate) =>
      candidate.email.toLowerCase() === normalizedEmail &&
      candidate.passwordHash === passwordHash,
  );

  if (!user) {
    throw new Error("Credenciais inválidas.");
  }

  writeStorage(SESSION_KEY, user.id);
  return user;
}

export function registerUser({ name, email, password }: RegisterInput): User {
  const normalizedEmail = email.trim().toLowerCase();
  const users = getUsers();
  const existingUser = users.find((candidate) => candidate.email.toLowerCase() === normalizedEmail);
  if (existingUser) {
    throw new Error("Já existe uma conta cadastrada com este e-mail.");
  }

  const user: User = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(password),
    plan: "Starter",
    avatarInitials: getAvatarInitials(name),
    createdAt: new Date().toISOString().split("T")[0],
  };

  writeStorage(USERS_KEY, [user, ...users]);
  writeStorage(SESSION_KEY, user.id);
  return user;
}

export function logoutUser(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(SESSION_KEY);
}
