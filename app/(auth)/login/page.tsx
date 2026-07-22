import { LoginForm } from "@/features/auth";

export default function LoginPage() {
  return (
    <div className="dark flex min-h-screen items-center justify-center bg-background px-4 py-10 text-foreground">
      <div className="w-full max-w-md">
        <LoginForm />
      </div>
    </div>
  );
}
