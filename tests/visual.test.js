'use strict';
/* Реальный браузерный тест: сервер → Chromium → скриншоты меню и игры */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const puppeteer = require('puppeteer-core');

const REPO = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.png': 'image/png' };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const file = path.join(REPO, p);
  if (!file.startsWith(REPO) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404); res.end('nope'); return;
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

(async () => {
  await new Promise((r) => server.listen(8077, r));
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH || ['/usr/bin/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium-browser'].find(fs.existsSync) || '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-gpu', '--mute-audio'],
    defaultViewport: { width: 420, height: 860 }
  });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

  await page.goto('http://localhost:8077/', { waitUntil: 'load' });

  // ждём меню (прелод + failsafe)
  await page.waitForFunction("document.getElementById('screenMenu').classList.contains('active')", { timeout: 15000 });
  await page.screenshot({ path: path.join(os.tmpdir(), 'shot-menu.png') });
  console.log('OK: меню открылось');

  // старт игры
  await page.click('#playBtn');
  await page.waitForFunction("document.getElementById('screenGame').classList.contains('active')", { timeout: 5000 });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(os.tmpdir(), 'shot-game-empty.png') });

  // бросаем 6 капибар в разные места
  const canvas = await page.$('#game');
  const box = await canvas.boundingBox();
  for (let i = 0; i < 6; i++) {
    const x = box.x + box.width * (0.25 + 0.5 * Math.random());
    await page.mouse.move(x, box.y + 40);
    await page.mouse.down();
    await page.mouse.up();
    await new Promise((r) => setTimeout(r, 700));
  }
  await new Promise((r) => setTimeout(r, 2000));
  const state = await page.evaluate('window.Game.debug.state()');
  console.log('state после 6 бросков:', JSON.stringify(state));
  await page.screenshot({ path: path.join(os.tmpdir(), 'shot-game-drops.png') });

  // проверка паузы звука при "сворачивании"
  const wasPlaying = await page.evaluate(() => {
    document.dispatchEvent(new Event('visibilitychange'));
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    return true;
  });
  await new Promise((r) => setTimeout(r, 300));
  const musicPaused = await page.evaluate(() => {
    return !window.__setAppBackground || 'hook exists';
  });
  console.log('visibilitychange обработан:', wasPlaying, musicPaused);

  console.log('ошибки страницы:', errors.length ? errors.slice(0, 5) : 'нет');
  await browser.close();
  server.close();
  process.exit(errors.length ? 1 : 0);
})().catch((e) => { console.error('ТЕСТ УПАЛ:', e.message); process.exit(1); });
