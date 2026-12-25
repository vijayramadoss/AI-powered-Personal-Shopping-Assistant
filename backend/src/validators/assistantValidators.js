import { z } from 'zod';

export const messageSchema = z.object({
  message: z
    .string('Type a message')
    .trim()
    .min(1, 'Type a message')
    .max(500, 'Please keep it under 500 characters'),
});
