import * as wishlistService from '../services/wishlistService.js';

export async function getWishlist(req, res) {
  res.json({ products: await wishlistService.getWishlist(req.user.id) });
}

export async function addProduct(req, res) {
  res.json({ products: await wishlistService.addProduct(req.user.id, req.params.productId) });
}

export async function removeProduct(req, res) {
  res.json({ products: await wishlistService.removeProduct(req.user.id, req.params.productId) });
}
