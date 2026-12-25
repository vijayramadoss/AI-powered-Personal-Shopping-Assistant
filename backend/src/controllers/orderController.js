import * as orderService from '../services/orderService.js';

export async function placeOrder(req, res) {
  res.status(201).json({ order: await orderService.placeOrder(req.user.id, req.body) });
}

export async function listOrders(req, res) {
  res.json({ orders: await orderService.listOrders(req.user.id) });
}

export async function getOrder(req, res) {
  res.json({ order: await orderService.getOrder(req.user.id, req.params.id) });
}
