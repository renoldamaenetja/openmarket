import { Suspense } from "react";
import LoginForm from "./LoginForm";

export const metadata = {
  title: "Sign in",
  description: "Sign in or create your OPENMARKET account.",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-[70vh] flex items-center justify-center p-6">
          <div className="soft-card p-8 w-full max-w-md h-80 animate-pulse" />
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
