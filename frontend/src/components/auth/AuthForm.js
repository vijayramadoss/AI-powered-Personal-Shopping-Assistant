"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import { useAssistant } from "@/context/AssistantContext";
import { useAuth } from "@/context/AuthContext";
import { safeNextPath } from "@/lib/redirect";
import { SITE_NAME } from "@/lib/site";

// Login and registration behave the same way, so they share this form.
// Each page passes its own fields and the function to run on submit.
function AuthForm({ title, fields, submitLabel, busyLabel, onSubmit, footer }) {
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const { setOpen } = useAssistant();

  // An assistant left open would cover the form.
  useEffect(() => setOpen(false), [setOpen]);

  async function handleSubmit(event) {
    event.preventDefault();
    const details = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError(null);
    try {
      await onSubmit(details);
    } catch (caught) {
      setError(caught);
      setBusy(false);
    }
  }

  const fieldErrors = error?.fields ?? {};
  const showGeneralError = error && Object.keys(fieldErrors).length === 0;

  return (
    <div className="mx-auto w-full max-w-sm px-4 py-12 sm:py-16">
      {/* The logo is also the way back to the shop. */}
      <Link href="/" className="mb-6 block text-center text-3xl font-bold tracking-tight text-accent">
        {SITE_NAME}
      </Link>
      <div className="rounded-md border border-line p-6">
        <h1 className="text-xl font-semibold">{title}</h1>

        {showGeneralError && (
          <p role="alert" className="mt-5 rounded-md border border-danger px-3 py-2.5 text-sm text-danger">
            {error.message}
          </p>
        )}

        {/* noValidate: the backend's messages are shown, so the rules live in one place. */}
        <form onSubmit={handleSubmit} noValidate method="post" className="mt-6 space-y-5">
          {fields.map((field) => (
            <FormField key={field.name} {...field} error={fieldErrors[field.name]} />
          ))}
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? busyLabel : submitLabel}
          </Button>
        </form>

        <p className="mt-6 text-sm text-muted">
          {footer.text}{" "}
          <Link href={footer.href} className="font-medium text-accent hover:underline">
            {footer.linkLabel}
          </Link>
        </p>
      </div>
    </div>
  );
}

// Sends logged-in visitors onwards. Successful logins take this same route.
function useLeaveWhenLoggedIn() {
  const { user } = useAuth();
  const router = useRouter();
  const next = useSearchParams().get("next");

  useEffect(() => {
    if (user) router.replace(safeNextPath(next));
  }, [user, next, router]);

  return { leaving: Boolean(user), query: next ? `?next=${encodeURIComponent(next)}` : "" };
}

export function LoginForm() {
  const { login } = useAuth();
  const { leaving, query } = useLeaveWhenLoggedIn();
  if (leaving) return null;

  return (
    <AuthForm
      title="Log in"
      fields={[
        { name: "email", label: "Email", type: "email", autoComplete: "email" },
        { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
      ]}
      submitLabel="Log in"
      busyLabel="Logging in"
      onSubmit={login}
      footer={{ text: "New here?", linkLabel: "Create an account", href: `/register${query}` }}
    />
  );
}

export function RegisterForm() {
  const { register } = useAuth();
  const { leaving, query } = useLeaveWhenLoggedIn();
  if (leaving) return null;

  return (
    <AuthForm
      title="Create your account"
      fields={[
        { name: "name", label: "Username", type: "text", autoComplete: "username" },
        { name: "email", label: "Email", type: "email", autoComplete: "email" },
        {
          name: "password",
          label: "Password",
          type: "password",
          autoComplete: "new-password",
          hint: "At least 8 characters",
        },
      ]}
      submitLabel="Create account"
      busyLabel="Creating account"
      onSubmit={register}
      footer={{ text: "Already have an account?", linkLabel: "Log in", href: `/login${query}` }}
    />
  );
}
