'use strict';
/* Headless smoke-тест игры «Сливай капибар»: загрузка → меню → игра → слияния → звук → настройки → лидерборд */

const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const REPO = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');

const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', (e) => errors.push('jsdomError: ' + e.message));
vc.on('error', (...a) => errors.push('console.error: ' + a.join(' ')));

const dom = new JSDOM(html, {
  url: 'http://localhost/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  virtualConsole: vc
});
const win = dom.window;
const doc = win.document;

// --- Заглушки окружения ---
const playedAudio = [];
const audioLog = [];
win.Audio = class {
  constructor(src) {
    this.src = src || '';
    this.volume = 1;
    this.playbackRate = 1;
    this.loop = false;
    this.preload = 'auto';
    this._listeners = {};
    audioLog.push(src);
  }
  addEventListener(ev, fn) { (this._listeners[ev] = this._listeners[ev] || []).push(fn); }
  load() {
    (this._listeners.canplaythrough || []).forEach((fn) => fn());
  }
  play() {
    playedAudio.push(this.src);
    return Promise.resolve();
  }
  pause() {}
};

function makeCtx() {
  const gradient = { addColorStop() {} };
  const store = {};
  return new Proxy(store, {
    get(t, prop) {
      if (prop === 'createLinearGradient' || prop === 'createRadialGradient') return () => gradient;
      if (prop === 'measureText') return () => ({ width: 10 });
      if (prop === 'canvas') return null;
      if (prop in t) return t[prop];
      return () => {};
    },
    set(t, prop, v) { t[prop] = v; return true; }
  });
}
win.HTMLCanvasElement.prototype.getContext = function () { return makeCtx(); };
win.HTMLCanvasElement.prototype.toDataURL = function () { return 'data:image/png;base64,TEST'; };

win.speechSynthesis = {
  getVoices: () => [{ name: 'Test Male', lang: 'en-US' }],
  speak: (u) => { win.__spoken = win.__spoken || []; win.__spoken.push(u.text); },
  cancel() {},
};
win.SpeechSynthesisUtterance = class {
  constructor(text) { this.text = text; }
};

// --- Загрузка скриптов в порядке index.html ---
const scripts = [
  'js/matter.min.js', 'js/sprites.js', 'js/audio.js', 'js/voice.js',
  'js/config.js', 'js/leaderboard.js', 'js/settings.js', 'js/settings-ui.js',
  'js/ui.js', 'js/game.js'
];
for (const s of scripts) {
  const code = fs.readFileSync(path.join(REPO, s), 'utf8');
  try {
    win.eval(code);
  } catch (e) {
    console.error('FAIL: ошибка при загрузке', s, '-', e.message);
    process.exit(1);
  }
}
console.log('OK: все 10 скриптов загрузились без ошибок');

let failed = 0;
function check(name, cond) {
  if (cond) console.log('OK:', name);
  else { console.error('FAIL:', name); failed++; }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  // 1. Экран загрузки
  check('экран загрузки активен по умолчанию', doc.getElementById('screenLoading').classList.contains('active'));
  win.__assetsReady = false;

  // ждём окончания preload (максимум 4с)
  for (let i = 0; i < 40 && win.UI.screen() !== 'menu'; i++) await sleep(100);
  check('после загрузки показано меню', win.UI.screen() === 'menu');
  check('полоса загрузки заполнилась', doc.getElementById('loadFill').style.width === '100%');
  check('спокойная музыка a-slow-day предзагружена', audioLog.some((s) => s.includes('a-slow-day')));
  check('спокойная музыка подключена в audio.js', fs.readFileSync(path.join(REPO, 'js/audio.js'), 'utf8').includes('a-slow-day'));
  check('старая весёлая музыка удалена', !fs.existsSync(path.join(REPO, 'audio/music/running-happy.ogg')) && !fs.existsSync(path.join(REPO, 'audio/music/whimsical-walk.ogg')));

  // 2. Меню → игра
  check('рекорд в меню = 0', doc.getElementById('menuBest').textContent === '0');
  doc.getElementById('playBtn').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  check('после «Играть» активен игровой экран', win.UI.screen() === 'game');
  check('игра запущена (started)', win.Game.debug.state().started === true);

  // 3. Спрайты: все 9 уровней рисуются
  let spritesOk = true;
  for (let t = 0; t < 9; t++) {
    try { if (!win.Sprites.dataUrl(t)) spritesOk = false; }
    catch (e) { spritesOk = false; errors.push('sprite ' + t + ': ' + e.message); }
  }
  check('все 9 спрайтов генерируются', spritesOk);

  // 4. Броски и слияния: бросаем парами в одну точку, пока не сольются (уровень следующего зверя случаен)
  const canvas = doc.getElementById('game');
  const dropAt = (x) => {
    canvas.dispatchEvent(new win.MouseEvent('pointerdown', { clientX: x, clientY: 100, bubbles: true }));
    canvas.dispatchEvent(new win.MouseEvent('pointerup', { clientX: x, clientY: 100, bubbles: true }));
  };
  let merged = false, attempts = 0;
  while (!merged && attempts < 12) {
    attempts++;
    const tierBefore = win.Game.debug.state().nextTier;
    const scoreBefore = win.Game.debug.state().score;
    dropAt(200);
    await sleep(700);
    if (win.Game.debug.state().nextTier === tierBefore) {
      dropAt(200);
      await sleep(2500);
      if (win.Game.debug.state().score > scoreBefore) merged = true;
    }
  }
  check('состояние слияния достигнуто за ' + attempts + ' попыток', merged);
  const st = win.Game.debug.state();
  check('очки начислены за слияние (score > 0)', st.score > 0);
  check('на поле есть звери после бросков', st.bodies >= 1);
  check('звук приземления прозвучал', playedAudio.some((s) => s.includes('drop.ogg')));
  check('звук слияния прозвучал', playedAudio.some((s) => s.includes('pluck.ogg')));
  check('рекорд обновился', parseInt(win.localStorage.getItem('capybara_best'), 10) > 0);

  // 5. Настройки
  check('настройки по умолчанию: gfx=high, fps=60', win.Settings.get('gfx') === 'high' && win.Settings.get('fps') === 60);
  win.Settings.set('gfx', 'low');
  win.Settings.set('fps', 30);
  win.Settings.toggle('showFps');
  check('настройки циклятся и сохраняются',
    JSON.parse(win.localStorage.getItem('capybara_settings')).gfx === 'low' &&
    JSON.parse(win.localStorage.getItem('capybara_settings')).fps === 30);
  win.Settings.set('gfx', 'high');
  win.Settings.set('fps', 60);
  win.Settings.set('showFps', false);

  // 6. Голос
  win.Voice.say('super', true);
  check('голосовые фразы работают (TTS или wav)', (win.__spoken || []).includes('Super!') || playedAudio.some((s) => s.includes('voice/super.wav')));

  // 7. Лидерборд
  const lbResult = await new Promise((res) => win.Leaderboard.submit('Тестер', st.score, (err, list) => res({ err, list })));
  check('результат сохраняется в лидерборд', !lbResult.err && lbResult.list.length >= 1 && lbResult.list[0].name === 'Тестер');

  // 8. Модалки
  doc.getElementById('lbBtn').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  await sleep(50);
  check('лидерборд открывается', !doc.getElementById('leaderboard').classList.contains('hidden'));
  doc.getElementById('lbClose').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  doc.getElementById('settingsBtn').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  check('настройки открываются из меню', !doc.getElementById('settings').classList.contains('hidden'));
  check('тумблер звука показывает ВКЛ', doc.getElementById('setSfx').textContent === 'ВКЛ');

  // 9. Кнопка «В меню»
  doc.getElementById('backBtn').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  check('кнопка «меню» возвращает в меню', win.UI.screen() === 'menu');

  // 10. Иконки
  check('новая иконка на месте (mipmap)', ['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi']
    .every((d) => fs.existsSync(path.join(REPO, 'android/app/src/main/res/mipmap-' + d + '/ic_launcher.png'))));
  check('favicon использует новую иконку', html.includes('icon-512.png'));

  // Итог
  const realErrors = errors.filter((e) => !e.includes('Could not load') && !e.includes('not implemented'));
  if (realErrors.length) {
    console.error('Ошибки в консоли браузера:', realErrors.slice(0, 5));
    failed += realErrors.length;
  }
  console.log(failed === 0 ? '\n=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ✅ ===' : '\n=== ПРОВАЛЕНО ПРОВЕРОК: ' + failed + ' ❌ ===');
  process.exit(failed === 0 ? 0 : 1);
})().catch((e) => { console.error('FAIL: тест упал:', e); process.exit(1); });
