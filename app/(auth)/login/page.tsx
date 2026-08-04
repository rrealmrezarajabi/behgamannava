import { LoginForm } from "@/features/auth";

export default function LoginPage() {
  return (
    <div className="dark relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-10 text-foreground before:absolute before:-top-48 before:left-1/2 before:size-96 before:-translate-x-1/2 before:rounded-full before:bg-primary/12 before:blur-3xl">
      <div className="w-full max-w-md">
        <LoginForm />
      </div>
    </div>
  );
}
