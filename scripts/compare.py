#!/usr/bin/env python3
"""Compare screens with their mockups, in the web preview (same code, drawn at iPhone size).

  npm run preview                              # builds dist/ with the drawings switched on
  python3 scripts/compare.py C1 C6     # named frames
  python3 scripts/compare.py C         # every frame starting with C
The drawings are docs/drawings/<code>.webp. REF=<folder> uses another folder.
Writes compare/<code>.png (mockup left, app right) and compare/sheet-N.png (all of them, small),
and prints the difference, 0 to 255. Needs Pillow, and Playwright for Node:
  pip install pillow && npm install --no-save playwright && npx playwright install chromium
"""
import functools, http.server, json, os, subprocess, sys, tempfile, threading
from PIL import Image, ImageChops, ImageStat

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST, REF, OUT = os.environ.get('DIST', os.path.join(ROOT, 'dist')), os.environ.get('REF', os.path.join(ROOT, 'docs', 'drawings')), os.environ.get('OUT', os.path.join(ROOT, 'compare'))
SHOOT = r"""
const { chromium } = require('playwright');
const { url, want, out } = JSON.parse(process.argv[2]);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', timezoneId: 'Asia/Kolkata' });
  const first = await ctx.newPage();
  await first.goto(url + '/welcome'); await first.waitForFunction(() => globalThis.FEMI9_FRAMES);
  const frames = await first.evaluate(() => Object.fromEntries(Object.entries(FEMI9_FRAMES).map(([c, f]) => [c, { title: f.title, ref: f.ref, path: f.path }])));
  const jobs = Object.keys(frames).filter((c) => !want.length || want.includes(c) || want.includes(c[0]));
  const next = async () => {
    const p = await ctx.newPage(); let errors = [];
    p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    for (let c; (c = jobs.shift());) {
      errors = []; const f = frames[c];
      await p.goto(`${url}${f.path}${f.path.includes('?') ? '&' : '?'}frame=${c}&chrome=1`);
      await p.waitForFunction(() => document.body.innerText.includes('9:41'), null, { timeout: 8000 }).catch(() => errors.push('nothing drawn'));
      await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(450);
      await p.screenshot({ path: `${out}/${c}.png` });
      console.log(JSON.stringify({ code: c, ...f, at: new URL(p.url()).pathname, errors }));
    }
  };
  await Promise.all([next(), next(), next(), next()]); await b.close();
})();
"""

class Spa(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        if not os.path.isfile(self.translate_path(self.path)): self.path = '/index.html'
        return super().send_head()
    def log_message(self, *a): pass

def main():
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Spa, directory=DIST))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    os.makedirs(OUT, exist_ok=True); tmp = tempfile.mkdtemp()
    js = os.path.join(tmp, 'shoot.cjs'); open(js, 'w').write(SHOOT)
    r = subprocess.run(['node', js, json.dumps(dict(url=f'http://127.0.0.1:{server.server_port}', want=sys.argv[1:], out=tmp))], capture_output=True, text=True,
                       env={**os.environ, 'NODE_PATH': os.pathsep.join(filter(None, [os.path.join(ROOT, 'node_modules'), os.environ.get('NODE_PATH')]))})
    if r.returncode: print(r.stderr)
    pairs, rows = [], []
    for i in map(json.loads, r.stdout.splitlines()):
        drawing = os.path.join(REF, i['code'] + '.webp')
        a = Image.open(drawing if os.path.exists(drawing) else os.path.join(REF, i['ref'] + '.png')).convert('RGBA').resize((390, 844))
        a = Image.alpha_composite(Image.new('RGBA', a.size, 'white'), a).convert('RGB')
        b = Image.open(os.path.join(tmp, i['code'] + '.png')).convert('RGB')
        both = Image.new('RGB', (790, 844), 'white'); both.paste(a, (0, 0)); both.paste(b, (400, 0)); both.save(os.path.join(OUT, i['code'] + '.png'))
        pairs.append((i['code'], both)); rows.append((sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) / 3, i))
    pairs.sort(key=lambda p: (p[0][0], int(p[0][1:])))
    for n in range(0, len(pairs), 8):
        sheet = Image.new('RGB', (4 * 540, 2 * 580), '#888')
        for k, (_, im) in enumerate(pairs[n:n + 8]): sheet.paste(im.resize((530, 566)), ((k % 4) * 540, (k // 4) * 580))
        sheet.save(os.path.join(OUT, f'sheet-{n // 8 + 1}.png'))
    for d, i in sorted(rows, key=lambda x: -x[0]):
        print(f"{d:5.1f}  {i['code']:4} {i['title'][:44]:44} {i['at']}", '; '.join(i['errors'])[:200])
    print(len(rows), 'compared:', ' '.join(p[0] for p in pairs))

main()
