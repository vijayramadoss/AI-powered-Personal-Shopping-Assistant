import { z } from 'zod';

const required = (label, max = 80) =>
  z.string().trim().min(1, `Enter ${label}`).max(max, 'This is too long');

export const placeOrderSchema = z.object({
  fullName: required('your name', 60),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, 'Enter a 10 digit mobile number'),
  line1: required('your address', 120),
  line2: z.string().trim().max(120, 'This is too long').default(''),
  city: required('your city'),
  state: required('your state'),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9]\d{5}$/, 'Enter a 6 digit PIN code'),
  // The total the customer saw. It is compared with the real total and is never
  // used as the price.
  expectedTotal: z.number().int().min(0),
});
