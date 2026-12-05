import fs from 'node:fs';
import { Method } from './db.js';
import type { MethodData } from './scoring.js';

/** Заповнює базу початковими тестами. Те, що вже є в базі, не перезаписується. */
export async function seedMethods() {
  const file = new URL('./seed/methods.json', import.meta.url);
  const methods = JSON.parse(fs.readFileSync(file, 'utf8')) as MethodData[];
  for (const method of methods) {
    await Method.updateOne({ code: method.code }, { $setOnInsert: method }, { upsert: true });
  }
}
