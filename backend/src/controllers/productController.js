import * as compareService from '../services/compareService.js';
import * as productService from '../services/productService.js';

export async function listProducts(req, res) {
  res.json(await productService.listProducts(req.filters));
}

export async function getProduct(req, res) {
  res.json(await productService.getProductBySlug(req.params.slug));
}

export async function listCategories(req, res) {
  res.json({ categories: await productService.listCategories() });
}

export async function compareProducts(req, res) {
  res.json(await compareService.getComparison(req.filters.p));
}
