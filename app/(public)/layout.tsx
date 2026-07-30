import type { ReactNode } from "react";

import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { PublicSessionProvider } from "@/components/providers/public-session-provider";

type PublicLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <PublicSessionProvider>
      <div className="flex min-h-full flex-col bg-(--public-bg) text-(--public-text-primary)">
        <Navbar />

        <main className="flex-1">{children}</main>

        <Footer />
      </div>
    </PublicSessionProvider>
  );
}
