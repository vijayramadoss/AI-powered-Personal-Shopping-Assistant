// The only file that talks to the backend.
export class ApiError extends Error {
  constructor(status, message, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

async function request(path, { method = "GET", body } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "We could not reach the store. Check your connection and try again.");
  }

  if (response.status === 204) return null;

  // If Express is not running, Next.js answers with plain text instead of JSON.
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new ApiError(
      response.status,
      data?.message ?? "The store is not responding. Please try again shortly.",
      data?.fields,
    );
  }
  return data;
}

export const authApi = {
  register: (details) => request("/auth/register", { method: "POST", body: details }),
  login: (details) => request("/auth/login", { method: "POST", body: details }),
  logout: () => request("/auth/logout", { method: "POST" }),
  getCurrentUser: () => request("/auth/me"),
};

export const cartApi = {
  get: () => request("/cart"),
  add: (productId, quantity = 1) =>
    request("/cart/items", { method: "POST", body: { productId, quantity } }),
  update: (productId, quantity) =>
    request(`/cart/items/${productId}`, { method: "PATCH", body: { quantity } }),
  remove: (productId) => request(`/cart/items/${productId}`, { method: "DELETE" }),
};

export const wishlistApi = {
  get: () => request("/wishlist"),
  add: (productId) => request(`/wishlist/${encodeURIComponent(productId)}`, { method: "PUT" }),
  remove: (productId) =>
    request(`/wishlist/${encodeURIComponent(productId)}`, { method: "DELETE" }),
};

export const storeApi = {
  recommended: () => request("/store/recommended"),
};

export const orderApi = {
  place: (details) => request("/orders", { method: "POST", body: details }),
  list: () => request("/orders"),
  get: (id) => request(`/orders/${encodeURIComponent(id)}`),
};

export const productApi = {
  list: (query) => request(`/products?${new URLSearchParams(query)}`),
  compare: (slugs) => request(`/products/compare?p=${encodeURIComponent(slugs.join(","))}`),
};

export const assistantApi = {
  confirm: (actionId) =>
    request(`/assistant/actions/${encodeURIComponent(actionId)}/confirm`, { method: "POST" }),
  cancel: (actionId) =>
    request(`/assistant/actions/${encodeURIComponent(actionId)}/cancel`, { method: "POST" }),
  ask: (product, question) =>
    request("/assistant/ask", { method: "POST", body: { product, question } }),
  explain: (products, useCase) =>
    request("/assistant/compare", { method: "POST", body: { products, useCase } }),
  getMessages: () => request("/assistant"),
  send: (message) => request("/assistant/messages", { method: "POST", body: { message } }),
  clear: () => request("/assistant", { method: "DELETE" }),
};

export const preferenceApi = {
  get: () => request("/preferences"),
  save: (preferences) => request("/preferences", { method: "PUT", body: preferences }),
  remove: () => request("/preferences", { method: "DELETE" }),
};

const json = (method, body) => ({ method, body });
const id = encodeURIComponent;

// Only admins get an answer from these; the backend checks every one.
export const adminApi = {
  summary: () => request("/admin/summary"),
  productOptions: () => request("/admin/product-options"),
  products: (query) => request(`/admin/products?${new URLSearchParams(query)}`),
  product: (productId) => request(`/admin/products/${id(productId)}`),
  createProduct: (product) => request("/admin/products", json("POST", product)),
  updateProduct: (productId, product) =>
    request(`/admin/products/${id(productId)}`, json("PUT", product)),
  setStock: (productId, stock) =>
    request(`/admin/products/${id(productId)}/stock`, json("PATCH", { stock })),
  deleteProduct: (productId) => request(`/admin/products/${id(productId)}`, { method: "DELETE" }),
  categories: () => request("/admin/categories"),
  createCategory: (category) => request("/admin/categories", json("POST", category)),
  updateCategory: (categoryId, category) =>
    request(`/admin/categories/${id(categoryId)}`, json("PUT", category)),
  deleteCategory: (categoryId) =>
    request(`/admin/categories/${id(categoryId)}`, { method: "DELETE" }),
  orders: (query) => request(`/admin/orders?${new URLSearchParams(query)}`),
  changeOrderStatus: (orderId, status) =>
    request(`/admin/orders/${id(orderId)}`, json("PATCH", { status })),
};
