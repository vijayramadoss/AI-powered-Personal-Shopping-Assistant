import mongoose from 'mongoose';
import { Product } from '../models/Product.js';
import { MAX_WISHLIST, Wishlist } from '../models/Wishlist.js';
import { AppError } from '../utils/AppError.js';
import { toSummary } from './productService.js';

// Newest first. Products deleted since they were saved are left out.
export async function getWishlist(userId) {
  const wishlist = await Wishlist.findOne({ user: userId }).populate({
    path: 'products',
    populate: 'category',
  });
  return (wishlist?.products ?? []).map(toSummary).reverse();
}

export async function addProduct(userId, productId) {
  if (!mongoose.isValidObjectId(productId) || !(await Product.exists({ _id: productId }))) {
    throw new AppError(404, 'That product does not exist');
  }
  const current = await Wishlist.findOne({ user: userId });
  if (current && current.products.length >= MAX_WISHLIST) {
    throw new AppError(409, `A wishlist holds up to ${MAX_WISHLIST} products`);
  }
  await Wishlist.updateOne({ user: userId }, { $addToSet: { products: productId } }, { upsert: true });
  return getWishlist(userId);
}

export async function removeProduct(userId, productId) {
  if (mongoose.isValidObjectId(productId)) {
    await Wishlist.updateOne({ user: userId }, { $pull: { products: productId } });
  }
  return getWishlist(userId);
}
