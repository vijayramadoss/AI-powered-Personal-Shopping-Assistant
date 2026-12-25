# Zayvan: AI Personal Shopping Assistant

An electronics store where you can ask for what you need in plain words, such as "a light laptop for programming under 60,000", and get recommendations from the store's own catalogue with the reasons behind them.

The catalogue lists real products with approximate Indian prices (checked December 2026). Stock is demo data. No payments are taken.

## What it does

**Store**
- Sign up and log in
- Browse, search (with spelling correction) and filter products
- Cart, checkout and order history

**Assistant**
- Recommendations ranked by a transparent score
- Side by side comparison of two or three products
- Answers about products and store policies, with the source named
- Cart changes on request, applied only after you press Confirm
- Uses your saved preferences

**Admin**
- Manage products, categories, stock and order status
- Sales figures, best sellers and low stock

## Built with

| Part | Technology |
|---|---|
| Frontend | Next.js (App Router), React, Tailwind CSS |
| Backend | Node.js, Express, Mongoose, zod |
| Database | MongoDB Atlas with Atlas Vector Search |
| AI | Google Gemini through its OpenAI-compatible API: tool calling, structured outputs, embeddings. No AI framework |
| Login | JWT in an httpOnly cookie, bcrypt |

## How the AI is kept in check

```
message -> model picks a tool -> server checks the arguments -> server queries the database
        -> server ranks the results -> model explains them -> server builds the product cards
```

- The model never sees or writes a database query.
- Prices, stock and product cards come from the database, not from the model's text.
- A cart change is only a proposal until the customer presses Confirm.
- If the documents do not answer a question, the assistant says so.
- API keys stay on the backend.

## Run it locally

You need Node.js 22 or newer, a MongoDB Atlas cluster (the free one works) and, for the assistant, a free [Gemini API key](https://aistudio.google.com/apikey).

Create `backend/.env`:

```
PORT=4000
NODE_ENV=development
MONGODB_URI=your Atlas connection string, with a database name before the "?"
JWT_SECRET=a random text of at least 32 characters
AI_API_KEY=your Gemini key
```

Create `frontend/.env.local`:

```
BACKEND_URL=http://localhost:4000
```

Then:

```
cd backend
npm install
npm run seed          # sample products
npm run index-docs    # search index for product questions
npm run dev
```

In a second terminal:

```
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. To use the admin pages, register, then run `npm run make-admin -- you@example.com` in `backend` and reload.

## Tests

`npm test` in `backend` covers ranking, text splitting, name matching, spelling correction and preference merging. `npm run lint` and `npm run build` check the frontend.

## Project layout

```
backend/src    routes, controllers, services, models, validators, ai, config
frontend/src   app (pages), components, context, lib
```

## Known limits

- No payments, password reset, email or picture upload.
- With free AI plans, requests are limited, and the provider may use the content to improve its products.
- A very badly misspelled name may not be recognised.
