import { diagnose, type ChatEvent } from './_lib/mechanic.js';
import { rateLimited, readMessages, reject } from './_lib/request.js';

export default {
  async fetch(request: Request) {
    const messages = await readMessages(request);
    if (messages instanceof Response) return messages;
    if (rateLimited(request.headers)) return reject(429, { 'Retry-After': '60' });
    if (process.env.CHAT_ENABLED !== '1' || !process.env.ANTHROPIC_API_KEY?.trim()) {
      return reject(503);
    }

    const cancelled = new AbortController();
    const signal = AbortSignal.any([request.signal, cancelled.signal]);
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const emit = (event: ChatEvent) => {
          if (!cancelled.signal.aborted) {
            controller.enqueue(encoder.encode(JSON.stringify(event) + '\n'));
          }
        };
        try {
          await diagnose(messages, signal, emit);
        } catch {
          emit({ type: 'error' });
        } finally {
          if (!cancelled.signal.aborted) controller.close();
        }
      },
      cancel() {
        cancelled.abort();
      },
    });
    return new Response(stream, {
      headers: {
        'Content-Type': 'application/x-ndjson; charset=utf-8',
        'Cache-Control': 'no-store, no-transform',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  },
};
