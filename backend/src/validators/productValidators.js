import { z } from 'zod';

const price = z.coerce.number('Enter a number').int('Use whole rupees').min(0, 'Price cannot be negative');
const slug = z.string().trim().toLowerCase().max(80);

export const SORT_OPTIONS = ['featured', 'price_asc', 'price_desc', 'rating', 'newest'];

export const productListSchema = z
  .object({
    q: z.string().trim().max(80, 'Search is too long').optional(),
    category: slug.optional(),
    minPrice: price.optional(),
    maxPrice: price.optional(),
    sort: z.enum(SORT_OPTIONS, 'Unknown sort option').default('featured'),
    page: z.coerce.number('Enter a page number').int().min(1).max(1000).default(1),
    limit: z.coerce.number().int().min(1).max(48).default(12),
  })
  .refine(
    ({ minPrice, maxPrice }) =>
      minPrice === undefined || maxPrice === undefined || minPrice <= maxPrice,
    { path: ['maxPrice'], message: 'Maximum price must be at least the minimum price' }
  );

export const MAX_COMPARED = 3;

// "?p=slug-one,slug-two"
export const compareQuerySchema = z.object({
  p: z
    .string('Choose a product to compare')
    .max(300)
    .transform((value) => [...new Set(value.toLowerCase().split(',').filter(Boolean))])
    .pipe(z.array(slug).min(1, 'Choose a product to compare').max(MAX_COMPARED, 'Compare up to 3 products')),
});
