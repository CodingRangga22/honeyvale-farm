// Builds a judge-style contact sheet from screenshots/: the cover fitted in 768x480 on top and
// the others in smaller cells beneath, never enlarged. Saves it full size and 300px wide so the
// screenshots can be checked at the size the judge sees them.
// Usage: node tools/contact-sheet.mjs
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchChrome, evaluate } from './cdp.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const outDir = join(root, 'out-preview');
mkdirSync(outDir, { recursive: true });
const names = readdirSync(join(root, 'screenshots')).filter((n) => /\.(jpe?g|png)$/i.test(n)).sort();
const uris = names.map((n) => 'data:image/jpeg;base64,' + readFileSync(join(root, 'screenshots', n)).toString('base64'));

const html = `<!DOCTYPE html><html><body style="margin:0;background:#fff">
<canvas id="c" width="768" height="${480 + 8 + 160}"></canvas><canvas id="s" width="300" height="${Math.round((480 + 8 + 160) * 300 / 768)}"></canvas>
<script>
const uris = ${JSON.stringify(uris)};
Promise.all(uris.map(u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; }))).then(imgs => {
  const c = document.getElementById('c'), x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  const k = Math.min(768 / imgs[0].width, 480 / imgs[0].height, 1);
  x.drawImage(imgs[0], 0, 0, imgs[0].width * k, imgs[0].height * k);
  const rest = imgs.slice(1), cw = 768 / Math.max(1, rest.length);
  rest.forEach((im, i) => { const kk = Math.min((cw - 8) / im.width, 160 / im.height, 1); x.drawImage(im, i * cw + 4, 488, im.width * kk, im.height * kk); });
  const s = document.getElementById('s'); s.getContext('2d').drawImage(c, 0, 0, s.width, s.height);
  window.sheet = c.toDataURL('image/png'); window.small = s.toDataURL('image/png');
});
</script></body></html>`;
const file = join(outDir, 'sheet.html');
writeFileSync(file, html);
const cdp = await launchChrome(9334);
try {
  await cdp.send('Page.navigate', { url: 'file:///' + file.replace(/\\/g, '/') });
  let sheet = null;
  for (let i = 0; i < 50 && !sheet; i++) { await cdp.sleep(100); sheet = await evaluate(cdp, 'window.sheet || null'); }
  const small = await evaluate(cdp, 'window.small');
  writeFileSync(join(outDir, 'sheet-768.png'), Buffer.from(sheet.split(',')[1], 'base64'));
  writeFileSync(join(outDir, 'sheet-300.png'), Buffer.from(small.split(',')[1], 'base64'));
  console.log('wrote out-preview/sheet-768.png and sheet-300.png');
} finally {
  cdp.close();
}
