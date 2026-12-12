(function () {
  'use strict';

  var { Engine, World, Bodies, Body, Events, Composite } = Matter;

  var W = 400, H = 620;
  var WALL = 12;
  var DANGER_Y = 96;
  var DROP_COOLDOWN = 550;

  var TIERS = [
    { emoji: '🐁', name: 'Мокрая крыса',       r: 13, color: '#b0bec5' },
    { emoji: '🐹', name: 'Хомяк-фрилансер',    r: 18, color: '#e6b980' },
    { emoji: '🐰', name: 'Пухляш',             r: 24, color: '#f0c4cb' },
    { emoji: '🦫', name: 'КАПИБАРА',           r: 31, color: '#a4703f' },
    { emoji: '🐷', name: 'ЖИРНАЯ КАПИБАРА',    r: 39, color: '#e39fb0' },
    { emoji: '🦛', name: 'ГИППОКАПИБАРА',      r: 48, color: '#9e8bb0' },
    { emoji: '🐘', name: 'СЛОНОКАПИБАРА',      r: 58, color: '#b8b8b8' },
    { emoji: '🦣', name: 'МАМОНТИБАРА',        r: 68, color: '#8d6e63' },
    { emoji: '🐋', name: 'КИТИБАРА',           r: 80, color: '#5c97bf' }
  ];

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');

  var engine, world, score, best, over, dropping, dropX, nextTier, aimBody;
  var overTimer = 0, lastDrop = 0, spawnedId = 0, lastTs = 0;

  var el = {
    score: document.getElementById('score'),
    best: document.getElementById('best'),
    next: document.getElementById('nextEmoji'),
    over: document.getElementById('gameOver'),
    finalScore: document.getElementById('finalScore'),
    topAnimal: document.getElementById('topAnimal'),
    overTitle: document.getElementById('overTitle'),
    submitStatus: document.getElementById('submitStatus'),
    restart: document.getElementById('restartBtn'),
    restart2: document.getElementById('restartBtn2'),
    share: document.getElementById('shareBtn'),
    share2: document.getElementById('shareBtn2'),
    lbBtn: document.getElementById('lbBtn'),
    lbModal: document.getElementById('leaderboard'),
    lbList: document.getElementById('lbList'),
    lbSource: document.getElementById('lbSource'),
    lbClose: document.getElementById('lbClose'),
    nameInput: document.getElementById('nameInput'),
    submitScore: document.getElementById('submitScore')
  };

  best = parseInt(localStorage.getItem('capybara_best') || '0', 10);
  el.best.textContent = best;
  el.nameInput.value = localStorage.getItem('capybara_name') || '';

  function randomTier() {
    var roll = Math.random();
    if (roll < 0.45) return 0;
    if (roll < 0.8) return 1;
    if (roll < 0.96) return 2;
    return 3;
  }

  function spawnAim() {
    nextTier = randomTier();
    el.next.textContent = TIERS[nextTier].emoji;
  }

  function init() {
    engine = Engine.create();
    engine.gravity.y = 1.1;
    world = engine.world;
    score = 0; over = false; dropping = false; overTimer = 0; lastDrop = 0;
    dropX = W / 2;
    el.score.textContent = '0';
    el.over.classList.add('hidden');
    el.restart.classList.add('hidden');
    el.submitStatus.textContent = '';

    World.clear(world, false);
    Engine.clear(engine);

    var opts = { isStatic: true, render: { visible: false }, friction: 0.4 };
    World.add(world, [
      Bodies.rectangle(W / 2, H - WALL / 2, W, WALL, opts),
      Bodies.rectangle(WALL / 2, H / 2, WALL, H, opts),
      Bodies.rectangle(W - WALL / 2, H / 2, WALL, H, opts)
    ]);

    aimBody = null;
    spawnAim();
    Events.off(engine, 'collisionStart');
    Events.on(engine, 'collisionStart', onCollide);
    lastTs = 0;
    requestAnimationFrame(loop);
  }

  function drop() {
    if (over || dropping || Date.now() - lastDrop < DROP_COOLDOWN) return;
    var t = TIERS[nextTier];
    var x = Math.max(WALL + t.r, Math.min(W - WALL - t.r, dropX));
    var body = Bodies.circle(x, DANGER_Y + t.r - 10, t.r, {
      restitution: 0.25,
      friction: 0.35,
      frictionStatic: 0.6,
      density: 0.0012
    });
    body.tier = nextTier;
    body.createdAt = Date.now();
    body.plugin = { id: ++spawnedId };
    World.add(world, body);
    lastDrop = Date.now();
    spawnAim();
  }

  function onCollide(ev) {
    ev.pairs.forEach(function (pair) {
      var a = pair.bodyA, b = pair.bodyB;
      if (a.tier === undefined || b.tier === undefined || a.tier !== b.tier) return;
      if (a.merged || b.merged) return;
      a.merged = b.merged = true;
      var t = a.tier;
      var mx = (a.position.x + b.position.x) / 2;
      var my = (a.position.y + b.position.y) / 2;
      World.remove(world, a);
      World.remove(world, b);
      addScore(t + 1);
      pop(t);
      if (t + 1 < TIERS.length) {
        var nt = TIERS[t + 1];
        var nb = Bodies.circle(mx, my, nt.r, {
          restitution: 0.25, friction: 0.35, frictionStatic: 0.6, density: 0.0012
        });
        nb.tier = t + 1;
        nb.createdAt = Date.now();
        World.add(world, nb);
      } else {
        // Две КИТИБАРЫ = легенда
        addScore(50);
        toast('🐋🐋 ДВЕ КИТИБАРЫ! ЛЕГЕНДА! +50 🐋🐋');
      }
    });
  }

  function addScore(n) {
    score += n;
    el.score.textContent = score;
    if (score > best) {
      best = score;
      localStorage.setItem('capybara_best', best);
      el.best.textContent = best;
    }
  }

  function pop(tier) {
    try {
      var ac = pop.ac || (pop.ac = new (window.AudioContext || window.webkitAudioContext)());
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine';
      o.frequency.value = 240 + tier * 70;
      g.gain.setValueAtTime(0.18, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.18);
      o.connect(g); g.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + 0.2);
    } catch (e) {}
  }

  function gameOver() {
    if (over) return;
    over = true;
    var top = 0;
    Composite.allBodies(world).forEach(function (b) { if (b.tier !== undefined) top = Math.max(top, b.tier); });
    el.finalScore.textContent = score;
    el.topAnimal.textContent = TIERS[top].emoji + ' ' + TIERS[top].name;
    el.overTitle.textContent = score >= best && score > 0 ? 'НОВЫЙ РЕКОРД! 🎉' : 'Капибары переполнили коробку! 😱';
    el.over.classList.remove('hidden');
  }

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    var dt = Math.min(ts - lastTs, 50);
    lastTs = ts;
    if (!over) {
      Engine.update(engine, dt);
      checkOver(ts);
    }
    draw(ts);
    if (!over || !el.over.classList.contains('hidden')) requestAnimationFrame(loop);
  }

  function checkOver(ts) {
    var danger = false;
    Composite.allBodies(world).forEach(function (b) {
      if (b.tier === undefined || b.isStatic) return;
      if (b.position.y - TIERS[b.tier].r < DANGER_Y && ts - b.createdAt > 2000) danger = true;
    });
    overTimer = danger ? overTimer + 16 : 0;
    if (overTimer > 1300) gameOver();
  }

  function draw(ts) {
    ctx.clearRect(0, 0, W, H);

    var warn = overTimer > 0 && Math.floor(ts / 150) % 2 === 0;
    ctx.strokeStyle = warn ? 'rgba(229,57,53,0.9)' : 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(0, DANGER_Y);
    ctx.lineTo(W, DANGER_Y);
    ctx.stroke();
    ctx.setLineDash([]);

    Composite.allBodies(world).forEach(function (b) {
      if (b.tier === undefined || b.merged) return;
      var t = TIERS[b.tier];
      ctx.beginPath();
      ctx.arc(b.position.x, b.position.y, t.r, 0, Math.PI * 2);
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.stroke();
      ctx.font = Math.round(t.r * 1.35) + 'px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t.emoji, b.position.x, b.position.y + t.r * 0.06);
    });

    if (!over) {
      var at = TIERS[nextTier];
      var ax = Math.max(WALL + at.r, Math.min(W - WALL - at.r, dropX));
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(ax, DANGER_Y + at.r - 10, at.r, 0, Math.PI * 2);
      ctx.fillStyle = at.color;
      ctx.fill();
      ctx.font = Math.round(at.r * 1.35) + 'px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(at.emoji, ax, DANGER_Y + at.r - 4);
      ctx.globalAlpha = 1;
    }
  }

  function toast(msg) {
    var d = document.createElement('div');
    d.className = 'toast';
    d.textContent = msg;
    document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 2500);
  }

  // Управление: движение — прицел, отпускание — бросок
  function pointerX(e) {
    var rect = canvas.getBoundingClientRect();
    return (e.clientX - rect.left) * (W / rect.width);
  }
  canvas.addEventListener('pointermove', function (e) { dropX = pointerX(e); });
  canvas.addEventListener('pointerdown', function (e) { dropX = pointerX(e); });
  canvas.addEventListener('pointerup', function (e) { dropX = pointerX(e); drop(); });
  document.addEventListener('keydown', function (e) {
    if (over) return;
    if (e.code === 'ArrowLeft') dropX = Math.max(20, dropX - 18);
    if (e.code === 'ArrowRight') dropX = Math.min(W - 20, dropX + 18);
    if (e.code === 'Space' || e.code === 'ArrowDown') { e.preventDefault(); drop(); }
  });

  // Шаринг
  function share() {
    var top = 0;
    Composite.allBodies(world).forEach(function (b) { if (b.tier !== undefined) top = Math.max(top, b.tier); });
    var url = location.href.split('#')[0];
    var text = '🦫 Я вырастил ' + TIERS[top].emoji + ' ' + TIERS[top].name + ' и набрал ' + score +
      ' очков в «Сливай капибар»! Побей меня 👉 ' + url;
    if (navigator.share) {
      navigator.share({ text: text }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(function () { toast('Скопировано! Кидай друзьям 😎'); });
    }
  }

  // Лидерборд
  function showLeaderboard() {
    el.lbModal.classList.remove('hidden');
    el.lbList.innerHTML = '<li class="empty">Загрузка…</li>';
    el.lbSource.textContent = Leaderboard.isRemote ? '' : 'Локальный рекорд этого устройства. Глобальный лидерборд включается в js/config.js';
    Leaderboard.displayTop(10, function (err, list) {
      if (err) toast('Сервер лидерборда недоступен, показываю локальный');
      renderLb(list);
    });
  }

  function renderLb(list) {
    el.lbList.innerHTML = '';
    if (!list.length) {
      el.lbList.innerHTML = '<li class="empty">Пока пусто. Стань первой капибарой! 🦫</li>';
      return;
    }
    list.forEach(function (e, i) {
      var li = document.createElement('li');
      li.className = i < 3 ? 'top' + (i + 1) : '';
      li.textContent = (i + 1) + '. ' + e.name + ' — ' + e.score;
      el.lbList.appendChild(li);
    });
  }

  el.submitScore.addEventListener('click', function () {
    var name = el.nameInput.value.trim();
    localStorage.setItem('capybara_name', name);
    el.submitScore.disabled = true;
    el.submitStatus.textContent = 'Отправляю…';
    Leaderboard.submit(name, score, function (err, list) {
      el.submitScore.disabled = false;
      if (err) {
        el.submitStatus.textContent = 'Не получилось, результат сохранён локально';
        return;
      }
      var place = list.findIndex(function (e) { return e.name === (name || 'Анонимная капибара') && e.score === score; }) + 1;
      el.submitStatus.textContent = place ? 'Ты #' + place + ' в топе! 🏆' : 'Сохранено!';
    });
  });

  el.share.addEventListener('click', share);
  el.share2.addEventListener('click', share);
  el.restart.addEventListener('click', init);
  el.restart2.addEventListener('click', init);
  el.lbBtn.addEventListener('click', showLeaderboard);
  el.lbClose.addEventListener('click', function () { el.lbModal.classList.add('hidden'); });

  init();
})();
