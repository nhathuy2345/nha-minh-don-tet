import test from 'node:test';
import assert from 'node:assert/strict';
import { createSaveQueue } from '../src/lib/save-queue.ts';

test('coalesces a drag and serializes the next change', async () => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const sent = [];
  const queue = createSaveQueue(async n => { sent.push(n); await gate; }, assert.fail);
  for (let i = 0; i < 100; i++) queue.push(i);
  const first = queue.flush();
  queue.push(100);
  queue.push(101);
  const second = queue.flush();
  assert.deepEqual(sent, [99]);
  release();
  await Promise.all([first,second]);
  assert.deepEqual(sent, [99,101]);
  assert.equal(queue.pending,false);
});

test('failed requests keep latest data and stop automatic writes', async () => {
  const sent = [];
  let errors = 0;
  const q = createSaveQueue(async n => {
    sent.push(n);
    if (n === 1) throw Error('offline');
  }, () => errors++);
  q.push(1);
  await q.flush();
  q.push(2);
  await q.flush();
  assert.equal(q.pending,true);
  assert.deepEqual(sent,[1]);
  await q.retry();
  assert.equal(errors,1);
  assert.deepEqual(sent,[1,2]);
});
