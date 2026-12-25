"use client";

import Link from "next/link";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { assistantApi } from "@/lib/api";

export default function AskQuestion({ slug }) {
  const { user, status } = useAuth();
  const [question, setQuestion] = useState("");
  const [state, setState] = useState({ busy: false, asked: "", result: null, error: null });

  async function handleSubmit(event) {
    event.preventDefault();
    const asked = question.trim();
    if (!asked) return;
    setState({ busy: true, asked, result: null, error: null });
    try {
      const result = await assistantApi.ask(slug, asked);
      setState({ busy: false, asked, result, error: null });
      setQuestion("");
    } catch (error) {
      setState({ busy: false, asked, result: null, error });
    }
  }

  if (status === "loading") return null;

  return (
    <section className="mt-8 rounded-md border border-line text-sm">
      <h2 className="border-b border-line px-4 py-3 text-base font-semibold">Ask about this product</h2>
      <div className="px-4 py-3">
        {!user ? (
          <p>
            <Link
              href={`/login?next=${encodeURIComponent(`/products/${slug}`)}`}
              className="text-accent underline"
            >
              Log in
            </Link>{" "}
            to ask a question.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              maxLength={300}
              aria-label="Your question about this product"
              placeholder="What is in the box?"
              className="h-11 min-w-0 flex-1 rounded-md border border-line px-3 text-base focus:outline-2 focus:outline-accent sm:text-sm"
            />
            <Button type="submit" disabled={state.busy || !question.trim()}>
              {state.busy ? "Checking…" : "Ask"}
            </Button>
          </form>
        )}

        <div aria-live="polite">
          {state.error && (
            <p role="alert" className="mt-3 text-danger">
              {state.error.fields?.question ?? state.error.message}
            </p>
          )}
          {state.result && (
            <div className="mt-4">
              <p className="font-medium">{state.asked}</p>
              <p className="mt-1 leading-relaxed">{state.result.answer}</p>
              {state.result.sources.length > 0 && (
                <p className="mt-1 text-xs text-muted">From: {state.result.sources.join(", ")}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
