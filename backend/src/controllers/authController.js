import * as authService from '../services/authService.js';
import { clearAuthCookie, setAuthCookie } from '../utils/authCookie.js';

export async function register(req, res) {
  const { user, token } = await authService.registerUser(req.body);
  setAuthCookie(res, token);
  res.status(201).json({ user });
}

export async function login(req, res) {
  const { user, token } = await authService.loginUser(req.body);
  setAuthCookie(res, token);
  res.json({ user });
}

export function logout(req, res) {
  clearAuthCookie(res);
  res.status(204).end();
}

export function getCurrentUser(req, res) {
  res.json({ user: req.user });
}
