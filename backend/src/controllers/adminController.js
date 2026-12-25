import { USAGE_TAGS } from '../ai/searchTool.js';
import * as categories from '../services/adminCategoryService.js';
import * as products from '../services/adminProductService.js';
import * as adminService from '../services/adminService.js';
import * as orderService from '../services/orderService.js';

export async function getSummary(req, res) {
  res.json(await adminService.getSummary());
}

export async function listProducts(req, res) {
  res.json(await products.listProducts(req.filters));
}

export async function getFormOptions(req, res) {
  res.json(await products.getFormOptions(USAGE_TAGS));
}

export async function getProduct(req, res) {
  res.json({ product: await products.getProduct(req.params.id) });
}

export async function createProduct(req, res) {
  res.status(201).json({ product: await products.createProduct(req.body) });
}

export async function updateProduct(req, res) {
  res.json({ product: await products.updateProduct(req.params.id, req.body) });
}

export async function setStock(req, res) {
  res.json({ product: await products.setStock(req.params.id, req.body.stock) });
}

export async function deleteProduct(req, res) {
  await products.deleteProduct(req.params.id);
  res.status(204).end();
}

export async function listCategories(req, res) {
  res.json({ categories: await categories.listCategories() });
}

export async function createCategory(req, res) {
  res.status(201).json({ category: await categories.createCategory(req.body) });
}

export async function updateCategory(req, res) {
  res.json({ category: await categories.updateCategory(req.params.id, req.body) });
}

export async function deleteCategory(req, res) {
  await categories.deleteCategory(req.params.id);
  res.status(204).end();
}

export async function listOrders(req, res) {
  res.json(await adminService.listOrders(req.filters));
}

export async function changeOrderStatus(req, res) {
  res.json({ order: await orderService.changeStatus(req.params.id, req.body.status) });
}
