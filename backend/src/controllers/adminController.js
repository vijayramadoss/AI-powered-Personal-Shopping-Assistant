import * as adminService from '../services/adminService.js';

export async function getSummary(req, res) {
  res.json(await adminService.getSummary());
}
