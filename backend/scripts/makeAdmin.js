// Usage: npm run make-admin -- someone@example.com
// Admins are only ever created here, never through the public API.
import mongoose from 'mongoose';
import { connectDatabase } from '../src/config/db.js';
import { User } from '../src/models/User.js';

const email = process.argv[2]?.trim().toLowerCase();

if (!email) {
  console.error('Usage: npm run make-admin -- someone@example.com');
  process.exit(1);
}

await connectDatabase();
const user = await User.findOneAndUpdate({ email }, { role: 'admin' });
console.log(user ? `${email} is now an admin` : `No account found for ${email}`);
await mongoose.disconnect();
