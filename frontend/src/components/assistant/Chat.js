"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import { useCart } from "@/context/CartContext";
import { assistantApi } from "@/lib/api";
import CartConfirm from "./CartConfirm";
import CompareLink from "./CompareLink";
import RecommendedProduct from "./RecommendedProduct";

const EXAMPLES = [
  "A laptop for programming under ₹60,000",
  "Headphones for travelling",
  "A phone with a good camera under ₹30,000",
];

export default function Chat({ open, onOpenProduct }) {
  const [messages, setMessages] = useState(null); // null while loading
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(null); // the message being answered
  const [error, setError] = useState(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const [answering, setAnswering] = useState(false); // confirming or cancelling
  const { reload: reloadCart } = useCart();

  const load = useCallback(async () => {
    try {
      const data = await assistantApi.getMessages();
      setMessages(data.messages);
      setError(null);
    } catch (caught) {
      setError({ message: caught.message, retry: "load" });
    }
  }, []);

  useEffect(() => {
    // State is only set after the request finishes, not during the effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  // Show the newest question at the top of the list, with the answer below it.
  useEffect(() => {
    if (!open) return;
    const questions = listRef.current.querySelectorAll("[data-question]");
    questions[questions.length - 1]?.scrollIntoView({ block: "start" });
  }, [open, messages, pending]);

  useEffect(() => {
    if (open) inputRef.current.focus();
  }, [open]);

  async function send(text) {
    setPending(text);
    setDraft("");
    setError(null);
    try {
      const data = await assistantApi.send(text);
      setMessages(data.messages);
    } catch (caught) {
      setError({ message: caught.fields?.message ?? caught.message, retry: text });
    } finally {
      setPending(null);
    }
  }

  // The only way the assistant's cart proposals are ever carried out.
  async function answerAction(actionId, confirmed) {
    setAnswering(true);
    setError(null);
    try {
      const data = await assistantApi[confirmed ? "confirm" : "cancel"](actionId);
      setMessages(data.messages);
    } catch (caught) {
      await load(); // drops buttons that no longer apply
      setError({ message: caught.message });
    } finally {
      setAnswering(false);
      if (confirmed) reloadCart(); // updates the number in the header
    }
  }

  async function clear() {
    try {
      await assistantApi.clear();
      setMessages([]);
      setError(null);
    } catch (caught) {
      setError({ message: caught.message });
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const text = draft.trim();
    if (text && !pending) send(text);
  }

  const busy = messages === null || pending !== null;
  const empty = messages?.length === 0 && !pending && !error;

  return (
    <>
      <div ref={listRef} aria-live="polite" className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
        {messages === null && !error && <p className="text-muted">Loading your chat…</p>}

        {empty && (
          <div>
            <p>Tell me what you need and your budget. For example:</p>
            <ul className="mt-3 space-y-2">
              {EXAMPLES.map((example) => (
                <li key={example}>
                  <button
                    type="button"
                    onClick={() => send(example)}
                    className="cursor-pointer text-left text-accent underline"
                  >
                    {example}
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-muted">
              You can also save your{" "}
              <Link href="/preferences" onClick={onOpenProduct} className="underline">
                shopping preferences
              </Link>
              .
            </p>
          </div>
        )}

        {messages?.map((message) =>
          message.role === "user" ? (
            <Question key={message.id}>{message.text}</Question>
          ) : (
            <div key={message.id} className="mb-6">
              {message.searched && <p className="mb-1 text-xs text-muted">Searched: {message.searched}</p>}
              <p className="whitespace-pre-line">{message.text}</p>
              {message.sources?.length > 0 && (
                <p className="mt-1 text-xs text-muted">From: {message.sources.join(", ")}</p>
              )}
              {message.products.length > 0 && (
                <ul className="mt-3">
                  {message.products.map((product) => (
                    <RecommendedProduct key={product.id} product={product} onOpen={onOpenProduct} />
                  ))}
                </ul>
              )}
              <CompareLink products={message.products} onOpen={onOpenProduct} />
              {message.action && (
                <CartConfirm
                  label={message.action.label}
                  busy={answering || busy}
                  onAnswer={(confirmed) => answerAction(message.action.id, confirmed)}
                />
              )}
              {message.cartLink && (
                <p className="mt-2">
                  <Link href="/cart" onClick={onOpenProduct} className="text-accent underline">
                    Open your cart
                  </Link>
                </p>
              )}
            </div>
          ),
        )}

        {pending && (
          <>
            <Question>{pending}</Question>
            <p className="text-muted">Searching the store…</p>
          </>
        )}

        {error && (
          <div role="alert">
            {error.retry && error.retry !== "load" && <Question>{error.retry}</Question>}
            <p className="text-danger">{error.message}</p>
            {error.retry && (
              <Button
                variant="secondary"
                className="mt-3"
                onClick={() => (error.retry === "load" ? load() : send(error.retry))}
              >
                Try again
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="border-t border-line p-3">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            ref={inputRef}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={500}
            aria-label="Your message"
            placeholder="What are you looking for?"
            className="h-11 min-w-0 flex-1 rounded-md border border-line px-3 text-base focus:outline-2 focus:outline-accent sm:text-sm"
          />
          <Button type="submit" disabled={busy || !draft.trim()}>
            Send
          </Button>
        </form>
        <div className="mt-2 flex justify-between gap-3 text-xs text-muted">
          <p>AI can make mistakes. Check the product page.</p>
          {messages?.length > 0 && (
            <button type="button" onClick={clear} disabled={busy} className="shrink-0 cursor-pointer underline">
              Clear chat
            </button>
          )}
        </div>
      </div>
    </>
  );
}

function Question({ children }) {
  return (
    <p data-question className="mb-3 ml-8 rounded-md bg-surface px-3 py-2">
      {children}
    </p>
  );
}
