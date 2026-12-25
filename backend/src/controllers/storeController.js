import { storeDocuments } from '../seed/documents.js';
import * as homeService from '../services/homeService.js';

export async function getHome(req, res) {
  res.json(await homeService.getHome());
}

export async function getRecommended(req, res) {
  res.json({ products: await homeService.getRecommended(req.user.id) });
}

// The same texts the assistant answers from, so the two never disagree.
export function getPolicies(req, res) {
  res.json({ policies: storeDocuments });
}
