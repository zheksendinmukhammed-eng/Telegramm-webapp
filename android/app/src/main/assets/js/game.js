(function () {
  'use strict';

  var MatterEngine = Matter.Engine;
  var MatterWorld = Matter.World;
  var MatterBodies = Matter.Bodies;
  var MatterEvents = Matter.Events;
  var MatterComposite = Matter.Composite;

  var W = 400, H = 620;
  var WALL = 12;
  var DANGER_Y = 96;
  var DROP_COOLDOWN = 550;

  var TIERS = [
    { name: 'Мокрая крыса',      r: 13, color: '#9aa7b0' },
    { name: 'Хомяк-фрилансер',   r: 18, color: '#e6bd7d' },
    { name: 'Пухляш',            r: 24, color: '#f6dfe4' },
    { name: 'КАПИБАРА',          r: 31, color: '#a4703f' },
    { name: 'ЖИРНАЯ КАПИБАРА',   r: 39, color: '#b06a3c' },
    { name: 'ГИППОКАПИБАРА',     r: 48, color: '#9e86b8' },
    { name: 'СЛОНОКАПИБАРА',     r: 58, color: '#b8bcc0' },
    { name: 'МАМОНТИБАРА',       r: 68, color: '#8d6448' },
    { name: 'КИТИБАРА',          r: 80, color: '#5c9fd4' }
  ];

  var TIER_WORDS = { 4: 'great', 5: 'super', 6: 'amazing', 7: 'incredible', 8: 'unbelievable', 9: 'legendary' };
  var COMBO_WORDS = ['nice', 'great', 'super', 'wow', 'amazing', 'fantastic', 'incredible', 'unbelievable', 'legendary'];
  var WORD_TEXT = {
    nice: 'NICE!', great: 'GREAT!', super: 'SUPER!', wow: 'WOW!',
    amazing: 'AMAZING!', fantastic: 'FANTASTIC!',
    incredible: 'INCREDIBLE!', unbelievable: 'UNBELIEVABLE!', legendary: 'LEGENDARY!'
  };

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');

  var engine, world, score, best, over, dropX, nextTier;
  var overTimer = 0, lastDrop = 0, lastTs = 0, lastRender = 0, recordShown = false;
  var running = false, started = false;
  var particles = [], rings = [], floaters = [], poofs = [], shake = 0;
  var comboCount = 0, comboTime = 0;
  var frames = 0, fpsTime = 0;
  var maxTier = parseInt(localStorage.getItem('capybara_maxtier') || '0', 10);

  var el = {
    score: document.getElementById('score'),
    best: document.getElementById('best'),
    next: document.getElementById('nextImg'),
    next2: document.getElementById('nextImg2'),
    flash: document.getElementById('flash'),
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
    submitScore: document.getElementById('submitScore'),
    mute: document.getElementById('muteBtn'),
    back: document.getElementById('backBtn'),
    toMenu: document.getElementById('toMenuBtn'),
    stage: document.getElementById('stage'),
    fps: document.getElementById('fpsCounter')
  };

  best = parseInt(localStorage.getItem('capybara_best') || '0', 10);
  el.best.textContent = best;
  el.nameInput.value = localStorage.getItem('capybara_name') || '';
  updateMuteIcon();

  function randomTier() {
    var roll = Math.random();
    if (roll < 0.45) return 0;
    if (roll < 0.8) return 1;
    if (roll < 0.96) return 2;
    return 3;
  }

  // Очередь из двух зверей: сейчас + следующий
  var queue = [];
  function fillQueue() {
    while (queue.length < 2) queue.push(randomTier());
  }

  function spawnAim() {
    fillQueue();
    nextTier = queue.shift();
    fillQueue();
    el.next.src = Sprites.dataUrl(nextTier);
    el.next2.src = Sprites.dataUrl(queue[0]);
  }

  function updateMuteIcon() {
    var on = Settings.get('sfx') || Settings.get('music');
    el.mute.textContent = on ? '🔊' : '🔇';
  }

  function init() {
    engine = MatterEngine.create();
    engine.gravity.y = 1.1;
    world = engine.world;
    score = 0; over = false; overTimer = 0; lastDrop = 0;
    dropX = W / 2;
    particles = []; rings = []; floaters = []; poofs = []; shake = 0;
    comboCount = 0; comboTime = 0; recordShown = false;
    el.score.textContent = '0';
    el.over.classList.add('hidden');
    el.restart.classList.add('hidden');
    el.submitStatus.textContent = '';

    MatterWorld.clear(world, false);
    MatterEngine.clear(engine);

    var opts = { isStatic: true, render: { visible: false }, friction: 0.4 };
    MatterWorld.add(world, [
      MatterBodies.rectangle(W / 2, H - WALL / 2, W, WALL, opts),
      MatterBodies.rectangle(WALL / 2, H / 2, WALL, H, opts),
      MatterBodies.rectangle(W - WALL / 2, H / 2, WALL, H, opts)
    ]);

    MatterEvents.off(engine, 'collisionStart');
    MatterEvents.on(engine, 'collisionStart', onCollide);
    spawnAim();
    lastTs = 0;
    if (!running) {
      running = true;
      requestAnimationFrame(loop);
    }
  }

  function drop() {
    if (over || Date.now() - lastDrop < DROP_COOLDOWN) return;
    var t = TIERS[nextTier];
    var x = Math.max(WALL + t.r, Math.min(W - WALL - t.r, dropX));
    var body = MatterBodies.circle(x, DANGER_Y + t.r - 10, t.r, {
      restitution: 0.25,
      friction: 0.35,
      frictionStatic: 0.6,
      density: 0.0012
    });
    body.tier = nextTier;
    body.createdAt = Date.now();
    body.bornAt = 0;
    MatterWorld.add(world, body);
    Sfx.land(nextTier);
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
      MatterWorld.remove(world, a);
      MatterWorld.remove(world, b);
      var now = Date.now();
      comboCount = now - comboTime < 1800 ? comboCount + 1 : 1;
      comboTime = now;

      var base = t + 1;
      var mult = Math.min(comboCount, 5);
      addScore(base * mult);
      burst(mx, my, t + 1, t + 1, mult);
      Sfx.merge(t);
      if (Settings.get('vib') && navigator.vibrate) navigator.vibrate(15 + t * 8);

      var newTier = t + 1;
      if (newTier < TIERS.length) {
        var nt = TIERS[newTier];
        var nb = MatterBodies.circle(mx, my, nt.r, {
          restitution: 0.25, friction: 0.35, frictionStatic: 0.6, density: 0.0012
        });
        nb.tier = newTier;
        nb.createdAt = Date.now();
        nb.bornAt = performance.now();
        MatterWorld.add(world, nb);
        if (newTier > maxTier) {
          maxTier = newTier;
          localStorage.setItem('capybara_maxtier', maxTier);
        }
      } else {
        addScore(50);
        toast('🐋🐋 ДВЕ КИТИБАРЫ! ЛЕГЕНДА! +50 🐋🐋');
      }

      var word = null;
      if (TIER_WORDS[newTier]) word = TIER_WORDS[newTier];
      if (comboCount >= 2) word = COMBO_WORDS[Math.min(comboCount - 1, COMBO_WORDS.length - 1)];
      if (word) {
        bigWord(word);
        Voice.say(word);
      }
      if (newTier >= 6 && Settings.get('gfx') === 'high') {
        shake = Math.min(shake + 8, 14);
        flash();
      }
    });
  }

  function burst(x, y, n, tier, mult) {
    var color = TIERS[Math.min(tier, TIERS.length - 1)].color;
    floaters.push({
      x: x, y: y - 10,
      text: mult > 1 ? '+' + (n * mult) + ' x' + mult : '+' + n,
      life: 1, tier: tier
    });
    if (Settings.get('gfx') !== 'high') return;
    var count = 10 + tier * 2;
    for (var i = 0; i < count; i++) {
      var ang = Math.random() * Math.PI * 2;
      var sp = 2 + Math.random() * (3 + tier * 0.5);
      particles.push({
        x: x, y: y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 2,
        r: 2 + Math.random() * 4,
        life: 1,
        star: Math.random() < 0.35,
        color: Math.random() < 0.75 ? color : '#ffffff'
      });
    }
    // облачко-паф
    for (i = 0; i < 6; i++) {
      poofs.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 18,
        r: 6 + Math.random() * 8,
        life: 1
      });
    }
    rings.push({ x: x, y: y, r: TIERS[Math.min(tier, TIERS.length - 1)].r * 0.6, life: 1, tier: tier });
    if (tier >= 5) rings.push({ x: x, y: y, r: TIERS[Math.min(tier, TIERS.length - 1)].r * 0.3, life: 1.3, tier: tier });
  }

  function flash() {
    el.flash.style.transition = 'none';
    el.flash.style.opacity = '0.3';
    requestAnimationFrame(function () {
      el.flash.style.transition = 'opacity .5s';
      el.flash.style.opacity = '0';
    });
  }

  function bigWord(key) {
    var d = document.createElement('div');
    d.className = 'bigword';
    d.textContent = WORD_TEXT[key] || key;
    el.stage.appendChild(d);
    setTimeout(function () { d.remove(); }, 1100);
  }

  function addScore(n) {
    score += n;
    el.score.textContent = score;
    if (score > best) {
      best = score;
      localStorage.setItem('capybara_best', best);
      el.best.textContent = best;
      if (!recordShown && score > 0) {
        recordShown = true;
        Sfx.play('record', { vol: 0.7 });
        bigWord('NEW RECORD! 🏆');
      }
    }
  }

  function gameOver() {
    if (over) return;
    over = true;
    var top = 0;
    MatterComposite.allBodies(world).forEach(function (b) { if (b.tier !== undefined) top = Math.max(top, b.tier); });
    el.finalScore.textContent = score;
    el.topAnimal.textContent = TIERS[top].name;
    el.overTitle.textContent = score >= best && score > 0 ? 'НОВЫЙ РЕКОРД! 🎉' : 'Капибары переполнили коробку! 😱';
    el.over.classList.remove('hidden');
    Sfx.play('punch', { vol: 0.8 });
    Sfx.play('error', { vol: 0.6, rate: 0.8 });
    Voice.say('gameover', true);
  }

  function loop(ts) {
    requestAnimationFrame(loop);
    if (!lastTs) lastTs = ts;
    var dt = Math.min(ts - lastTs, 50);
    lastTs = ts;

    if (UI.screen() !== 'game' || !started) return;

    if (Settings.get('showFps')) {
      frames++;
      if (ts - fpsTime > 1000) {
        el.fps.textContent = Math.round(frames * 1000 / (ts - fpsTime));
        frames = 0;
        fpsTime = ts;
      }
    }

    if (Settings.get('fps') === 30 && ts - lastRender < 30) return;
    lastRender = ts;

    if (!over) {
      MatterEngine.update(engine, dt);
      checkOver(ts);
    }
    stepEffects(dt / 16.7);
    draw(ts);
  }

  function stepEffects(k) {
    var i;
    for (i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.x += p.vx * k;
      p.y += p.vy * k;
      p.vy += 0.25 * k;
      p.life -= 0.03 * k;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (i = rings.length - 1; i >= 0; i--) {
      var rg = rings[i];
      rg.r += (2 + rg.tier * 0.8) * k;
      rg.life -= 0.05 * k;
      if (rg.life <= 0) rings.splice(i, 1);
    }
    for (i = floaters.length - 1; i >= 0; i--) {
      var f = floaters[i];
      f.y -= 1.2 * k;
      f.life -= 0.018 * k;
      if (f.life <= 0) floaters.splice(i, 1);
    }
    for (i = poofs.length - 1; i >= 0; i--) {
      var pf = poofs[i];
      pf.r += 0.8 * k;
      pf.life -= 0.04 * k;
      if (pf.life <= 0) poofs.splice(i, 1);
    }
    shake = Math.max(0, shake - 0.6 * k);
  }

  function checkOver(ts) {
    var danger = false;
    MatterComposite.allBodies(world).forEach(function (b) {
      if (b.tier === undefined || b.isStatic) return;
      if (b.position.y - TIERS[b.tier].r < DANGER_Y && ts - b.createdAt > 2000) danger = true;
    });
    overTimer = danger ? overTimer + 16 : 0;
    if (overTimer > 1300) gameOver();
  }

  // Пружинный squash при рождении: 0..420мс с затухающим колебанием
  function springScale(b) {
    var t = b.bornAt ? performance.now() - b.bornAt : 9999;
    if (t <= 0 || t > 420) return 1;
    var p = t / 420;
    return 1 + 0.32 * Math.sin(p * Math.PI * 2.6) * (1 - p);
  }

  function drawSprite(b) {
    var t = TIERS[b.tier];
    var sc = springScale(b);
    var size = t.r * 3.2;
    ctx.save();
    ctx.translate(b.position.x, b.position.y);
    ctx.rotate(b.angle);
    ctx.scale(sc, 2 - sc);
    ctx.drawImage(Sprites.get(b.tier), -size / 2, -size / 2, size, size);
    ctx.restore();
  }

  function draw(ts) {
    ctx.save();
    if (shake > 0) {
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    }
    ctx.clearRect(-20, -20, W + 40, H + 40);

    var warn = overTimer > 0 && Math.floor(ts / 150) % 2 === 0;
    ctx.strokeStyle = warn ? 'rgba(229,57,53,0.9)' : 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(0, DANGER_Y);
    ctx.lineTo(W, DANGER_Y);
    ctx.stroke();
    ctx.setLineDash([]);

    MatterComposite.allBodies(world).forEach(function (b) {
      if (b.tier === undefined || b.merged) return;
      drawSprite(b);
    });

    poofs.forEach(function (pf) {
      ctx.globalAlpha = pf.life * 0.55;
      ctx.beginPath();
      ctx.arc(pf.x, pf.y, pf.r, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    rings.forEach(function (rg) {
      ctx.globalAlpha = rg.life * 0.8;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.lineWidth = 3 + rg.tier * 0.5;
      ctx.strokeStyle = TIERS[Math.min(rg.tier, TIERS.length - 1)].color;
      ctx.stroke();
      ctx.globalAlpha = 1;
    });

    particles.forEach(function (p) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      if (p.star) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.life * 3);
        var s = p.r * 2.2 * p.life;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.quadraticCurveTo(0, 0, s, 0);
        ctx.quadraticCurveTo(0, 0, 0, s);
        ctx.quadraticCurveTo(0, 0, -s, 0);
        ctx.quadraticCurveTo(0, 0, 0, -s);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });

    floaters.forEach(function (f) {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life * 1.6));
      ctx.font = 'bold ' + (16 + f.tier * 1.5) + 'px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = '#fff';
      ctx.fillText(f.text, f.x, f.y);
      ctx.globalAlpha = 1;
    });

    if (!over) {
      var at = TIERS[nextTier];
      var ax = Math.max(WALL + at.r, Math.min(W - WALL - at.r, dropX));
      ctx.globalAlpha = 0.55;
      var size = at.r * 3.2;
      ctx.drawImage(Sprites.get(nextTier), ax - size / 2, DANGER_Y + at.r - 10 - size / 2, size, size);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function toast(msg) {
    var d = document.createElement('div');
    d.className = 'toast';
    d.textContent = msg;
    document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 2500);
  }

  // Управление
  function pointerX(e) {
    var rect = canvas.getBoundingClientRect();
    return (e.clientX - rect.left) * (W / rect.width);
  }
  canvas.addEventListener('pointermove', function (e) { dropX = pointerX(e); });
  canvas.addEventListener('pointerdown', function (e) { dropX = pointerX(e); });
  canvas.addEventListener('pointerup', function (e) { dropX = pointerX(e); drop(); });
  document.addEventListener('keydown', function (e) {
    if (over || UI.screen() !== 'game') return;
    if (e.code === 'ArrowLeft') dropX = Math.max(20, dropX - 18);
    if (e.code === 'ArrowRight') dropX = Math.min(W - 20, dropX + 18);
    if (e.code === 'Space' || e.code === 'ArrowDown') { e.preventDefault(); drop(); }
  });

  // Шаринг
  function share() {
    var top = 0;
    MatterComposite.allBodies(world).forEach(function (b) { if (b.tier !== undefined) top = Math.max(top, b.tier); });
    var url = location.href.split('#')[0];
    var text = '🦫 Я вырастил ' + TIERS[top].name + ' и набрал ' + score +
      ' очков в «Сливай капибар»! Побей меня 👉 ' + url;
    if (navigator.share) {
      navigator.share({ text: text }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(function () { toast('Скопировано! Кидай друзьям 😎'); });
    }
  }

  // Лидерборд
  function showLeaderboard() {
    Sfx.play('click');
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
    Sfx.play('click');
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

  el.mute.addEventListener('click', function () {
    var on = !(Settings.get('sfx') || Settings.get('music'));
    Settings.set('sfx', on);
    Settings.set('music', on);
    Sfx.setMusic(on && UI.screen() === 'game');
    updateMuteIcon();
    Sfx.play('click');
  });
  el.back.addEventListener('click', function () {
    Sfx.play('click');
    started = false;
    UI.show('menu');
  });
  el.toMenu.addEventListener('click', function () {
    Sfx.play('click');
    started = false;
    UI.show('menu');
  });
  el.share.addEventListener('click', function () { Sfx.play('click'); share(); });
  el.share2.addEventListener('click', function () { Sfx.play('click'); share(); });
  el.restart.addEventListener('click', function () { Sfx.play('click'); init(); started = true; });
  el.restart2.addEventListener('click', function () { Sfx.play('click'); init(); started = true; });
  el.lbBtn.addEventListener('click', showLeaderboard);
  el.lbClose.addEventListener('click', function () { Sfx.play('click'); el.lbModal.classList.add('hidden'); });

  window.Game = {
    start: function () {
      init();
      started = true;
    },
    showLeaderboard: showLeaderboard,
    debug: {
      drop: drop,
      state: function () {
        return {
          score: score, over: over, started: started, nextTier: nextTier,
          bodies: MatterComposite.allBodies(world).filter(function (b) { return b.tier !== undefined; }).length,
          particles: particles.length, combo: comboCount
        };
      }
    }
  };
})();
