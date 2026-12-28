import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import sharp from 'sharp';

const sprite = readFileSync('public/icons/tet.svg', 'utf8');
const icons = Array.from(sprite.matchAll(/<g id="([^"]+)"/g), match => match[1]);

test('typed game icons and internal SVG references resolve uniquely', () => {
  const source = readFileSync('src/components/game/TetIcons.tsx', 'utf8');
  const union = source.split('export type IconName =')[1].split(';')[0];
  const names = Array.from(union.matchAll(/'([^']+)'/g), match => match[1]);
  assert.deepEqual(new Set(names), new Set(icons));
  const ids = Array.from(sprite.matchAll(/ id="([^"]+)"/g), match => match[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [, id] of sprite.matchAll(/(?:href="|url\()#([a-z]+)/g)) {
    assert.ok(ids.includes(id), id);
  }
});

test('each game icon renders at mobile size', async () => {
  for (const name of icons) {
    const svg = sprite.replace('</svg>', `<use xlink:href="#${name}"/></svg>`);
    const alpha = await sharp(Buffer.from(svg)).resize(24, 24)
      .ensureAlpha().extractChannel('alpha').raw().toBuffer();
    assert.ok(alpha.filter(value => value > 128).length > 60, name);
  }
});
