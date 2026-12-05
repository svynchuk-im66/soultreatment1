import type { Request, Response, NextFunction } from 'express';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import { User } from './db.js';

const google = new OAuth2Client();
const WEEK = 7 * 24 * 60 * 60 * 1000;

function secret(): string {
  const value = process.env.JWT_SECRET;
  if (!value) throw new Error('Не задано JWT_SECRET у файлі .env');
  return value;
}

export async function loginWithGoogle(req: Request, res: Response) {
  try {
    // Перевіряємо, що токен справді видав Google саме для нашого сайту
    const ticket = await google.verifyIdToken({
      idToken: req.body?.credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const profile = ticket.getPayload()!;

    // Перший вхід створює користувача (це і є реєстрація)
    const user = await User.findOneAndUpdate(
      { googleId: profile.sub },
      { email: profile.email, name: profile.name },
      { upsert: true, returnDocument: 'after' },
    );

    const token = jwt.sign({ id: user!.id }, secret(), { expiresIn: '7d' });
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax', maxAge: WEEK });
    res.json({ user: { name: user!.name, email: user!.email } });
  } catch (error) {
    console.error('Помилка входу:', error);
    res.status(401).json({ error: 'Не вдалося увійти через Google' });
  }
}

/** id користувача з cookie або null для гостя */
export function currentUserId(req: Request): string | null {
  try {
    return (jwt.verify(req.cookies.token, secret()) as { id: string }).id;
  } catch {
    return null;
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const data = jwt.verify(req.cookies.token, secret()) as { id: string };
    res.locals.userId = data.id;
    next();
  } catch {
    res.status(401).json({ error: 'Спочатку увійдіть' });
  }
}
