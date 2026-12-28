import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
const html = await readFile('.next/server/app/game.html', 'utf8');
const head = html.split('</head>')[0];
const initial = new Set(Array.from(head.matchAll(/src="\/_next\/(static\/[^"]+\.js)"/g), match => match[1]));
assert.ok(initial.size, 'Cannot identify the entry scripts for /game');
const deferred = new Set(['giao-thua-online','giao-thua-live-reactions','voicebacusandinh.mp3']);
const found = new Set();
let bytes = 0;
for (const file of await readdir('.next/static/chunks')) {
  if (!file.endsWith('.js')) continue;
  const chunk = 'static/chunks/' + file;
  const script = await readFile('.next/' + chunk);
  if (initial.has(chunk)) bytes += script.length;
  for (const marker of deferred) {
    if (!script.includes(marker)) continue;
    assert.ok(!initial.has(chunk), marker + ' unexpectedly loaded on entry');
    found.add(marker);
  }
}
assert.deepEqual(found, deferred, 'Expected the separate scene and firework chunks');
assert.ok(bytes > 0);
console.log(`/game: ${initial.size} entry scripts, ${bytes} bytes before HTTP compression`);
