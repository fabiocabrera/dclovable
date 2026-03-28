import React, { createContext, useContext, useMemo, useState } from "react";
import { LoginInput, RegisterInput, User } from "@/types/auth";
import {
  bootstrapAuth,
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from "@/services/auth-service";
import { bootstrapSimulations } from "@/services/simulation-service";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (input: LoginInput) => User;
  register: (input: RegisterInput) => User;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

function getInitialUser(): User | null {
  bootstrapAuth();
  bootstrapSimulations();
  return getCurrentUser();
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => getInitialUser());

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login: (input) => {
        const authenticatedUser = loginUser(input);
        setUser(authenticatedUser);
        return authenticatedUser;
      },
      register: (input) => {
        const registeredUser = registerUser(input);
        setUser(registeredUser);
        return registeredUser;
      },
      logout: () => {
        logoutUser();
        setUser(null);
      },
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
