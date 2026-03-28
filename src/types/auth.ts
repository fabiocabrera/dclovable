export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  plan: string;
  avatarInitials: string;
  createdAt: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}
