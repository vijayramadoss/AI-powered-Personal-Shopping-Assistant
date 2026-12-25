import { Order, ORDER_STATUSES, NEXT_STATUSES } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import { toOrder } from './orderService.js';

const PAGE_SIZE = 20;
export const LOW_STOCK = 5;

const notCancelled = { $match: { status: { $ne: 'cancelled' } } };

// Basic analytics, counted by the database. Cancelled orders are not sales.
export async function getSummary() {
  const [customers, products, lowStock, byStatus, sales, topProducts] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments(),
    Product.find({ stock: { $lte: LOW_STOCK } }, 'name stock').sort({ stock: 1, name: 1 }),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Order.aggregate([
      notCancelled,
      { $group: { _id: null, revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
    ]),
    Order.aggregate([
      notCancelled,
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          name: { $last: '$items.name' },
          sold: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        },
      },
      { $sort: { sold: -1, revenue: -1 } },
      { $limit: 5 },
    ]),
  ]);

  const { revenue = 0, orders = 0 } = sales[0] ?? {};
  const counts = new Map(byStatus.map(({ _id, count }) => [_id, count]));

  return {
    revenue,
    orders,
    averageOrder: orders ? Math.round(revenue / orders) : 0,
    customers,
    products,
    ordersByStatus: ORDER_STATUSES.map((status) => ({ status, count: counts.get(status) ?? 0 })),
    lowStock: lowStock.map(({ id, name, stock }) => ({ id, name, stock })),
    topProducts: topProducts.map(({ _id, name, sold, revenue: amount }) => ({
      id: String(_id),
      name,
      sold,
      revenue: amount,
    })),
  };
}

export async function listOrders({ status, page }) {
  const filter = status ? { status } : {};
  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .populate('user', 'name email'),
    Order.countDocuments(filter),
  ]);

  return {
    orders: orders.map((order) => ({
      ...toOrder(order),
      customer: order.user ? { name: order.user.name, email: order.user.email } : null,
      nextStatuses: NEXT_STATUSES[order.status],
    })),
    total,
    page,
    pages: Math.ceil(total / PAGE_SIZE),
  };
}
