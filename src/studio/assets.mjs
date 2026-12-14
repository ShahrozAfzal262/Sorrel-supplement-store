// Studio light, surfaces and props from polyhaven.com. All CC0: free for commercial use, no credit needed.
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

export const CACHE = 'node_modules/.cache/studio';
const HDRIS = ['studio_small_09'];
const TEXTURES = ['worn_rock_natural_01', 'beige_wall_001', 'rough_linen'];
const MODELS = ['shrub_04', 'wooden_spoon', 'food_lime_01'];

const get = async (url) => {
  const r = await fetch(url, { headers: { 'user-agent': 'image-build-script' } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r;
};
const download = async (url, file) => {
  if (existsSync(file)) return;
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, Buffer.from(await (await get(url)).arrayBuffer()));
  console.log(`downloaded ${file}`);
};

export async function fetchAssets() {
  for (const id of HDRIS) await download(`https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/${id}_1k.hdr`, `${CACHE}/${id}.hdr`);
  for (const id of TEXTURES) {
    if (existsSync(`${CACHE}/${id}_diff.jpg`) && existsSync(`${CACHE}/${id}_nor.jpg`)) continue;
    const files = await (await get(`https://api.polyhaven.com/files/${id}`)).json();
    const diffuse = Object.entries(files).find(([name]) => /^(diffuse|diff|col)/i.test(name))[1];
    await download(diffuse['2k'].jpg.url, `${CACHE}/${id}_diff.jpg`);
    await download(files.nor_gl['2k'].jpg.url, `${CACHE}/${id}_nor.jpg`);
  }
  for (const id of MODELS) {
    if (existsSync(`${CACHE}/${id}/model.gltf`)) continue;
    const { gltf } = (await (await get(`https://api.polyhaven.com/files/${id}`)).json()).gltf['1k'];
    for (const [path, f] of Object.entries(gltf.include)) {
      if (path.includes('..')) throw new Error(`unexpected path ${path}`);
      await download(f.url, `${CACHE}/${id}/${path}`);
    }
    await download(gltf.url, `${CACHE}/${id}/model.gltf`);
  }
}
