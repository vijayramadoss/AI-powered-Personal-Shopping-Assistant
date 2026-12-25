"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import StatusMessage from "@/components/ui/StatusMessage";
import { preferenceApi } from "@/lib/api";
import { useLoad } from "@/lib/useLoad";

export default function PreferenceForm() {
  const { data, error, retry } = useLoad(preferenceApi.get);

  if (error) return <StatusMessage onRetry={retry}>{error.message}</StatusMessage>;
  if (!data) return <StatusMessage>Loading your preferences</StatusMessage>;
  return <Form saved={data.preferences} options={data.options} />;
}

const toText = (value) => (value === null ? "" : String(value));
// Accepts "60,000". Anything that is not a number is sent as typed, so the
// backend can point it out.
function toNumber(text) {
  const clean = text.replace(/[,\s₹]/g, "");
  if (!clean) return null;
  return Number.isFinite(Number(clean)) ? Number(clean) : clean;
}

function toValues(saved) {
  return { ...saved, budgetMin: toText(saved.budgetMin), budgetMax: toText(saved.budgetMax) };
}

const EMPTY = { brands: [], categories: [], priorities: [], interests: [], budgetMin: "", budgetMax: "" };

function Form({ saved, options }) {
  const [values, setValues] = useState(() => toValues(saved));
  const [state, setState] = useState({ busy: false, message: "", fields: {}, failed: false });

  function change(next) {
    setValues((current) => ({ ...current, ...next }));
    setState({ busy: false, message: "", fields: {}, failed: false });
  }

  async function run(action, message, after) {
    setState({ busy: true, message: "", fields: {}, failed: false });
    try {
      const data = await action();
      setValues(after(data));
      setState({ busy: false, message, fields: {}, failed: false });
    } catch (error) {
      setState({ busy: false, message: error.message, fields: error.fields ?? {}, failed: true });
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const body = {
      ...values,
      budgetMin: toNumber(values.budgetMin),
      budgetMax: toNumber(values.budgetMax),
    };
    run(() => preferenceApi.save(body), "Saved.", (data) => toValues(data.preferences));
  }

  const brandOptions = options.brands.map((brand) => ({ value: brand, label: brand }));
  const group = (name, legend, items) => (
    <Choices legend={legend} items={items} chosen={values[name]} onChange={(next) => change({ [name]: next })} />
  );

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">Shopping preferences</h1>
      <p className="mt-2 text-sm text-muted">
        The assistant uses these when you do not say otherwise. All are optional.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-8">
        {group("categories", "Categories you shop for", options.categories)}
        {group("brands", "Brands you like", brandOptions)}

        <fieldset>
          <legend className="mb-3 font-medium">Usual budget (₹)</legend>
          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="From"
              name="budgetMin"
              inputMode="numeric"
              value={values.budgetMin}
              onChange={(event) => change({ budgetMin: event.target.value })}
              error={state.fields.budgetMin}
            />
            <FormField
              label="Up to"
              name="budgetMax"
              inputMode="numeric"
              value={values.budgetMax}
              onChange={(event) => change({ budgetMax: event.target.value })}
              error={state.fields.budgetMax}
            />
          </div>
        </fieldset>

        {group("priorities", "What matters to you", options.priorities)}
        {group("interests", "What you use things for", options.interests)}

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={state.busy}>
            Save preferences
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={state.busy}
            onClick={() => run(preferenceApi.remove, "Your preferences were deleted.", () => EMPTY)}
          >
            Delete all
          </Button>
          <p role="status" className={`text-sm ${state.failed ? "text-danger" : "text-accent"}`}>
            {state.message}
          </p>
        </div>
      </form>
    </div>
  );
}

function Choices({ legend, items, chosen, onChange }) {
  const toggle = (value) =>
    onChange(chosen.includes(value) ? chosen.filter((v) => v !== value) : [...chosen, value]);

  return (
    <fieldset>
      <legend className="mb-3 font-medium">{legend}</legend>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm sm:grid-cols-3">
        {items.map((item) => (
          <label key={item.value} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={chosen.includes(item.value)}
              onChange={() => toggle(item.value)}
              className="size-4 accent-accent"
            />
            <span className="inline-block first-letter:uppercase">{item.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
