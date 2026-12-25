// Fills gaps in a search with what the customer saved. Whatever they say in the
// chat always wins. A plain function, so it is easy to test.
const rupees = (value) => `₹${value.toLocaleString('en-IN')}`;

export function applyPreferences(args, saved) {
  const criteria = { ...args };
  const used = [];
  if (args.ignoreSaved) return { criteria, relaxed: criteria, used };

  if (!args.usage.length && saved.interests.length) {
    criteria.usage = saved.interests;
    used.push(...saved.interests);
  }
  if (!args.priorities.length && saved.priorities.length) {
    criteria.priorities = saved.priorities;
    used.push('the things that matter to you');
  }
  // A preferred brand only adds to the score. It never hides other brands.
  if (!args.brand && saved.brands.length) {
    criteria.savedBrands = saved.brands;
    used.push(saved.brands.join(' or '));
  }

  // These two narrow the search, so they are dropped again if nothing is found.
  const filters = {};
  if (!args.category && !args.type && saved.categories.length) {
    filters.savedCategories = saved.categories;
  }
  if (!args.minPrice && !args.maxPrice) {
    if (saved.budgetMin) filters.minPrice = saved.budgetMin;
    if (saved.budgetMax) filters.maxPrice = saved.budgetMax;
  }

  const filterNames = [];
  if (filters.savedCategories) filterNames.push('your categories');
  if (filters.minPrice) filterNames.push(`from ${rupees(filters.minPrice)}`);
  if (filters.maxPrice) filterNames.push(`up to ${rupees(filters.maxPrice)}`);

  return {
    criteria: { ...criteria, ...filters },
    relaxed: criteria,
    used,
    filterNames,
  };
}
