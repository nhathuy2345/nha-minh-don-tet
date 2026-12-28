import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readdir, stat } from 'node:fs/promises';
import sharp from 'sharp';
import images from '../src/data/images.generated.json' with { type: 'json' };

test('each original has a smaller WebP with its aspect ratio and transparent item edges', async () => {
  const files = await readdir('public/images', { recursive: true });
  const keys = files.filter(f => /\.(png|jpe?g)$/i.test(f)).map(f => '/images/' + f.replaceAll('\\', '/'));
  assert.deepEqual(Object.keys(images).sort(), keys.sort());
  for (const key of keys) {
    const original = 'public' + key;
    const { src, width, height } = images[key];
    const file = 'public' + src;
    const before = await sharp(original).metadata();
    const after = await sharp(file).metadata();
    assert.equal(after.format, 'webp', key);
    assert.equal(width, after.width);
    assert.equal(height, after.height);
    assert.ok(Math.abs(width - height * before.width / before.height) <= 1, key);
    if (key.startsWith('/images/items/') && before.hasAlpha) assert.ok(after.hasAlpha, key);
    assert.ok((await stat(file)).size < (await stat(original)).size, key);
  }
});
