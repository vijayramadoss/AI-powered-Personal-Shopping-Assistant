import * as preferenceService from '../services/preferenceService.js';

export async function getPreferences(req, res) {
  const [preferences, options] = await Promise.all([
    preferenceService.getPreferences(req.user.id),
    preferenceService.getOptions(),
  ]);
  res.json({ preferences, options });
}

export async function savePreferences(req, res) {
  res.json({ preferences: await preferenceService.savePreferences(req.user.id, req.body) });
}

export async function deletePreferences(req, res) {
  await preferenceService.deletePreferences(req.user.id);
  res.status(204).end();
}
