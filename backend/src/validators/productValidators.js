import { z } from 'zod';

const price = z.coerce.number('Enter a number').int('Use whole rupees').min(0, 'Price cannot be negative');
const slug = z.string().trim().toLowerCase().max(80);

export const SORT_OPTIONS = ['popular', 'featured', 'price_asc', 'price_desc', 'rating', 'newest'];

export const productListSchema = z
  .object({
    q: z.string().trim().max(80, 'Search is too long').optional(),
    category: slug.optional(),
    minPrice: price.optional(),
    maxPrice: price.optional(),
    // Several brands are sent as "?brand=Apple,HP".
    brand: z
      .string()
      .max(300)
      .transform((value) => value.split(',').map((b) => b.trim()).filter(Boolean))
      .optional(),
    minRating: z.coerce.number('Choose a rating').min(1).max(5).optional(),
    inStock: z.literal('1', 'Unknown choice').optional(),
    sort: z.enum(SORT_OPTIONS, 'Unknown sort option').default('popular'),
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
