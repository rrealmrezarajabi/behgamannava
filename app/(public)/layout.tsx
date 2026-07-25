import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { auth } from "@/shared/auth/auth";

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <div className="flex min-h-full flex-col bg-(--public-bg) text-(--public-text-primary)">
      <Navbar showAdminLink={Boolean(session?.user)} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
