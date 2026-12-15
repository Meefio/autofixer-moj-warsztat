import { fetch } from 'expo/fetch';
import { useEffect, useRef, useState } from 'react';

import { chatUrl } from '../config';
import { readReply, requestBody, type Turn } from './protocol';

export default function useChat() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const active = useRef<AbortController | null>(null);
  const last = turns[turns.length - 1];

  useEffect(() => () => {
    active.current?.abort();
    active.current = null;
  }, []);

  async function send(question: string) {
    if (active.current) return;
    const request = new AbortController();
    active.current = request;
    const timeout = setTimeout(() => request.abort(), 45_000);
    const retry = last?.state === 'failed' && last.question === question;
    const history = retry ? turns.slice(0, -1) : turns;
    const turn: Turn = { question, text: '', parts: [], state: 'pending' };
    const show = (next: Turn) => {
      if (active.current === request) setTurns([...history, next]);
    };
    show(turn);
    let error = 'Nie udało się połączyć z mechanikiem.';
    let partial = '';
    try {
      const response = await fetch(chatUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Autofixer-Client': 'workshop-v1',
        },
        body: requestBody(history, question),
        signal: request.signal,
      });
      if (response.status === 429) error = 'Za dużo wiadomości. Spróbuj ponownie za chwilę.';
      if (response.status === 503) error = 'Mechanik jest chwilowo niedostępny.';
      if (response.status === 400) error = 'Mechanik nie przyjął tej wiadomości. Napisz ją inaczej i wyślij ponownie.';
      if (!response.ok || !response.body) throw new Error('Unavailable');

      const reply = await readReply(response.body, (text) => {
        partial = text;
        show({ ...turn, text });
      });
      show({ ...turn, ...reply, state: 'complete' });
    } catch {
      if (partial) error = 'Odpowiedź została przerwana.';
      show({ ...turn, text: partial, state: 'failed', error });
      request.abort();
    } finally {
      clearTimeout(timeout);
      if (active.current === request) active.current = null;
    }
  }

  return { turns, pending: last?.state === 'pending', send };
}
