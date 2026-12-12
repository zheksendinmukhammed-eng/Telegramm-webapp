(function () {
  'use strict';

  var SFX = {
    drop: 'audio/sfx/drop.ogg',
    pluck: 'audio/sfx/pluck.ogg',
    thud: 'audio/sfx/thud.ogg',
    bigmerge: 'audio/sfx/bigmerge.ogg',
    glass: 'audio/sfx/glass.ogg',
    click: 'audio/sfx/click.ogg',
    error: 'audio/sfx/error.ogg',
    punch: 'audio/sfx/punch.ogg',
    record: 'audio/sfx/record.ogg'
  };
  var MUSIC = 'audio/music/a-slow-day.mp3';
  var MUSIC_VOLUME = 0.2;

  var music = null;
  var started = false;

  function make(src) {
    var a = new Audio(src);
    a.preload = 'auto';
    return a;
  }

  // Предзагрузка для экрана загрузки: cb(готово, всего)
  function preload(cb) {
    var names = Object.keys(SFX);
    var total = names.length + 1;
    var done = 0;
    var finished = false;

    function tick() {
      done++;
      cb(done, total);
      if (done >= total && !finished) {
        finished = true;
        setTimeout(function () { window.__assetsReady = true; }, 150);
      }
    }

    names.forEach(function (n) {
      var a = make(SFX[n]);
      var ok = false;
      function once() { if (!ok) { ok = true; tick(); } }
      a.addEventListener('canplaythrough', once);
      a.addEventListener('error', once);
      a.load();
      setTimeout(once, 1200);
    });

    var m = make(MUSIC);
    var mok = false;
    function monce() { if (!mok) { mok = true; tick(); } }
    m.addEventListener('canplaythrough', monce);
    m.addEventListener('error', monce);
    m.load();
    setTimeout(monce, 1200);

    music = m;
    music.loop = true;
    music.volume = MUSIC_VOLUME;
  }

  document.addEventListener('pointerdown', function () {
    if (started || !music) return;
    started = true;
    if (Settings.get('music')) music.play().catch(function () {});
  }, { once: false });

  // Сворачивание/вкладка в фоне — музыка затихает
  document.addEventListener('visibilitychange', function () {
    setAppBackground(document.hidden);
  });

  function setAppBackground(bg) {
    if (!music) return;
    if (bg) {
      music.pause();
      if (window.speechSynthesis) speechSynthesis.cancel();
    } else if (Settings.get('music') && started) {
      music.play().catch(function () {});
    }
  }
  window.__setAppBackground = setAppBackground;

  window.Sfx = {
    preload: preload,

    startMusic: function () {
      if (!music) return;
      started = true;
      if (Settings.get('music')) music.play().catch(function () {});
    },

    setMusic: function (on) {
      if (!music) return;
      if (on) { started = true; music.play().catch(function () {}); }
      else music.pause();
    },

    play: function (name, opts) {
      if (!Settings.get('sfx') || !SFX[name]) return;
      opts = opts || {};
      var a = new Audio(SFX[name]);
      a.volume = opts.vol === undefined ? 0.8 : opts.vol;
      if (opts.rate) a.playbackRate = opts.rate;
      a.play().catch(function () {});
    },

    land: function (tier) {
      this.play('drop', { vol: 0.7 });
      if (tier >= 3) this.play('thud', { vol: 0.5, rate: 1.2 - tier * 0.06 });
    },

    merge: function (tier) {
      this.play('pluck', { vol: 0.75, rate: 1.35 - tier * 0.09 });
      if (tier >= 4) this.play('glass', { vol: 0.45 });
      if (tier >= 6) this.play('bigmerge', { vol: 0.6, rate: 1.1 });
      if (tier >= 8) this.play('punch', { vol: 0.5 });
    }
  };
})();
