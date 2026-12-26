import { z } from 'zod';
import { cartToolDefinitions, readCartArguments, readCartChanges } from '../ai/cartTools.js';
import { chatCompletion } from '../ai/client.js';
import { compareToolDefinition, readCompareArguments } from '../ai/compareTool.js';
import { answerPrompt, rerankPrompt, understandPrompt } from '../ai/prompts.js';
import { questionToolDefinition, readQuestionArguments } from '../ai/questionTool.js';
import { readSearchArguments, searchProducts, searchToolDefinition } from '../ai/searchTool.js';
import { PRIORITIES } from '../config/ranking.js';
import { Category } from '../models/Category.js';
import { Conversation } from '../models/Conversation.js';
import { Product } from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import { asksToAdd } from '../utils/asksToAdd.js';
import { cheaperThan } from '../utils/cheaperThan.js';
import { applyPreferences } from './applyPreferences.js';
import * as cartActions from './cartActionService.js';
import * as cartService from './cartService.js';
import { explainComparison } from './compareService.js';
import { answerQuestion } from './knowledgeService.js';
import { getPreferences } from './preferenceService.js';
import { resolveProduct } from './productMatchService.js';

const STORED_MESSAGES = 40;
const SENT_MESSAGES = 8; // earlier messages the model sees

const rupees = (value) => `₹${value.toLocaleString('en-IN')}`;

const answerSchema = {
  type: 'object',
  properties: {
    reply: { type: 'string' },
    picks: {
      type: 'array',
      items: {
        type: 'object',
        properties: { id: { type: 'string' }, reason: { type: 'string' } },
        required: ['id', 'reason'],
        additionalProperties: false,
      },
    },
  },
  required: ['reply', 'picks'],
  additionalProperties: false,
};

const answerShape = z.object({
  reply: z.string().trim().min(1),
  picks: z.array(z.object({ id: z.string(), reason: z.string() })),
});

function loadConversation(userId) {
  return Conversation.findOne({ user: userId }).populate('messages.picks.product');
}

// Product cards are built from the database, never from the model's text.
function toCard({ product, reason, score, factors }) {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: product.price,
    // The page offers a comparison only for products of one category.
    categoryId: String(product.category),
    rating: product.rating,
    ratingCount: product.ratingCount,
    image: product.image,
    inStock: product.stock > 0,
    reason,
    match:
      score === undefined || score === null
        ? null
        : { score, factors: factors.map(({ label, points, max }) => ({ label, points, max })) },
  };
}

function toMessage(message, pending) {
  // Buttons are shown only for the change that is still waiting.
  const waiting =
    pending && message.actionId === pending.id && !cartActions.isExpired(pending);
  return {
    action: waiting ? { id: pending.id, label: pending.label } : null,
    cartLink: Boolean(message.cartLink),
    id: message.id,
    role: message.role,
    text: message.text,
    searched: message.searched,
    sources: [...(message.sources ?? [])],
    // A product deleted by an admin simply drops out.
    products: message.picks.filter((pick) => pick.product).map(toCard),
  };
}

// Earlier turns, including what was shown, so "the second one" makes sense.
function toHistory(messages) {
  return messages.slice(-SENT_MESSAGES).map((message) => {
    const shown = message.picks
      .filter((pick) => pick.product)
      .map(
        (pick) => `${pick.product.name} (id: ${pick.product.slug}, ${rupees(pick.product.price)})`
      );
    const note = shown.length ? `\n[Products shown: ${shown.join('; ')}]` : '';
    return { role: message.role, content: message.text + note };
  });
}

function describeSearch(args, categories) {
  const parts = [categories.find((c) => c.slug === args.category)?.name ?? 'All products'];
  if (args.brand) parts.push(args.brand);
  if (args.need && !args.usage.length) parts.push(args.need);
  if (args.minPrice) parts.push(`from ${rupees(args.minPrice)}`);
  if (args.maxPrice) parts.push(`up to ${rupees(args.maxPrice)}`);
  if (args.type) parts.push(args.type);
  if (args.minRamGb) parts.push(`${args.minRamGb} GB memory or more`);
  if (args.minStorageGb) parts.push(`${args.minStorageGb} GB storage or more`);
  if (args.usage.length) parts.push(args.usage.join(', '));
  // "32 GB memory or more" already says it, so "more memory" is not repeated.
  const said = [args.minRamGb && 'more_memory', args.minStorageGb && 'more_storage'];
  const others = args.priorities.filter((name) => !said.includes(name));
  parts.push(...others.map((name) => PRIORITIES[name].label));
  return parts.join(' · ');
}

// Step 2: the model explains the results. Which products are shown, and in what
// order, was already decided by the search.
async function explain(history, text, args, search, prompt = answerPrompt) {
  const content = `Customer message: ${text}

What they are looking for: ${JSON.stringify(args)}

Search results (JSON):
${JSON.stringify(search)}`;

  const message = await chatCompletion({
    messages: [
      { role: 'system', content: prompt },
      ...history,
      { role: 'user', content },
    ],
    response_format: {
      type: 'json_schema',
      json_schema: { name: 'recommendation', strict: true, schema: answerSchema },
    },
  });

  try {
    return answerShape.parse(JSON.parse(message.content));
  } catch {
    // The search worked, so show its results even if the explanation did not.
    console.error('AI answer did not match the expected format');
    const reply = search.nothingMatched
      ? 'Nothing matched exactly. These are the closest products I found.'
      : 'These are the best matches I found.';
    return { reply, picks: [], failed: true };
  }
}

// The model re-ranks the shortlist and explains its choice. It can only choose
// from that list, so it cannot bring in anything the rules ruled out.
async function rerank(history, text, args, search) {
  const { need, nothingMatched, shortlist } = search;
  const answer = await explain(
    history,
    text,
    args,
    { need, nothingMatched, candidates: shortlist },
    rerankPrompt
  );
  const byId = new Map(shortlist.map((item) => [item.id, item]));
  const chosen = [...new Set(answer.picks.map((pick) => pick.id))]
    .filter((id) => byId.has(id))
    .slice(0, 3)
    .map((id) => byId.get(id));
  if (chosen.length) return { ...answer, found: chosen };

  // Nothing does the job, or the answer was unreadable: show the closest two.
  const found = shortlist.slice(0, 2);
  const note = `May not be right for ${need}.`;
  return {
    reply: answer.reply,
    picks: answer.failed ? [] : found.map((item) => ({ id: item.id, reason: note })),
    found,
  };
}

// "Compare the first two": the same comparison the compare page uses.
async function answerComparison({ productIds, useCase }) {
  const cannot = (text) => ({ text, searched: '', picks: [] });
  if (productIds.length < 2) return cannot('Which two or three products should I compare?');

  // Names may be misspelled here too.
  const found = [];
  for (const typed of productIds) {
    const { product, suggestions } = await resolveProduct(typed, { byMeaning: false });
    if (!product) return cartActions.notSure(suggestions);
    found.push(product.slug);
  }

  let explanation;
  try {
    explanation = await explainComparison(found, useCase);
  } catch (error) {
    // Unknown products or mixed categories are worth telling the customer about.
    if (error instanceof AppError && error.status < 429) return cannot(`${error.message}.`);
    throw error;
  }

  const products = await Product.find({ slug: { $in: found } });
  const picks = explanation.products.map((item) => ({
    product: products.find((p) => p.slug === item.slug)._id,
    reason: `${item.bestFor} Drawback: ${item.drawback}`.slice(0, 500),
  }));
  return { text: explanation.summary, searched: '', picks };
}

// A question about a product or the store, answered from the documents.
async function answerAbout(product, question) {
  const { answer, sources } = await answerQuestion(product, question);
  return {
    text: answer,
    searched: '',
    sources,
    picks: product ? [{ product: product._id }] : [],
  };
}

// For a product the customer named. A misspelling is corrected and said so; if
// it is not clear which product is meant, ask. Null when nothing is alike.
async function answerNamed(typed, question) {
  const { product, corrected, suggestions } = await resolveProduct(typed, { byMeaning: false });
  if (!product) return suggestions.length ? cartActions.notSure(suggestions) : null;

  const answer = await answerAbout(product, question);
  answer.text = cartActions.understood(typed, product, corrected) + answer.text;
  return answer;
}

async function answerFromDocuments({ productId, question }, text) {
  if (!productId) return answerAbout(null, question ?? text);
  return (await answerNamed(productId, question ?? text)) ?? cartActions.notSure([]);
}

// Has the customer said anything a search could go on?
function describesSomething(args) {
  const { category, brand, minPrice, maxPrice, type, minRamGb, minStorageGb } = args;
  const given = [category, brand, minPrice, maxPrice, type, minRamGb, minStorageGb];
  return given.some(Boolean) || args.usage.length > 0 || args.priorities.length > 0;
}

// Step 1: the model either asks for a search or replies directly. Saves nothing.
export async function answerMessage(userId, history, text) {
  const cart = await cartService.getCart(userId);
  const categories = await Category.find().sort({ sortOrder: 1 });
  // Names let the model recognise a product even when it is typed wrongly.
  const catalogue = await Product.find({}, 'name slug').limit(150);
  const request = {
    messages: [
      { role: 'system', content: understandPrompt(categories, cart.items, catalogue) },
      ...history,
      { role: 'user', content: text },
    ],
    tool_choice: 'auto',
  };
  let message = await chatCompletion({
    ...request,
    tools: [
      searchToolDefinition(categories),
      compareToolDefinition,
      questionToolDefinition,
      ...cartToolDefinitions,
    ],
  });

  // A small model sometimes searches when asked to add something. It is asked
  // once more with only the cart tools to choose from.
  const wentSearching = message.tool_calls?.some((c) => c.function?.name === 'search_products');
  if (wentSearching && asksToAdd(text)) {
    const again = await chatCompletion({ ...request, tools: cartToolDefinitions });
    if (again.tool_calls?.length) message = again;
  }

  // The model may send one list or several calls. Either way, one question is asked.
  const calls = message.tool_calls?.filter((c) => c.function?.name === 'change_cart') ?? [];
  if (calls.length) {
    const changes = calls.flatMap((c) => readCartChanges(c.function.arguments));
    return cartActions.proposeChanges(userId, changes);
  }

  if (message.tool_calls?.some((c) => c.function?.name === 'get_cart')) {
    return cartActions.cartSummary(userId);
  }

  const details = message.tool_calls?.find((c) => c.function?.name === 'get_product_details');
  if (details) return cartActions.productDetails(readCartArguments(details.function.arguments));

  const compare = message.tool_calls?.find((c) => c.function?.name === 'compare_products');
  if (compare) return answerComparison(readCompareArguments(compare.function.arguments));

  const ask = message.tool_calls?.find((c) => c.function?.name === 'answer_product_question');
  if (ask) return answerFromDocuments(readQuestionArguments(ask.function.arguments), text);

  const call = message.tool_calls?.find((c) => c.function?.name === 'search_products');
  const earlier = history.filter((m) => m.role === 'user').map((m) => m.content);
  const args = call && readSearchArguments(call.function.arguments, categories, text, earlier);

  // A search has nothing to say about a name, so a named product is looked up
  // first. Without this, an unknown name would bring back unrelated products.
  const bare = !args || !describesSomething(args);
  const typed = args?.productName;
  if (typed) {
    const named = await answerNamed(typed, text);
    // With other things to search by, a doubtful name is not worth a question.
    if (named && (bare || named.picks.length === 1)) return named;
    if (bare && call) {
      return {
        text: `I could not find a product called "${typed}". Tell me what kind of product you are looking for, and I will suggest some.`,
        searched: '',
        picks: [],
      };
    }
  }

  if (!call) {
    const reply = message.content?.trim() || 'Could you tell me a bit more about what you need?';
    return { text: reply, searched: '', picks: [] };
  }

  const below = cheaperThan(text, history);
  if (below && !(args.maxPrice < below)) args.maxPrice = below - 1;
  const uses = args.usage.filter((tag) => tag !== 'budget');
  args.need ??= uses.length ? uses.join(' and ') : undefined;

  const saved = await getPreferences(userId);
  // What they said they need it for must be met. Saved interests only affect the order.
  args.mustUsage = [...args.usage];
  const { criteria, relaxed, used, filterNames = [] } = applyPreferences(args, saved);
  let search = await searchProducts(criteria);
  // A saved budget or category must not leave the customer with nothing.
  if (search.nothingMatched && filterNames.length) search = await searchProducts(relaxed);
  else used.push(...filterNames);

  const fromSaved = used.length ? ` · from your preferences: ${used.join(', ')}` : '';
  const searched = describeSearch(args, categories) + fromSaved;
  if (below && search.nothingMatched) {
    const reply = `I do not have anything of that kind for less than ${rupees(below)}.`;
    return { text: reply, searched, picks: [] };
  }
  let found = search.shortlist ?? search.results ?? search.alternatives;
  if (!found.length) {
    return { text: 'I could not find anything like that in the store.', searched, picks: [] };
  }

  const { mustUsage, ...asked } = args;
  const lookingFor = used.length ? { ...asked, fromSavedPreferences: used } : asked;
  const answer = search.shortlist
    ? await rerank(history, text, lookingFor, search)
    : await explain(history, text, lookingFor, search);
  const { reply, picks } = answer;
  found = answer.found ?? found;
  const reasons = new Map(picks.map((pick) => [pick.id, pick.reason]));
  const products = await Product.find({ slug: { $in: found.map((item) => item.id) } });
  const idBySlug = new Map(products.map((product) => [product.slug, product._id]));

  return {
    text: reply,
    searched,
    picks: found
      .filter((item) => idBySlug.has(item.id))
      .map((item) => ({
        product: idBySlug.get(item.id),
        // How an alternative falls short comes from the store, not from the model.
        reason: [item.differs, reasons.get(item.id)].filter(Boolean).join(' ').slice(0, 500),
        score: item.matchScore,
        factors: item.scoreParts,
      })),
  };
}

export async function getMessages(userId) {
  const conversation = await loadConversation(userId);
  return (
    conversation?.messages.map((message) => toMessage(message, conversation.pendingAction)) ?? []
  );
}

// Nothing is saved unless the assistant answers, so "Try again" never duplicates.
export async function sendMessage(userId, text) {
  const conversation = await loadConversation(userId);
  const history = toHistory(conversation?.messages ?? []);
  const { pendingAction, ...answer } = await answerMessage(userId, history, text);

  await Conversation.updateOne(
    { user: userId },
    {
      // A new proposal replaces any earlier one that was not answered.
      ...(pendingAction && { $set: { pendingAction } }),
      $push: {
        messages: {
          $each: [
            { role: 'user', text },
            { role: 'assistant', ...answer, text: answer.text.slice(0, 2000) },
          ],
          $slice: -STORED_MESSAGES,
        },
      },
    },
    { upsert: true, runValidators: true }
  );

  return getMessages(userId);
}

export async function confirmAction(userId, actionId) {
  await cartActions.confirm(userId, actionId);
  return getMessages(userId);
}

export async function cancelAction(userId, actionId) {
  await cartActions.cancel(userId, actionId);
  return getMessages(userId);
}

export async function clearConversation(userId) {
  await Conversation.deleteOne({ user: userId });
}
