import { Router, type Request } from 'express';
import mongoose from 'mongoose';
import { currentUserId, requireAuth } from './auth.js';
import { Method, Result, User } from './db.js';
import type { MethodData } from './scoring.js';
import { buildUserMethod, MAX_METHODS_PER_USER } from './userMethods.js';

type StoredMethod = MethodData & { ownerId?: unknown; isPublic?: boolean };

/** Що бачить людина: стандартні тести, публічні та власні */
function visibleTo(userId: string | null) {
  return { $or: [{ ownerId: null }, { isPublic: true }, ...(userId ? [{ ownerId: userId }] : [])] };
}

async function isAdmin(userId: string | null) {
  if (!userId || !process.env.ADMIN_EMAIL) return false;
  const user = await User.findById(userId);
  return user?.email === process.env.ADMIN_EMAIL;
}

export async function findMethod(code: unknown, req: Request) {
  const filter = { code: String(code), ...visibleTo(currentUserId(req)) };
  return (await Method.findOne(filter).lean()) as unknown as StoredMethod | null;
}

export const methodRoutes = Router();

methodRoutes.get('/', async (req, res) => {
  const userId = currentUserId(req);
  const admin = await isAdmin(userId);
  const filter = admin ? {} : visibleTo(userId);
  const methods = (await Method.find(filter).sort({ order: 1, _id: 1 }).lean()) as unknown as StoredMethod[];

  res.json({
    methods: methods.map((m) => {
      const mine = Boolean(userId) && String(m.ownerId) === userId;
      return {
        id: m.code,
        title: m.title,
        description: m.description,
        questions: m.questions,
        custom: Boolean(m.ownerId),
        isPublic: Boolean(m.isPublic),
        mine,
        canDelete: Boolean(m.ownerId) && (mine || admin),
      };
    }),
  });
});

methodRoutes.post('/', requireAuth, async (req, res) => {
  const ownerId: string = res.locals.userId;
  if ((await Method.countDocuments({ ownerId })) >= MAX_METHODS_PER_USER) {
    return res.status(400).json({ error: `Можна створити не більше ${MAX_METHODS_PER_USER} методик` });
  }
  const method = buildUserMethod(req.body, `user-${new mongoose.Types.ObjectId()}`);
  if (typeof method === 'string') return res.status(400).json({ error: method });
  await Method.create({ ...method, ownerId });
  res.status(201).json({ ok: true });
});

methodRoutes.delete('/:code', requireAuth, async (req, res) => {
  const userId: string = res.locals.userId;
  const code = String(req.params.code);
  const filter = (await isAdmin(userId)) ? { code, ownerId: { $ne: null } } : { code, ownerId: userId };
  const deleted = await Method.findOneAndDelete(filter);
  if (!deleted) return res.status(404).json({ error: 'Методику не знайдено' });
  await Result.deleteMany({ methodId: code });
  res.json({ ok: true });
});
