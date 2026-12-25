import { User } from '../models/User.js';

export async function getSummary() {
  const customers = await User.countDocuments({ role: 'customer' });
  return { customers };
}
