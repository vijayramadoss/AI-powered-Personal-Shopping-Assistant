import { AUTH_COOKIE } from '../utils/authCookie.js';
import { AppError } from '../utils/AppError.js';
import { getUserFromToken } from '../services/authService.js';

// Authentication: who are you?
export async function requireAuth(req, res, next) {
  req.user = await getUserFromToken(req.cookies[AUTH_COOKIE]);
  next();
}

// Authorization: are you allowed to do this? Always runs after requireAuth.
export function requireRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) {
      throw new AppError(403, 'You do not have permission to do this');
    }
    next();
  };
}
