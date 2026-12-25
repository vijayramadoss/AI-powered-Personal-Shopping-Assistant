import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { SESSION_DAYS } from '../utils/authCookie.js';

const HASH_ROUNDS = 12;
const DUPLICATE_KEY = 11000;

// Compared against when the email is unknown, so both kinds of failed login
// take about the same time and do not reveal which emails are registered.
const PLACEHOLDER_HASH = bcrypt.hashSync('no-such-user', HASH_ROUNDS);

function createToken(user) {
  return jwt.sign({}, env.jwtSecret, { subject: user.id, expiresIn: `${SESSION_DAYS}d` });
}

// The only user fields that ever leave the backend.
function toPublicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function registerUser({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, HASH_ROUNDS);

  try {
    const user = await User.create({ name, email, passwordHash });
    return { user: toPublicUser(user), token: createToken(user) };
  } catch (error) {
    // The unique index decides, so two simultaneous sign-ups cannot both succeed.
    if (error.code === DUPLICATE_KEY) {
      const message = 'An account with this email already exists';
      throw new AppError(409, message, { email: message });
    }
    throw error;
  }
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const matches = await bcrypt.compare(password, user?.passwordHash ?? PLACEHOLDER_HASH);

  if (!user || !matches) {
    throw new AppError(401, 'Incorrect email or password');
  }
  return { user: toPublicUser(user), token: createToken(user) };
}

export async function getUserFromToken(token) {
  if (!token) {
    throw new AppError(401, 'Please log in to continue');
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw new AppError(401, 'Your session has expired. Please log in again.');
  }

  // Read the user each time, so a deleted account or a changed role applies at once.
  const user = await User.findById(payload.sub);
  if (!user) {
    throw new AppError(401, 'Your session has expired. Please log in again.');
  }
  return toPublicUser(user);
}
