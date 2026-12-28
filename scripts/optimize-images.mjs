import { mkdir, readdir, stat, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import sharp from 'sharp';

// Keep logical asset paths in saves and SQL. Only the files served to the browser change.
const assets = {};
let before = 0;
let after = 0;
for (const path of (await readdir('public/images', { recursive: true })).sort()) {
  const name = path.replaceAll('\\', '/');
  if (!/\.(png|jpe?g)$/i.test(name)) continue;
  const key = '/images/' + name;
  const src = '/optimized/' + name.replace(/\.[^.]+$/, '.webp');
  const item = name.startsWith('items/');
  const maxSize = item ? 576 : name.startsWith('chars/') ? 192 : 1920;
  await mkdir(dirname('public' + src), { recursive: true });
  const { width, height, size } = await sharp('public' + key)
    .resize(maxSize, maxSize, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: item ? 88 : 84, effort: 5 })
    .toFile('public' + src);
  before += (await stat('public' + key)).size;
  after += size;
  assets[key] = { src, width, height };
}
await writeFile('src/data/images.generated.json', JSON.stringify(assets, null, 2) + '\n');
console.log(`${Object.keys(assets).length} assets: ${before} -> ${after} bytes`);
