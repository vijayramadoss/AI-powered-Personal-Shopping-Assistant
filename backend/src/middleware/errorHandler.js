import { AppError } from '../utils/AppError.js';

export function notFound(req, res) {
  res.status(404).json({ message: `No route for ${req.method} ${req.path}` });
}

// Express recognises an error handler by its four parameters, so "next" must stay.
export function errorHandler(error, req, res, next) {
  if (error instanceof AppError) {
    return res.status(error.status).json({ message: error.message, fields: error.fields });
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'The request body is not valid JSON' });
  }

  if (error.type === 'entity.too.large') {
    return res.status(413).json({ message: 'The request is too large' });
  }

  // Two requests changed the same document at once (see models/Cart.js).
  if (error.name === 'VersionError') {
    return res.status(409).json({ message: 'This just changed. Please reload and try again.' });
  }

  console.error(error);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
}
