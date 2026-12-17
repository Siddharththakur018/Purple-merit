"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { readSession, saveSession, subscribeSession } from "@/lib/demo-accounts";

type AuthState = {
  user: { email: string } | { phone: string } | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (contact: string) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const contact = useSyncExternalStore(subscribeSession, readSession, () => undefined);
  const user = !contact ? null : contact.includes("@") ? { email: contact } : { phone: contact };

  return (
    <AuthContext.Provider value={{
      user,
      isLoading: contact === undefined,
      isAuthenticated: !!user,
      signIn: saveSession,
      logout: () => saveSession(null),
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth requires an AuthProvider");
  return auth;
}
