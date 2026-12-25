"use client";

import Link from "next/link";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { assistantApi } from "@/lib/api";

export default function Explanation({ slugs }) {
  const { user, status } = useAuth();
  const [useCase, setUseCase] = useState("");
  const [state, setState] = useState({ busy: false, result: null, error: null });

  async function handleSubmit(event) {
    event.preventDefault();
    setState({ busy: true, result: null, error: null });
    try {
      const { explanation } = await assistantApi.explain(slugs, useCase);
      setState({ busy: false, result: explanation, error: null });
    } catch (error) {
      setState({ busy: false, result: null, error });
    }
  }

  if (status === "loading") return null;

  return (
    <section className="mt-10 max-w-2xl border-t border-line pt-6 text-sm">
      <h2 className="text-lg font-semibold">Which one should you buy?</h2>
      {!user ? (
        <p className="mt-2">
          <Link
            href={`/login?next=${encodeURIComponent(`/compare?p=${slugs.join(",")}`)}`}
            className="text-accent underline"
          >
            Log in
          </Link>{" "}
          to have the assistant explain the differences.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            value={useCase}
            onChange={(event) => setUseCase(event.target.value)}
            maxLength={100}
            aria-label="What will you use it for?"
            placeholder="What will you use it for? (optional)"
            className="h-11 min-w-0 flex-1 rounded-md border border-line px-3 text-base focus:outline-2 focus:outline-accent sm:text-sm"
          />
          <Button type="submit" disabled={state.busy}>
            {state.busy ? "Comparing…" : "Explain the differences"}
          </Button>
        </form>
      )}

      {state.error && (
        <p role="alert" className="mt-3 text-danger">
          {state.error.message}
        </p>
      )}

      {state.result && (
        <div aria-live="polite" className="mt-4">
          <p className="leading-relaxed">{state.result.summary}</p>
          {state.result.products.map((product) => (
            <div key={product.slug} className="mt-4">
              <h3 className="font-medium">{product.name}</h3>
              <p>{product.bestFor}</p>
              <p className="text-muted">Drawback: {product.drawback}</p>
            </div>
          ))}
          <p className="mt-4 text-xs text-muted">Written by AI from the table above. It can be wrong.</p>
        </div>
      )}
    </section>
  );
}
