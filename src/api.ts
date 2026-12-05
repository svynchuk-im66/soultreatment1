export interface User {
  name: string;
  email: string;
}

export interface SavedResult {
  methodId: string;
  answers: Record<string, string | number | boolean>;
  summary: string;
  portrait: string;
  aiReview: string;
}

export async function api<T>(url: string, body?: unknown): Promise<T> {
  const response = await fetch(url, body === undefined ? undefined : {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? 'Помилка сервера');
  return data as T;
}
