// Renders the screenshots listed in shots.json through the game's own ?shot= scenes in headless
// Chrome, saving JPEGs at 1280x800, each lowered in quality until it fits 256 KiB.
// Usage: node tools/capture-shots.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { launchChrome, openPage, evaluate } from './cdp.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
const pageUrl = pathToFileURL(join(root, 'game', 'index.html')).href;
const MAX_BYTES = 256 * 1024;

mkdirSync(join(root, 'screenshots'), { recursive: true });
const cdp = await launchChrome();
const errors = [];
cdp.on((m) => {
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
});
try {
  for (const shot of shots) {
    await openPage(cdp, pageUrl + shot.query);
    await cdp.sleep(300);
    let quality = 90;
    let bytes;
    for (;;) {
      // Stack the two game layers (3D world, 2D HUD) exactly as the page shows them. Headless
      // screen capture drops the WebGL shadow pass, the canvases themselves keep it.
      const data = await evaluate(cdp, `(function(){ const c = document.createElement('canvas'); c.width = 1280; c.height = 800;
        const x = c.getContext('2d'); const w = document.getElementById('world');
        if (w.style.display !== 'none') x.drawImage(w, 0, 0); x.drawImage(document.getElementById('game'), 0, 0);
        return c.toDataURL('image/jpeg', ${quality / 100}); })()`);
      bytes = Buffer.from(data.split(',')[1], 'base64');
      if (bytes.length <= MAX_BYTES || quality <= 40) break;
      quality -= 5;
    }
    writeFileSync(join(root, 'screenshots', shot.name), bytes);
    console.log(`${shot.name}: ${bytes.length} bytes, quality ${quality}`);
  }
} finally {
  cdp.close();
}
if (errors.length) { console.error('console errors:\n' + errors.join('\n')); process.exitCode = 1; }
