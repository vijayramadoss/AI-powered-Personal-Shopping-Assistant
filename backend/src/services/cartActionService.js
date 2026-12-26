// The assistant's cart tools. All the cart rules stay in cartService.
import { randomUUID } from 'node:crypto';
import { MAX_CHANGES } from '../ai/cartTools.js';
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

const itemCount = (count) => (count === 1 ? '1 item' : `${count} items`);

// One line of the question the customer is asked to confirm.
function describe({ type, product, quantity, from }) {
  if (type === 'add') return `Add ${quantity} × ${product.name} (${rupees(product.price)} each)`;
  if (type === 'update') return `Change ${product.name} from ${from} to ${quantity}`;
  return `Remove ${product.name}`;
}

function question(steps, emptied) {
  if (steps.length === 1) {
    const [{ type, product, quantity, from }] = steps;
    if (type === 'add') {
      return `Add ${quantity} × ${product.name} (${rupees(product.price)} each) to your cart?`;
    }
    if (type === 'update') return `Change ${product.name} in your cart from ${from} to ${quantity}?`;
    return `Remove ${product.name} from your cart?`;
  }
  const heading = emptied
    ? `Empty your cart? All ${steps.length} products will be removed:`
    : 'Make these changes to your cart?';
  return [heading, ...steps.map((step) => `• ${describe(step)}`)].join('\n');
}

// Checks that every change is possible and asks once for all of them. Changes nothing.
export async function proposeChanges(userId, changes) {
  const cart = await cartService.getCart(userId);
  // What the cart would hold, so that later changes are checked against earlier ones.
  const quantities = new Map(cart.items.map((item) => [item.productId, item.quantity]));
  const steps = [];
  const problems = [];
  const notes = [];
  const shown = new Map(); // products to show under the reply
  let emptied = false;

  for (const { action, productId, quantity } of changes.slice(0, MAX_CHANGES)) {
    if (action === 'empty') {
      if (!quantities.size) problems.push('Your cart is already empty.');
      const inCart = await Product.find({ _id: { $in: [...quantities.keys()] } });
      for (const product of inCart) steps.push({ type: 'remove', product, quantity: quantities.get(product.id) });
      emptied = steps.length > 0 && changes.length === 1;
      quantities.clear();
      continue;
    }

    // "Remove the watch" most likely means the one already in the cart.
    const within = action === 'add' ? undefined : [...quantities.keys()];
    const { product, corrected, suggestions } = await resolveProduct(productId, { within });
    if (!product) {
      for (const suggestion of suggestions) shown.set(suggestion.id, suggestion);
      const named = productId ? `"${productId}"` : 'one of these';
      problems.push(
        suggestions.length
          ? `I am not sure what you mean by ${named}. Is it one of the products shown?`
          : `I could not find a product for ${named}.`
      );
      continue;
    }
    shown.set(product.id, product);

    const current = quantities.get(product.id);
    const type = action === 'update' && quantity === 0 ? 'remove' : action;
    if (type !== 'add' && !current) {
      problems.push(`${product.name} is not in your cart.`);
      continue;
    }

    const amount = type === 'add' && quantity === undefined ? 1 : quantity;
    if (type !== 'remove') {
      if (!Number.isInteger(amount) || amount < 1) {
        problems.push(`How many ${product.name} would you like? Choose 1 to ${MAX_PER_ITEM}.`);
        continue;
      }
      try {
        cartService.checkStock(product, type === 'add' ? (current ?? 0) + amount : amount);
      } catch (error) {
        const already = type === 'add' && current ? ` You already have ${current} in your cart.` : '';
        problems.push(`${error.message}.${already}`);
        continue;
      }
    }

    steps.push({ type, product, quantity: type === 'remove' ? current : amount, from: current });
    if (type === 'remove') quantities.delete(product.id);
    else quantities.set(product.id, type === 'add' ? (current ?? 0) + amount : amount);
    if (corrected) notes.push(understood(productId, product, true).trim());
  }

  const picks = [...shown.values()].map((product) => ({ product: product._id }));
  if (!steps.length) {
    return reply(problems.join(' ') || 'What would you like to change in your cart?', { picks });
  }

  const action = {
    id: randomUUID(),
    changes: steps.map(({ type, product, quantity }) => ({ type, product: product._id, quantity })),
    label: question(steps, emptied),
    createdAt: new Date(),
  };
  const ask = `Please confirm ${steps.length === 1 ? 'this change' : `these changes to ${itemCount(steps.length)}`}. Your cart stays as it is until you do.`;
  const left = problems.length ? ` Not included: ${problems.join(' ')}` : '';
  return reply([...notes, ask].join(' ') + left, {
    // Emptying a cart needs no product cards: the question already lists them.
    picks: emptied ? [] : picks,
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
  if (!action?.changes.length || isExpired(action)) {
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

  try {
    // Stock and the cart may have changed since the proposal, so cartService checks again.
    await cartService.applyChanges(userId, action.changes);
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
