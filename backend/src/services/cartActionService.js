// The assistant's cart tools. All the cart rules stay in cartService.
import { randomUUID } from 'node:crypto';
import { describeSpecs } from '../config/specs.js';
import { MAX_PER_ITEM } from '../models/Cart.js';
import { Conversation } from '../models/Conversation.js';
import { Product } from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import * as cartService from './cartService.js';
import { resolveProduct } from './productMatchService.js';

const EXPIRES_AFTER_MS = 10 * 60 * 1000;
const rupees = (value) => `₹${value.toLocaleString('en-IN')}`;
const reply = (text, extra = {}) => ({ text, searched: '', picks: [], ...extra });

export const isExpired = (action) => Date.now() - action.createdAt.getTime() > EXPIRES_AFTER_MS;

// When it is not clear which product is meant, ask, and show the likely ones.
export function notSure(suggestions) {
  if (!suggestions.length) return reply('Which product do you mean? I could not find one by that name.');
  return reply('I am not sure which product you mean. Is it one of these?', {
    picks: suggestions.map((product) => ({ product: product._id })),
  });
}

export const understood = (typed, product, corrected) =>
  corrected ? `I took "${typed}" to mean ${product.name}. ` : '';

export async function productDetails({ productId }) {
  const { product, corrected, suggestions } = await resolveProduct(productId);
  if (!product) return notSure(suggestions);

  const specs = describeSpecs(product.category.slug, product.specs)
    .map((spec) => `${spec.label}: ${spec.display}`)
    .join('\n');
  const stock = product.stock > 0 ? 'In stock' : 'Out of stock';
  const note = corrected ? `${understood(productId, product, true)}\n` : '';
  return reply(`${note}${product.description}\n${rupees(product.price)} · ${stock}\n${specs}`, {
    picks: [{ product: product._id }],
  });
}

export async function cartSummary(userId) {
  const cart = await cartService.getCart(userId);
  if (!cart.items.length) return reply('Your cart is empty.');

  const lines = cart.items.map(
    (item) =>
      `${item.quantity} × ${item.name}: ${rupees(item.lineTotal)}${item.problem ? ` (${item.problem})` : ''}`
  );
  return reply(`In your cart:\n${lines.join('\n')}\nTotal: ${rupees(cart.total)}`, { cartLink: true });
}

// Checks that the change is possible and describes it. Changes nothing.
export async function proposeChange(userId, tool, { productId, quantity }) {
  const cart = await cartService.getCart(userId);
  // "Remove the watch" most likely means the one already in the cart.
  const within = tool === 'add_to_cart' ? undefined : cart.items.map((item) => item.productId);
  const { product, corrected, suggestions } = await resolveProduct(productId, { within });
  if (!product) return notSure(suggestions);

  const line = cart.items.find((item) => item.productId === product.id);
  const card = { picks: [{ product: product._id }] };

  let type = { add_to_cart: 'add', remove_from_cart: 'remove', update_cart_quantity: 'update' }[tool];
  if (type === 'update' && quantity === 0) type = 'remove';

  if (type !== 'add' && !line) return reply(`${product.name} is not in your cart.`, card);

  let amount = type === 'add' && quantity === undefined ? 1 : quantity;
  if (type !== 'remove') {
    if (!Number.isInteger(amount) || amount < 1) {
      return reply(`How many ${product.name} would you like? Choose 1 to ${MAX_PER_ITEM}.`, card);
    }
    try {
      cartService.checkStock(product, type === 'add' ? (line?.quantity ?? 0) + amount : amount);
    } catch (error) {
      const already = type === 'add' && line ? ` You already have ${line.quantity} in your cart.` : '';
      return reply(`${error.message}.${already}`, card);
    }
  } else {
    amount = line.quantity;
  }

  const label = {
    add: `Add ${amount} × ${product.name} (${rupees(product.price)} each) to your cart?`,
    update: `Change ${product.name} in your cart from ${line?.quantity} to ${amount}?`,
    remove: `Remove ${product.name} from your cart?`,
  }[type];

  const action = {
    id: randomUUID(),
    type,
    product: product._id,
    quantity: amount,
    label,
    createdAt: new Date(),
  };
  const note = understood(productId, product, corrected);
  return reply(`${note}Please confirm this change. Your cart stays as it is until you do.`, {
    ...card,
    actionId: action.id,
    pendingAction: action,
  });
}

// Removes the waiting action in the same step as reading it, so a double click
// or a second tab cannot run it twice.
async function claim(userId, actionId) {
  const conversation = await Conversation.findOneAndUpdate(
    { user: userId, 'pendingAction.id': actionId },
    { $unset: { pendingAction: 1 } },
    { returnDocument: 'before' }
  );
  const action = conversation?.pendingAction;
  if (!action || isExpired(action)) {
    throw new AppError(409, 'That change is no longer waiting. Please ask again.');
  }
  return action;
}

function addMessage(userId, message) {
  return Conversation.updateOne(
    { user: userId },
    { $push: { messages: { role: 'assistant', ...message } } }
  );
}

export async function confirm(userId, actionId) {
  const action = await claim(userId, actionId);
  const productId = action.product.toString();

  try {
    // Stock and the cart may have changed since the proposal, so cartService checks again.
    if (action.type === 'add') {
      await cartService.addItem(userId, { productId, quantity: action.quantity });
    } else if (action.type === 'update') {
      await cartService.updateItem(userId, productId, { quantity: action.quantity });
    } else {
      await cartService.removeItem(userId, productId);
    }
  } catch (error) {
    if (!(error instanceof AppError)) throw error;
    await addMessage(userId, { text: `${error.message}. Your cart was not changed.` });
    return;
  }

  const summary = await cartSummary(userId);
  await addMessage(userId, { text: `Done. ${summary.text}`, cartLink: true });
}

export async function cancel(userId, actionId) {
  await claim(userId, actionId);
  await addMessage(userId, { text: 'Cancelled. Your cart is unchanged.' });
}
