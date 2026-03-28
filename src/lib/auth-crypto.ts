const HASH_SEED = 5381;

// Local-only hash for MVP persistence. This is not suitable for production auth.
export function hashPassword(password: string): string {
  let hash = HASH_SEED;
  for (let index = 0; index < password.length; index += 1) {
    hash = (hash * 33) ^ password.charCodeAt(index);
  }

  return (hash >>> 0).toString(16);
}

export function getAvatarInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
