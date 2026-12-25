import * as compareService from '../services/compareService.js';
import * as knowledgeService from '../services/knowledgeService.js';
import * as assistantService from '../services/assistantService.js';

export async function getMessages(req, res) {
  res.json({ messages: await assistantService.getMessages(req.user.id) });
}

export async function sendMessage(req, res) {
  res.json({ messages: await assistantService.sendMessage(req.user.id, req.body.message) });
}

export async function clearConversation(req, res) {
  await assistantService.clearConversation(req.user.id);
  res.status(204).end();
}

export async function compare(req, res) {
  const { products, useCase } = req.body;
  res.json({ explanation: await compareService.explainComparison(products, useCase) });
}

export async function ask(req, res) {
  res.json(await knowledgeService.askAboutProduct(req.body.product, req.body.question));
}

export async function confirmAction(req, res) {
  const messages = await assistantService.confirmAction(req.user.id, req.params.actionId);
  res.json({ messages });
}

export async function cancelAction(req, res) {
  const messages = await assistantService.cancelAction(req.user.id, req.params.actionId);
  res.json({ messages });
}
