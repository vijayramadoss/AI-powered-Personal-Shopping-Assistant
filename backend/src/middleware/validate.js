import { AppError } from '../utils/AppError.js';

function parse(schema, input) {
  const result = schema.safeParse(input);
  if (result.success) return result.data;

  const fields = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (!field || fields[field]) continue;
    fields[field] = input[field] === undefined ? 'This field is required' : issue.message;
  }
  throw new AppError(400, 'Please check the highlighted fields', fields);
}

// Checks req.body against a schema. Unknown fields are dropped, so a request
// that sneaks in "role": "admin" never reaches the service.
export function validateBody(schema) {
  return (req, res, next) => {
    req.body = parse(schema, req.body ?? {});
    next();
  };
}

// Same check for the values after "?" in the address. Express does not allow
// req.query to be replaced, so the clean values go in req.filters. An empty
// value such as "maxPrice=" means the filter is not set.
export function validateQuery(schema) {
  return (req, res, next) => {
    const filled = Object.entries(req.query).filter(([, value]) => value !== '');
    req.filters = parse(schema, Object.fromEntries(filled));
    next();
  };
}
