"use client";

import type { ReactNode } from "react";
import { SessionProvider } from "next-auth/react";

type PublicSessionProviderProps = {
  children: ReactNode;
};

export function PublicSessionProvider({
  children,
}: PublicSessionProviderProps) {
  return <SessionProvider>{children}</SessionProvider>;
}
