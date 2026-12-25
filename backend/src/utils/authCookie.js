import { env } from '../config/env.js';

export const AUTH_COOKIE = 'token';
export const SESSION_DAYS = 7;

const options = {
  httpOnly: true, // JavaScript in the browser cannot read it
  sameSite: 'lax', // other websites cannot send it with their POST requests
  secure: env.isProduction, // HTTPS only once deployed
  path: '/',
};

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE, token, { ...options, maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000 });
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE, options);
}
