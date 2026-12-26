// Asks the assistant every question in eval/cases.js, using the real AI and your
// database, and marks the answers. Your account, chat and cart are not touched:
// it uses a made-up user id and removes the one test cart it creates.
//
//   npm run eval              all cases
//   npm run eval -- cart      only cases whose name contains "cart"
//   npm run eval -- --before  without matching by need and AI re-ranking
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import mongoose from 'mongoose';
import { cases } from '../eval/cases.js';
import {
  checkChanges,
  checkProducts,
  checkTool,
  madeUpNumbers,
  writtenText,
} from '../eval/checks.js';
import { connectDatabase } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { Cart } from '../src/models/Cart.js';
import { Category } from '../src/models/Category.js';
import { Product } from '../src/models/Product.js';
import { answerMessage } from '../src/services/assistantService.js';

// The free AI plan limits how many requests can be sent each minute.
const PAUSE_MS = Number(process.env.EVAL_PAUSE_MS ?? 6000);
const RETRY_AFTER_MS = 45_000;
const before = process.argv.includes('--before');
const REPORT = new URL(`../eval/${before ? 'before' : 'last'}-run.json`, import.meta.url);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Listens to the calls made to the AI, without changing them.
let calls = [];
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, options) => {
  const response = await realFetch(url, options);
  if (response.ok && String(url).endsWith('/chat/completions')) {
    const data = await response.clone().json().catch(() => null);
    const message = data?.choices?.[0]?.message;
    if (message) calls.push({ sent: JSON.parse(options.body), message });
  }
  return response;
};

async function ask(testCase, userId, products) {
  await Cart.deleteOne({ user: userId });
  if (testCase.cart) {
    const items = testCase.cart.map(([slug, quantity]) => ({
      product: products.bySlug.get(slug)?._id,
      quantity,
    }));
    await Cart.create({ user: userId, items });
  }
  calls = [];
  const started = Date.now();
  const answer = await answerMessage(userId, testCase.history ?? [], testCase.message);
  return { answer, seconds: (Date.now() - started) / 1000 };
}

function mark(testCase, answer, products) {
  // If the assistant had to ask the model twice, the second choice is what counts.
  const choice = calls.filter((c) => c.sent.tools).at(-1);
  const used = choice?.message.tool_calls?.[0]?.function?.name ?? 'none';
  const shown = answer.picks.map((pick) => products.byId.get(String(pick.product))).filter(Boolean);
  const changes = (answer.pendingAction?.changes ?? []).map((c) => [
    c.type,
    products.byId.get(String(c.product))?.slug,
    c.quantity,
  ]);

  const tool = checkTool(testCase.tool, used) ? [] : [`used ${used}`];
  const results = [
    ...(testCase.products ? checkProducts(testCase.products, shown) : []),
    ...(testCase.changes ? checkChanges(testCase.changes, changes) : []),
  ];

  const facts = [];
  const text = [answer.text, ...answer.picks.map((pick) => pick.reason ?? '')].join(' ');
  if (testCase.says && !testCase.says.test(text)) facts.push('the answer misses the fact');
  if (testCase.never?.test(text)) facts.push('the answer says something it must not');
  for (const call of calls.filter((c) => c.message.content)) {
    const given = call.sent.messages.map((m) => m.content).join('\n');
    const made = madeUpNumbers(writtenText(call.message.content), given);
    if (made.length) facts.push(`numbers not in the data: ${made.join(', ')}`);
  }

  return { tool, results, facts, text: answer.text };
}

async function main() {
  if (!env.ai.apiKey) throw new Error('AI_API_KEY is missing in backend/.env');
  const only = process.argv.slice(2).filter((a) => a !== '--before').join(' ').toLowerCase();
  if (before) env.ai.matchByNeed = false;
  const chosen = cases.filter((c) => c.name.toLowerCase().includes(only));
  if (!chosen.length) throw new Error(`No case name contains "${only}"`);

  await connectDatabase();
  const categories = new Map((await Category.find()).map((c) => [c.id, c.slug]));
  const all = (await Product.find()).map((p) => ({
    _id: p._id,
    slug: p.slug,
    price: p.price,
    category: categories.get(String(p.category)),
  }));
  const products = {
    byId: new Map(all.map((p) => [String(p._id), p])),
    bySlug: new Map(all.map((p) => [p.slug, p])),
  };

  const userId = new mongoose.Types.ObjectId();
  const done = [];
  const way = before ? ' The old way, without matching by need.' : '';
  console.log(`\nModel: ${env.ai.model}. Running ${chosen.length} cases.${way}\n`);

  try {
    for (const [index, testCase] of chosen.entries()) {
      if (index) await wait(PAUSE_MS);
      let outcome;
      for (let attempt = 1; !outcome; attempt += 1) {
        try {
          const { answer, seconds } = await ask(testCase, userId, products);
          outcome = { ...mark(testCase, answer, products), seconds };
        } catch (error) {
          if ([429, 503].includes(error.status) && attempt < 3) {
            console.log('   The AI is busy or at its limit, waiting before trying again.');
            await wait(RETRY_AFTER_MS);
          } else {
            outcome = { error: error.message };
          }
        }
      }

      done.push({ name: testCase.name, message: testCase.message, ...outcome });
      const problems = outcome.error
        ? [outcome.error]
        : [...outcome.tool, ...outcome.results, ...outcome.facts];
      const label = outcome.error ? 'SKIP' : problems.length ? 'FAIL' : 'ok  ';
      const time = outcome.error ? '' : ` (${outcome.seconds.toFixed(1)}s)`;
      console.log(`${label} ${testCase.name}${time}`);
      if (problems.length) console.log(`       ${problems.join('; ')}`);
    }
  } finally {
    await Cart.deleteOne({ user: userId });
    await mongoose.disconnect();
  }

  await report(done, only);
}

async function report(done, only) {
  const ran = done.filter((d) => !d.error);
  if (!ran.length) throw new Error('No case could be run. Check the messages above.');

  const share = (key) => ran.filter((d) => !d[key].length).length;
  const passed = ran.filter((d) => !d.tool.length && !d.results.length && !d.facts.length).length;
  const times = ran.map((d) => d.seconds);
  const summary = {
    model: env.ai.model,
    date: new Date().toISOString(),
    cases: ran.length,
    passed,
    rightTool: share('tool'),
    rightResult: share('results'),
    honest: share('facts'),
    averageSeconds: Number((times.reduce((a, b) => a + b, 0) / times.length).toFixed(1)),
    slowestSeconds: Number(Math.max(...times).toFixed(1)),
  };

  console.log(`
Passed           ${passed} of ${ran.length}
Right tool       ${summary.rightTool} of ${ran.length}
Right products   ${summary.rightResult} of ${ran.length}
No made-up facts ${summary.honest} of ${ran.length}
Time per answer  ${summary.averageSeconds}s average, ${summary.slowestSeconds}s slowest`);
  if (done.length > ran.length) console.log(`Not run          ${done.length - ran.length}`);

  // Only full runs are compared, so the numbers mean the same thing.
  if (only) return;
  if (existsSync(REPORT)) {
    const last = JSON.parse(await readFile(REPORT, 'utf8')).summary;
    console.log(`Last full run    ${last.passed} of ${last.cases} passed`);
  }
  await writeFile(REPORT, JSON.stringify({ summary, cases: done }, null, 2));
  console.log(`Every answer is saved in backend/eval/${before ? 'before' : 'last'}-run.json`);
}

main().catch(async (error) => {
  console.error(error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
