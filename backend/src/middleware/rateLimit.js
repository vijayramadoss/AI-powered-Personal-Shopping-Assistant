import { rateLimit } from 'express-rate-limit';

// Slows down password guessing. Successful requests are not counted.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again in 15 minutes.' },
});

// Each message costs two calls to the AI provider, so limit them per customer.
// Runs after requireAuth, which is why req.user is available.
export const assistantLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 8,
  keyGenerator: (req) => req.user.id,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'You are sending messages too quickly. Please wait a minute.' },
});
