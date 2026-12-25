import app from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { Cart } from './models/Cart.js';
import { Order } from './models/Order.js';
import { User } from './models/User.js';

try {
  await connectDatabase();
  // Wait for the collections and unique indexes before accepting requests.
  await Promise.all([User.init(), Cart.init(), Order.init()]);
  app.listen(env.port, () => console.log(`API running at http://localhost:${env.port}`));
} catch (error) {
  console.error(`Could not start the server: ${error.message}`);
  process.exit(1);
}
