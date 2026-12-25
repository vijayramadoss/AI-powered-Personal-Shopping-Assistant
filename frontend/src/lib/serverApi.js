// Product data is fetched on the Next.js server, so pages arrive with their
// content already in them. This file must only be imported by server components.
import { cache } from "react";

const BASE_URL = `${process.env.BACKEND_URL || "http://localhost:4000"}/api`;

async function request(path) {
  const response = await fetch(`${BASE_URL}${path}`);
  const data = await response.json().catch(() => null);

  // 400 (bad filters) and 404 (no such product) are answers the page can show.
  if (response.status === 400 || response.status === 404) {
    return { status: response.status, ...data };
  }
  // Anything else goes to app/error.js.
  if (!response.ok || !data) throw new Error(`Store request failed: ${response.status}`);
  return data;
}

export const getCategories = cache(async () => (await request("/categories")).categories);

export const getHome = () => request("/store/home");
export const getPolicies = async () => (await request("/store/policies")).policies;

export function getProducts(filters = {}) {
  const query = new URLSearchParams(filters).toString();
  return request(`/products${query ? `?${query}` : ""}`);
}

// cache() means the page title and the page body share one request.
export const getProduct = cache((slug) => request(`/products/${encodeURIComponent(slug)}`));
