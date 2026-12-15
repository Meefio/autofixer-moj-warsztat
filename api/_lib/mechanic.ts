import { anthropic } from '@ai-sdk/anthropic';
import { isStepCount, streamText, tool } from 'ai';
import { z } from 'zod';

import parts from '../../src/data/parts.json' with { type: 'json' };
import type { Message } from './request.js';

const instructions = `Jesteś mechanikiem Autofixer. Pomagasz kierowcy Jaguara XF 2.0 sedan z 2018 r.
Odpowiadaj po polsku, prosto, najwyżej w 4 krótkich zdaniach (do ok. 70 słów), bez formatowania.
Zajmuj się tylko objawami, serwisem i częściami do tego auta. Nigdy nie proś o VIN ani dane osobowe.
Gdy brakuje informacji, zadaj jedno konkretne pytanie, które rozróżni możliwe przyczyny.
Gdy możesz postawić hipotezę, wyjaśnij ją i podaj jeden orientacyjny procent pewności.
Procentów używaj tylko do oceny pewności. Powiedz, jak potwierdzić przyczynę przed wymianą.
Przy zagrożeniu bezpieczeństwa priorytetem jest bezpieczne zatrzymanie i profesjonalna pomoc.
Gdy część jest uzasadniona, najpierw wywołaj matchPart bez żadnego tekstu, a całą odpowiedź napisz dopiero po wyniku. Zadaj najwyżej jedno pytanie. Przy prośbie o dodanie wywołaj addToCart.
Proponuj wyłącznie części potwierdzone przez matchPart. Wcześniejsze odpowiedzi w historii nie zawierają wyników narzędzi: gdy znów potrzebna jest część, po prostu wywołaj matchPart. Nie poprawiaj ani nie komentuj wcześniejszych odpowiedzi i nigdy nie wspominaj o narzędziach.
Kierowca musi sam potwierdzić dodanie na karcie. Nigdy nie twierdź, że zmieniono koszyk lub złożono zamówienie.`;

const catalog = parts.filter(part => part.vehicle === 'xf-2018');
const inputSchema = z.strictObject({
  id: z.enum(['link', 'wipers', 'cabin', 'pads', 'oil'])
    .describe(catalog.map(part => `${part.id} – ${part.name}`).join(', ')),
});

function findPart(id: string) {
  return catalog.find(part => part.id === id) ?? null;
}

const tools = {
  matchPart: tool({
    description: 'Sprawdź dopasowanie części do lokalnego profilu auta i pokaż kartę kierowcy.',
    inputSchema,
    execute: async ({ id }) => findPart(id),
  }),
  addToCart: tool({
    description: 'Sprawdź dopasowanie i poproś o potwierdzenie dodania na karcie.',
    inputSchema,
    execute: async ({ id }) => {
      const part = findPart(id);
      return part && { ...part, pendingConfirmation: true };
    },
  }),
};

export type ChatEvent =
  | { type: 'text'; delta: string }
  | { type: 'confidence'; value: number }
  | { type: 'part'; id: string }
  | { type: 'done' | 'error' };

export async function diagnose(
  messages: Message[],
  abortSignal: AbortSignal,
  emit: (event: ChatEvent) => void,
) {
  const { stream } = streamText({
    model: anthropic('claude-sonnet-5-5'),
    providerOptions: { anthropic: { effort: 'low' } },
    instructions,
    messages,
    tools,
    stopWhen: isStepCount(3),
    prepareStep: ({ stepNumber }) => stepNumber === 2 ? { activeTools: [] } : undefined,
    maxOutputTokens: 512,
    maxRetries: 0,
    timeout: 30_000,
    abortSignal,
    telemetry: { isEnabled: false },
    // Domyślna obsługa SDK drukuje błędy dostawcy. Obsługujemy je w strumieniu.
    onError: () => undefined,
    onWarning: () => undefined,
  });

  const shown = new Set<string>();
  let text = '';
  let newParagraph = false;
  for await (const event of stream) {
    if (event.type === 'start-step') newParagraph = !!text;
    if (event.type === 'text-delta' && event.text) {
      const delta = newParagraph ? '\n\n' + event.text : event.text;
      newParagraph = false;
      text += delta;
      emit({ type: 'text', delta });
    }
    if (event.type === 'tool-result' && !event.dynamic && !event.preliminary && !event.providerExecuted) {
      const id = event.output?.id;
      if (id && !shown.has(id)) {
        shown.add(id);
        emit({ type: 'part', id });
      }
    }
    if (event.type === 'error' || event.type === 'abort') break;
    if (event.type === 'finish' && event.finishReason === 'stop' && text.trim()) {
      const match = text.match(/(?<![\d.,-])(100|[1-9]?\d)\s*%/);
      if (match) emit({ type: 'confidence', value: Number(match[1]) });
      emit({ type: 'done' });
      return;
    }
  }
  emit({ type: 'error' });
}
