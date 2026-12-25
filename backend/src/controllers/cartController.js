import * as cartService from '../services/cartService.js';

// The user always comes from the login cookie, never from the request body.
export async function getCart(req, res) {
  res.json({ cart: await cartService.getCart(req.user.id) });
}

export async function addItem(req, res) {
  res.json({ cart: await cartService.addItem(req.user.id, req.body) });
}

export async function updateItem(req, res) {
  const cart = await cartService.updateItem(req.user.id, req.params.productId, req.body);
  res.json({ cart });
}

export async function removeItem(req, res) {
  res.json({ cart: await cartService.removeItem(req.user.id, req.params.productId) });
}
