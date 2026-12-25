import mongoose from 'mongoose';
import { Cart } from '../models/Cart.js';
import { NEXT_STATUSES, Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { AppError } from '../utils/AppError.js';

export function toOrder(order) {
  return {
    id: order.id,
    placedAt: order.createdAt,
    status: order.status,
    total: order.total,
    address: order.address,
    items: order.items.map(({ product, name, slug, image, price, quantity }) => ({
      productId: product.toString(),
      name,
      slug,
      image,
      price,
      quantity,
      lineTotal: price * quantity,
    })),
  };
}

// Reducing stock, saving the order and emptying the cart happen in one
// transaction: either all of them happen or none do.
export async function placeOrder(userId, { expectedTotal, ...address }) {
  const order = await mongoose.connection.transaction(async (session) => {
    const cart = await Cart.findOne({ user: userId }).session(session);
    if (!cart?.items.length) throw new AppError(400, 'Your cart is empty');

    const items = [];
    // One at a time: a transaction cannot run operations in parallel.
    for (const { product: productId, quantity } of cart.items) {
      // Matching on stock and subtracting is a single step, so two customers
      // cannot both buy the last one.
      const product = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { session, returnDocument: 'after' }
      );
      if (!product) {
        throw new AppError(409, 'Something in your cart is no longer available. Check your cart.');
      }
      const { name, slug, image, price } = product;
      items.push({ product: productId, name, slug, image, price, quantity });
    }

    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    if (total !== expectedTotal) {
      throw new AppError(409, 'Prices or items have changed. Check your cart and try again.');
    }

    const [created] = await Order.create([{ user: userId, items, total, address }], { session });
    cart.items = [];
    await cart.save({ session });
    return created;
  });

  return toOrder(order);
}

export async function listOrders(userId) {
  const orders = await Order.find({ user: userId }).sort({ createdAt: -1 }).limit(50);
  return orders.map(toOrder);
}

export async function getOrder(userId, orderId) {
  // Searching by owner too means someone else's order looks like no order.
  const order =
    mongoose.isValidObjectId(orderId) && (await Order.findOne({ _id: orderId, user: userId }));
  if (!order) throw new AppError(404, 'Order not found');
  return toOrder(order);
}

// For the admin. Cancelling puts the items back in stock.
export async function changeStatus(orderId, status) {
  if (!mongoose.isValidObjectId(orderId)) throw new AppError(404, 'Order not found');

  const order = await mongoose.connection.transaction(async (session) => {
    const current = await Order.findById(orderId).session(session);
    if (!current) throw new AppError(404, 'Order not found');
    if (!NEXT_STATUSES[current.status].includes(status)) {
      throw new AppError(409, `An order that is ${current.status} cannot be marked ${status}`);
    }

    current.status = status;
    await current.save({ session });
    if (status === 'cancelled') {
      for (const { product, quantity } of current.items) {
        await Product.updateOne({ _id: product }, { $inc: { stock: quantity } }, { session });
      }
    }
    return current;
  });

  return toOrder(order);
}
