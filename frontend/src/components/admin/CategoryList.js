"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import StatusMessage from "@/components/ui/StatusMessage";
import { adminApi } from "@/lib/api";
import { toNumber } from "@/lib/format";
import { useLoad } from "@/lib/useLoad";

export default function CategoryList() {
  const { data, error, retry } = useLoad(adminApi.categories);
  // "new", a category id, or null when no form is open.
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");

  if (error) return <StatusMessage onRetry={retry}>{error.message}</StatusMessage>;
  if (!data) return <StatusMessage>Loading categories</StatusMessage>;

  function done() {
    setEditing(null);
    retry();
  }

  async function remove(category) {
    if (!window.confirm(`Delete the category ${category.name}?`)) return;
    setMessage("");
    try {
      await adminApi.deleteCategory(category.id);
      done();
    } catch (caught) {
      setMessage(caught.message);
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold tracking-tight">Categories</h1>
      {message && <p role="alert" className="mt-4 text-sm text-danger">{message}</p>}

      <ul className="mt-6 divide-y divide-line border-y border-line">
        {data.categories.map((category) => (
          <li key={category.id} className="py-3">
            {editing === category.id ? (
              <CategoryForm category={category} onDone={done} onCancel={() => setEditing(null)} />
            ) : (
              <div className="flex items-center justify-between gap-4">
                <span className="min-w-0">
                  <span className="block font-medium">{category.name}</span>
                  <span className="block truncate text-sm text-muted">
                    {category.productCount} products
                    {category.keywords.length > 0 && `. Also found as ${category.keywords.join(", ")}`}
                  </span>
                </span>
                <span className="flex shrink-0 gap-4 text-sm">
                  <button type="button" onClick={() => setEditing(category.id)} className="cursor-pointer font-medium text-accent">
                    Edit
                  </button>
                  <button type="button" onClick={() => remove(category)} className="cursor-pointer text-danger">
                    Delete
                  </button>
                </span>
              </div>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-6">
        {editing === "new" ? (
          <CategoryForm onDone={done} onCancel={() => setEditing(null)} />
        ) : (
          <Button variant="secondary" onClick={() => setEditing("new")}>
            Add a category
          </Button>
        )}
      </div>
    </div>
  );
}

function CategoryForm({ category, onDone, onCancel }) {
  const [state, setState] = useState({ busy: false, message: "", fields: {} });

  async function handleSubmit(event) {
    event.preventDefault();
    const typed = Object.fromEntries(new FormData(event.currentTarget));
    const body = {
      name: typed.name,
      keywords: typed.keywords.split(",").map((word) => word.trim()).filter(Boolean),
      sortOrder: toNumber(typed.sortOrder) ?? 0,
    };

    setState({ busy: true, message: "", fields: {} });
    try {
      if (category) await adminApi.updateCategory(category.id, body);
      else await adminApi.createCategory(body);
      onDone();
    } catch (error) {
      setState({ busy: false, message: error.message, fields: error.fields ?? {} });
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 py-2">
      <FormField label="Name" name="name" defaultValue={category?.name} error={state.fields.name} />
      <FormField
        label="Other words customers use"
        name="keywords"
        defaultValue={category?.keywords.join(", ")}
        hint="Separate with commas"
        error={state.fields.keywords}
      />
      <FormField
        label="Position in the menu"
        name="sortOrder"
        inputMode="numeric"
        defaultValue={category?.sortOrder ?? ""}
        hint="Lower numbers come first"
        error={state.fields.sortOrder}
      />
      {state.message && <p role="alert" className="text-sm text-danger">{state.message}</p>}
      <div className="flex gap-3">
        <Button type="submit" disabled={state.busy}>
          Save category
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
