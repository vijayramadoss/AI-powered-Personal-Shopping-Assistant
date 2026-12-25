import { Suspense } from "react";
import { LoginForm } from "@/components/auth/AuthForm";

export const metadata = { title: "Log in" };

// The form reads ?next= from the address, which is only known in the browser,
// so Next.js asks for a Suspense boundary around it.
export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
