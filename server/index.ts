import express from 'express';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import path from 'node:path';
import { loginWithGoogle, requireAuth } from './auth.js';
import { Result, User } from './db.js';
import { findMethod, methodRoutes } from './methodRoutes.js';
import { seedMethods } from './seed.js';
import { evaluate } from './scoring.js';
import { askAi } from './ai.js';
import { buildPrompt } from './prompts.js';

try {
  process.loadEnvFile(); // читає .env під час запуску без Docker
} catch {
  // У Docker змінні вже передані контейнеру
}

if (!process.env.JWT_SECRET) throw new Error('Не задано JWT_SECRET у файлі .env');

await mongoose.connect(process.env.MONGO_URL ?? 'mongodb://localhost:27017/soultreatment');

await seedMethods();

const app = express();
app.use(express.json({ limit: '100kb' }), cookieParser());

app.get('/api/config', (_req, res) => {
  res.json({ googleClientId: process.env.GOOGLE_CLIENT_ID ?? '' });
});

app.use('/api/methods', methodRoutes);

// Підрахунок без збереження — для гостей
app.post('/api/evaluate', async (req, res) => {
  const method = await findMethod(req.body?.methodId, req);
  const evaluated = method && evaluate(method, req.body?.answers ?? {});
  if (!method || !evaluated) return res.status(400).json({ error: 'Некоректні відповіді' });
  res.json({ result: { methodId: method.code, answers: req.body.answers, summary: evaluated.summary, portrait: evaluated.portrait, aiReview: '' } });
});

app.post('/api/auth/google', loginWithGoogle);

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie('token').json({ ok: true });
});

app.get('/api/me', requireAuth, async (_req, res) => {
  const user = await User.findById(res.locals.userId);
  if (!user) return res.status(401).json({ error: 'Користувача не знайдено' });
  res.json({ user: { name: user.name, email: user.email } });
});

app.get('/api/results', requireAuth, async (_req, res) => {
  res.json({ results: await Result.find({ userId: res.locals.userId }) });
});

app.post('/api/results', requireAuth, async (req, res) => {
  const method = await findMethod(req.body?.methodId, req);
  const evaluated = method && evaluate(method, req.body?.answers ?? {});
  if (!method || !evaluated) return res.status(400).json({ error: 'Некоректні відповіді' });

  // Спочатку зберігаємо результат, щоб він не загубився, якщо ШІ недоступний
  const result = await Result.findOneAndUpdate(
    { userId: res.locals.userId, methodId: method.code },
    {
      answers: req.body.answers,
      summary: evaluated.summary,
      portrait: evaluated.portrait,
      aiReview: '',
    },
    { upsert: true, returnDocument: 'after' },
  );

  try {
    result!.aiReview = await askAi(buildPrompt(method, evaluated.portrait, evaluated.answered));
    await result!.save();
  } catch (error) {
    console.error('Помилка ШІ:', error);
  }
  res.json({ result });
});

// Готовий фронтенд (після npm run build)
const dist = path.resolve('dist');
app.use(express.static(dist));
app.use((req, res) => {
  if (req.method !== 'GET' || req.path.startsWith('/api')) return res.status(404).json({ error: 'Не знайдено' });
  res.sendFile(path.join(dist, 'index.html'));
});

app.listen(3000, () => console.log('Сайт працює: http://localhost:3000'));
