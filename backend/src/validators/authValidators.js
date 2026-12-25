import { z } from 'zod';

// bcrypt only reads the first 72 bytes of a password, so longer ones are refused.
const BCRYPT_MAX_BYTES = 72;

const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address'));

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Username must be at least 2 characters')
    .max(60, 'Username must be 60 characters or fewer'),
  email,
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .refine((value) => Buffer.byteLength(value) <= BCRYPT_MAX_BYTES, 'Password is too long'),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password'),
});
