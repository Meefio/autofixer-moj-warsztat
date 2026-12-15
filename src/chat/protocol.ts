import { findPart, type Part } from '../parts/catalog';

export type Reply = {
  text: string;
  confidence?: number;
  parts: Part[];
};

export type Turn = Reply & {
  question: string;
  state: 'pending' | 'complete' | 'failed';
  error?: string;
};

export function containsVin(text: string) {
  const upper = text.normalize('NFKC').toUpperCase();
  const compact = upper.replace(/[\s.\p{Pd}_\p{Cf}]/gu, '');
  // Also catch VINs typed with O, I or Q, e.g. a zero mistaken for the letter O.
  const typo = (upper.match(/[A-Z0-9]{17,}/g) ?? []).some((token) => /\d/.test(token) && /[A-Z]/.test(token));
  return typo || /[A-HJ-NPR-Z0-9]{17}/.test(upper) || /[A-HJ-NPR-Z0-9]{13}[0-9]{4}/.test(compact);
}

// Keep only complete pairs, newest first when calculating the request budget.
export function requestBody(history: Turn[], question: string) {
  if (!question.trim() || question.length > 500 || containsVin(question)) {
    throw new Error('Invalid question');
  }
  const messages = [{ role: 'user', content: question }];
  const encoder = new TextEncoder();
  let length = question.length;
  for (let i = history.length - 1; i >= 0 && messages.length < 9; i--) {
    const turn = history[i];
    if (turn.state !== 'complete') continue;
    const answer = turn.text.trim();
    length += turn.question.length + answer.length;
    if (length > 4000 || !answer || answer.length > 1200 || containsVin(turn.question) || containsVin(answer)) break;
    messages.unshift({ role: 'user', content: turn.question }, { role: 'assistant', content: answer });
    if (encoder.encode(JSON.stringify({ messages })).byteLength > 16 * 1024) {
      messages.splice(0, 2);
      break;
    }
  }
  return JSON.stringify({ messages });
}

export async function readReply(
  body: ReadableStream<Uint8Array>,
  onText: (text: string) => void,
): Promise<Reply> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  const reply: Reply = { text: '', parts: [] };
  let pending = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      pending += decoder.decode(value, { stream: !done });
      const lines = pending.split('\n');
      pending = done ? '' : lines.pop()!;
      for (const line of lines) {
        if (!line.trim()) continue;
        const event = JSON.parse(line);
        if (event.type === 'text' && typeof event.delta === 'string') {
          reply.text += event.delta;
          onText(reply.text);
        } else if (event.type === 'confidence' && typeof event.value === 'number') {
          if (event.value >= 0 && event.value <= 100) reply.confidence = Math.round(event.value);
        } else if (event.type === 'part' && typeof event.id === 'string') {
          const part = findPart(event.id);
          if (part && !reply.parts.includes(part)) reply.parts.push(part);
        } else if (event.type === 'done' && reply.text.trim()) {
          return reply;
        } else {
          throw new Error('Invalid or interrupted reply');
        }
      }
      if (done) throw new Error('Incomplete reply');
    }
  } finally {
    reader.releaseLock();
  }
}
