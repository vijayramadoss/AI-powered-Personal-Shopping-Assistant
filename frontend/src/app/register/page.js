import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/AuthForm";

export const metadata = { title: "Create account" };

// The form reads ?next= from the address, which is only known in the browser,
// so Next.js asks for a Suspense boundary around it.
export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
