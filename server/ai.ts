import { SYSTEM_PROMPT } from './prompts.js';

export async function askAi(prompt: string): Promise<string> {
  const url = process.env.OLLAMA_URL ?? 'http://localhost:11434';
  const response = await fetch(`${url}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.OLLAMA_MODEL ?? 'gemma3:4b',
      stream: false,
      options: { temperature: 0.5, num_ctx: 8192 },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt },
      ],
    }),
    signal: AbortSignal.timeout(280_000),
  });
  if (!response.ok) throw new Error(`Ollama: ${response.status} ${await response.text()}`);
  const data = (await response.json()) as { message: { content: string } };
  return data.message.content.trim();
}
