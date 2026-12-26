// Every cart rule lives here. The API and the assistant's cart tools both use it.
import mongoose from 'mongoose';
import { Cart, MAX_PER_ITEM } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { AppError } from '../utils/AppError.js';

async function findCart(userId) {
  // Upsert: creates the cart on first use, even if two requests arrive together.
  return Cart.findOneAndUpdate(
    { user: userId },
    { $setOnInsert: { items: [] } },
    { upsert: true, returnDocument: 'after' }
  );
}

function findLine(cart, productId) {
  return cart.items.find((item) => item.product.toString() === productId.toLowerCase());
}

async function findProduct(productId) {
  const product = mongoose.isValidObjectId(productId) && (await Product.findById(productId));
  if (!product) throw new AppError(404, 'That product does not exist');
  return product;
}

export function checkStock(product, quantity) {
  if (product.stock === 0) throw new AppError(409, `${product.name} is out of stock`);
  if (quantity > MAX_PER_ITEM) {
    throw new AppError(409, `You can buy up to ${MAX_PER_ITEM} of one product`);
  }
  if (quantity > product.stock) {
    throw new AppError(409, `Only ${product.stock} of ${product.name} left`);
  }
}

// The cart as the customer sees it, priced from the products as they are now.
export async function getCart(userId) {
  const cart = await Cart.findOne({ user: userId }).populate('items.product');

  const items = (cart?.items ?? [])
    .filter((item) => item.product) // skips products that were deleted
    .map(({ product, quantity }) => ({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      image: product.image,
      price: product.price,
      quantity,
      stock: product.stock,
      lineTotal: product.price * quantity,
      problem:
        product.stock === 0
          ? 'Out of stock'
          : quantity > product.stock
            ? `Only ${product.stock} left`
            : null,
    }));

  return {
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    total: items.reduce((sum, item) => sum + item.lineTotal, 0),
    canCheckout: items.length > 0 && items.every((item) => !item.problem),
  };
}

export async function addItem(userId, { productId, quantity }) {
  const product = await findProduct(productId);
  const cart = await findCart(userId);
  const line = findLine(cart, productId);
  const newQuantity = (line?.quantity ?? 0) + quantity;
  checkStock(product, newQuantity);

  if (line) line.quantity = newQuantity;
  else cart.items.push({ product: product._id, quantity });

  await cart.save();
  return getCart(userId);
}

export async function updateItem(userId, productId, { quantity }) {
  const cart = await findCart(userId);
  const line = findLine(cart, productId);
  if (!line) throw new AppError(404, 'That product is not in your cart');

  checkStock(await findProduct(productId), quantity);
  line.quantity = quantity;

  await cart.save();
  return getCart(userId);
}

export async function removeItem(userId, productId) {
  const cart = await findCart(userId);
  const line = findLine(cart, productId);
  if (!line) throw new AppError(404, 'That product is not in your cart');

  cart.items.pull(line);
  await cart.save();
  return getCart(userId);
}

// Several changes saved in one step: if any of them is not possible, none is made.
export async function applyChanges(userId, changes) {
  const cart = await findCart(userId);

  for (const { type, product: productId, quantity } of changes) {
    const id = productId.toString();
    const line = findLine(cart, id);
    if (type === 'remove') {
      if (line) cart.items.pull(line);
      continue;
    }
    if (type === 'update' && !line) throw new AppError(404, 'That product is not in your cart');

    const total = type === 'add' ? (line?.quantity ?? 0) + quantity : quantity;
    checkStock(await findProduct(id), total);
    if (line) line.quantity = total;
    else cart.items.push({ product: productId, quantity: total });
  }

  await cart.save();
}
