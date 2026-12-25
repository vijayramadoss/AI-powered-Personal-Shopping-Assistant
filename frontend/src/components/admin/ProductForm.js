"use client";

import Link from "next/link";
import { useState } from "react";
import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import { adminApi } from "@/lib/api";
import { toNumber } from "@/lib/format";
import { control } from "./shared";

function toValues(product, options) {
  return {
    name: product?.name ?? "",
    brand: product?.brand ?? "",
    category: product?.category ?? options.categories[0]?.slug ?? "",
    price: String(product?.price ?? ""),
    mrp: String(product?.mrp ?? ""),
    stock: String(product?.stock ?? ""),
    description: product?.description ?? "",
    image: product?.image ?? "",
    usageTags: product?.usageTags ?? [],
    specs: product?.specs ?? {},
  };
}

// Turns what was typed into the types the backend expects. Empty specs are left out.
function toSpecs(fields, typed) {
  return Object.fromEntries(
    fields.flatMap(({ key, type }) => {
      const value = typed[key];
      if (value === undefined || value === "") return [];
      if (type === "number") return [[key, toNumber(value)]];
      if (type === "boolean") return [[key, value === true || value === "true"]];
      return [[key, value]];
    }),
  );
}

export default function ProductForm({ product, options, onSaved }) {
  const [values, setValues] = useState(() => toValues(product, options));
  const [state, setState] = useState({ busy: false, message: "", fields: {} });
  const specFields = options.categories.find((c) => c.slug === values.category)?.specs ?? [];

  const change = (next) => setValues((current) => ({ ...current, ...next }));
  const input = (name, label, extra = {}) => (
    <FormField
      label={label}
      name={name}
      value={values[name]}
      onChange={(event) => change({ [name]: event.target.value })}
      error={state.fields[name]}
      {...extra}
    />
  );

  async function handleSubmit(event) {
    event.preventDefault();
    const body = {
      ...values,
      price: toNumber(values.price),
      mrp: values.mrp.trim() === "" ? null : toNumber(values.mrp),
      stock: toNumber(values.stock),
      specs: toSpecs(specFields, values.specs),
    };
    // Unchanged stock is not sent, so sales made meanwhile are kept.
    if (product && values.stock === String(product.stock)) delete body.stock;

    setState({ busy: true, message: "", fields: {} });
    try {
      if (product) await adminApi.updateProduct(product.id, body);
      else await adminApi.createProduct(body);
      onSaved();
    } catch (error) {
      setState({ busy: false, message: error.message, fields: error.fields ?? {} });
    }
  }

  function toggleTag(tag) {
    const { usageTags } = values;
    change({
      usageTags: usageTags.includes(tag) ? usageTags.filter((t) => t !== tag) : [...usageTags, tag],
    });
  }

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">
        {product ? `Edit ${product.name}` : "Add a product"}
      </h1>

      <form onSubmit={handleSubmit} noValidate className="mt-6 max-w-2xl space-y-5">
        {input("name", "Name")}
        <div className="grid gap-4 sm:grid-cols-2">
          {input("brand", "Brand")}
          <label className="block text-sm font-medium">
            Category
            <select
              value={values.category}
              // Each category has its own specs, so the old ones are cleared.
              onChange={(event) => change({ category: event.target.value, specs: {} })}
              className={`${control} mt-1.5 h-11`}
            >
              {options.categories.map((category) => (
                <option key={category.slug} value={category.slug}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          {input("price", "Selling price (₹)", { inputMode: "numeric" })}
          {input("mrp", "MRP (₹)", {
            inputMode: "numeric",
            hint: "Optional. A discount is shown when this is above the selling price.",
          })}
          {input("stock", "Stock", { inputMode: "numeric" })}
        </div>

        <div>
          <label htmlFor="description" className="mb-1.5 block text-sm font-medium">
            Description
          </label>
          <textarea
            id="description"
            rows={4}
            maxLength={2000}
            value={values.description}
            onChange={(event) => change({ description: event.target.value })}
            aria-invalid={Boolean(state.fields.description)}
            className="w-full rounded-md border border-line px-3 py-2 text-base focus:outline-2 focus:outline-accent"
          />
          {state.fields.description && <p className="text-sm text-danger">{state.fields.description}</p>}
        </div>

        {input("image", "Picture", {
          hint: "A file you put in frontend/public/products, such as /products/my-photo.jpg. Optional.",
        })}

        <fieldset>
          <legend className="mb-3 font-medium">Good for</legend>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm sm:grid-cols-4">
            {options.usageTags.map((tag) => (
              <label key={tag} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={values.usageTags.includes(tag)}
                  onChange={() => toggleTag(tag)}
                  className="size-4 accent-accent"
                />
                <span className="inline-block first-letter:uppercase">{tag}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-3 font-medium">Specifications</legend>
          {specFields.length === 0 && (
            <p className="text-sm text-muted">This category has no specification list.</p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {specFields.map(({ key, label, type, unit }) => (
              <label key={key} className="block text-sm font-medium">
                {unit ? `${label} (${unit})` : label}
                {type === "boolean" ? (
                  <select
                    value={String(values.specs[key] ?? "")}
                    onChange={(event) => change({ specs: { ...values.specs, [key]: event.target.value } })}
                    className={`${control} mt-1.5 font-normal`}
                  >
                    <option value="">Not specified</option>
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                ) : (
                  <input
                    inputMode={type === "number" ? "decimal" : undefined}
                    maxLength={100}
                    value={values.specs[key] ?? ""}
                    onChange={(event) => change({ specs: { ...values.specs, [key]: event.target.value } })}
                    className={`${control} mt-1.5 font-normal`}
                  />
                )}
              </label>
            ))}
          </div>
        </fieldset>

        {state.message && (
          <p role="alert" className="text-sm text-danger">
            {state.fields.specs ?? state.message}
          </p>
        )}
        <div className="flex items-center gap-4">
          <Button type="submit" disabled={state.busy}>
            {product ? "Save changes" : "Add product"}
          </Button>
          <Link href="/admin/products" className="text-sm text-muted hover:text-accent">
            Cancel
          </Link>
        </div>
      </form>
    </>
  );
}
