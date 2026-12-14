// Path-traces the product images. Needs Chrome with WebGPU. The first run downloads free CC0 assets.
//   npm run images            every still
//   npm run images -- pour    the "Twist. Pop. Pour." scroll sequence (about 20 minutes; it resumes if stopped)
//   npm run images -- bottle  one still by name. Add --scale=0.4 --samples=24 for a quick draft
// Run both after changing the name or the artwork in src/studio/label.js.
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import { simulate } from './physics.mjs';
import { storyFrames } from './frames.mjs';
import { CACHE, fetchAssets } from './assets.mjs';
import { STILLS } from './stills.mjs';

const chrome = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => p && existsSync(p));
if (!chrome) throw new Error('Chrome not found. Set CHROME_PATH to its location.');

const args = process.argv.slice(2);
const only = args.filter((a) => !a.startsWith('--'));
const flag = (name, fallback) => Number(args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? fallback);

await mkdir(CACHE, { recursive: true });
await fetchAssets();
if (!existsSync(`${CACHE}/sim.json`)) {
  console.log('Simulating the pour');
  await writeFile(`${CACHE}/sim.json`, JSON.stringify(await simulate()));
}
const sim = JSON.parse(await readFile(`${CACHE}/sim.json`, 'utf8'));

const server = await createServer({
  server: { port: flag('port', 5199), hmr: false, watch: null },
  cacheDir: `node_modules/.vite-studio-${flag('port', 5199)}`,
  logLevel: 'silent',
  // Bundled together on purpose: two copies of three.js break the path tracer's shaders
  optimizeDeps: {
    include: ['three', 'three/webgpu', 'three/tsl', 'three-mesh-bvh', 'three-mesh-bvh/webgpu', 'three/addons/loaders/HDRLoader.js',
      'three/addons/loaders/GLTFLoader.js', 'oidn-webgpu', 'three-gpu-pathtracer/webgpu'],
  },
});
await server.listen();
const browser = await puppeteer.launch({ executablePath: chrome, protocolTimeout: 1_800_000 });
const save = (file, data) => writeFile(file, Buffer.from(data.split(',')[1], 'base64'));
try {
  const page = await browser.newPage();
  page.on('console', (m) => {
    if (m.type() === 'error' || m.text().startsWith('shot')) console.log('  ', m.text().slice(0, 300));
  });
  page.on('pageerror', (e) => console.log('  ', String(e).slice(0, 600)));
  await page.goto(`${server.resolvedUrls.local[0]}src/studio/studio.js`);

  if (only.includes('pour')) {
    const { tip, fall, frames } = storyFrames(sim);
    const dir = 'public/images/pour';
    await mkdir(`${dir}/small`, { recursive: true });
    if (args.includes('--fresh')) for (const f of await readdir(dir)) if (f.endsWith('.webp')) await rm(`${dir}/${f}`);
    await writeFile('src/data/pour.json', `${JSON.stringify({ count: frames.length, tip, fall })}\n`);
    let ready = false;
    for (let i = 0; i < frames.length; i++) {
      const name = `${String(i).padStart(2, '0')}.webp`;
      if (existsSync(`${dir}/${name}`)) continue;
      if (!ready) {
        await page.evaluate(async (o) => {
          const { createPour } = await import('/src/studio/studio.js');
          window.shoot = await createPour(o);
        }, { hdr: `/${CACHE}/studio_small_09.hdr`, width: 1480, screen: 760, samples: flag('samples', 16), count: sim.count });
        ready = true;
      }
      const [large, small] = await page.evaluate(async (frame) => {
        const el = await window.shoot(frame);
        const half = document.createElement('canvas');
        half.width = el.width / 2;
        half.height = el.height / 2;
        const c = half.getContext('2d');
        c.imageSmoothingQuality = 'high';
        c.drawImage(el, 0, 0, half.width, half.height);
        return [el.toDataURL('image/webp', 0.82), half.toDataURL('image/webp', 0.82)];
      }, frames[i]);
      await save(`${dir}/small/${name}`, small);
      await save(`${dir}/${name}`, large);
      console.log(`pour ${i + 1}/${frames.length}`);
    }
  }

  const stills = only.length ? STILLS.filter((s) => only.includes(s)) : STILLS;
  for (const id of stills) {
    const data = await page.evaluate(async (o) => {
      const { shootStill } = await import('/src/studio/scenes.js');
      return shootStill(o);
    }, { id, sim: { count: sim.count, pour: [sim.pour[0], sim.pour.at(-1)] }, cache: `/${CACHE}`, samples: flag('samples', 96), scale: flag('scale', 1) });
    await save(`public/images/${id}.webp`, data);
    console.log(`public/images/${id}.webp`);
  }
} finally {
  await browser.close();
  await server.close();
}
process.exit(0);
