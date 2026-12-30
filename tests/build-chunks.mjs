import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
const html = await readFile('.next/server/app/game.html', 'utf8');
const head = html.split('</head>')[0];
const initial = new Set(Array.from(head.matchAll(/src="\/_next\/(static\/[^"]+\.js)"/g), match => match[1]));
assert.ok(initial.size, 'Cannot identify the entry scripts for /game');
const deferred = new Set(['giao-thua-online', 'giao-thua-live-reactions', 'voicebacusandinh.mp3', 'house-select-title']);
const found = new Set();
let bytes = 0;
let gzipBytes = 0;
for (const chunk of initial) {
  const script = await readFile('.next/' + chunk);
  bytes += script.length;
  gzipBytes += gzipSync(script).length;
}
for (const file of await readdir('.next/static/chunks', { recursive: true })) {
  if (!file.endsWith('.js')) continue;
  const chunk = 'static/chunks/' + file.replaceAll('\\', '/');
  const script = await readFile('.next/' + chunk);
  for (const marker of deferred) {
    if (!script.includes(marker)) continue;
    assert.ok(!initial.has(chunk), marker + ' unexpectedly loaded on entry');
    found.add(marker);
  }
}
assert.deepEqual(found, deferred, 'Expected the separate scene, firework and house picker chunks');
assert.ok(bytes > 0);
console.log(`/game: ${initial.size} entry scripts, ${bytes} bytes raw, ${gzipBytes} bytes gzipped`);
