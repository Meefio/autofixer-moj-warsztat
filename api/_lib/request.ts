import { z } from 'zod';

const maxBytes = 16 * 1024;
const message = z.strictObject({
  role: z.enum(['user', 'assistant']),
  content: z.string().min(1).max(1200),
});
const conversation = z.strictObject({ messages: z.array(message).min(1).max(9) });
export type Message = z.infer<typeof message>;

function containsVin(text: string) {
  const upper = text.normalize('NFKC').toUpperCase();
  const compact = upper.replace(/[\s.\p{Pd}_\p{Cf}]/gu, '');
  // Also catch VINs typed with O, I or Q, e.g. a zero mistaken for the letter O.
  const typo = (upper.match(/[A-Z0-9]{17,}/g) ?? []).some((token) => /\d/.test(token) && /[A-Z]/.test(token));
  return typo || /[A-HJ-NPR-Z0-9]{17}/.test(upper) || /[A-HJ-NPR-Z0-9]{13}[0-9]{4}/.test(compact);
}

// Powód odrzucenia bez treści rozmowy.
export type Rejection = 'client' | 'length' | 'encoding' | 'json' | 'format' | 'history' | 'vin';

function checkHistory(messages: Message[]): Rejection | null {
  if (messages.length % 2 !== 1) return 'history';
  let total = 0;
  for (const [index, { role, content }] of messages.entries()) {
    if (role !== (index % 2 === 0 ? 'user' : 'assistant')) return 'history';
    if (!content.trim() || (role === 'user' && content.length > 500)) return 'format';
    total += content.length;
    if (total > 4000) return 'format';
    if (containsVin(content)) return 'vin';
  }
  return null;
}

export function reject(status: number, headers: Record<string, string> = {}) {
  return new Response(null, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

export function badRequest(reason: Rejection) {
  return Response.json({ error: reason }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
}

export async function readMessages(request: Request): Promise<Message[] | Response> {
  const { pathname, search } = new URL(request.url);
  if (pathname !== '/api/chat' || search) return reject(404);
  if (request.method !== 'POST') return reject(405, { Allow: 'POST' });
  const { headers, body } = request;
  if (headers.get('x-autofixer-client') !== 'workshop-v1') return badRequest('client');
  const mediaType = headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if (mediaType !== 'application/json' || headers.has('content-encoding')) return reject(415);

  const length = headers.get('content-length');
  if (length !== null && !/^\d+$/.test(length)) return badRequest('length');
  if (Number(length) > maxBytes) return reject(413);
  if (!body) return badRequest('json');

  // Sprawdzamy też realny rozmiar, nawet bez Content-Length.
  const reader = body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let bytes = 0;
  let text = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel();
        return reject(413);
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
  } catch {
    // Treść spoza UTF-8, np. wysłana z konsoli Windows w stronie kodowej 1250.
    return badRequest('encoding');
  } finally {
    reader.releaseLock();
  }
  if (length !== null && Number(length) !== bytes) return badRequest('length');
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return badRequest('json');
  }
  const result = conversation.safeParse(json);
  if (!result.success) return badRequest('format');
  const rejection = checkHistory(result.data.messages);
  return rejection ? badRequest(rejection) : result.data.messages;
}

// Dodatkowy limit na pojedynczej instancji funkcji. WAF obejmuje wszystkie instancje.
const recent: { ip: string; time: number }[] = [];

export function rateLimited(headers: Headers) {
  const ip = headers.get('x-vercel-forwarded-for') ?? 'unknown';
  const now = Date.now();
  while (recent.length && recent[0].time <= now - 60_000) recent.shift();
  if (recent.length >= 30 || recent.filter(entry => entry.ip === ip).length >= 6) return true;
  recent.push({ ip, time: now });
  return false;
}
