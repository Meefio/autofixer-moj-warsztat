/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { readMessages } from '../api/_lib/request.ts';

const question = 'Stuka mi coś przy skręcie, co to może być?';

function post(body: BodyInit) {
  return new Request('https://autofixer.test/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Autofixer-Client': 'workshop-v1' },
    body,
  });
}

const json = (content: string) => JSON.stringify({ messages: [{ role: 'user', content }] });

for (const content of [question, 'ą ć ę ł ń ó ś ź ż', 'Ą Ć Ę Ł Ń Ó Ś Ź Ż']) {
  test(`accepts Polish letters: ${content}`, async () => {
    assert.deepEqual(await readMessages(post(json(content))), [{ role: 'user', content }]);
  });
}

test('explains a body that is not UTF-8 without echoing it', async () => {
  // "ś" in Windows-1250, as a Polish Windows console sends it.
  const bytes = new TextEncoder().encode(json('co#'));
  bytes[bytes.indexOf(0x23)] = 0x9c;
  const response = await readMessages(post(bytes));
  assert.ok(response instanceof Response);
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: 'encoding' });
});
