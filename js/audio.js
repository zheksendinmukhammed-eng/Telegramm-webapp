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
  var MUSIC = 'audio/music/running-happy.ogg';
  var MUSIC_VOLUME = 0.35;

  var muted = localStorage.getItem('capybara_muted') === '1';
  var music = null;
  var unlocked = false;

  function initMusic() {
    if (music) return;
    music = new Audio(MUSIC);
    music.loop = true;
    music.volume = MUSIC_VOLUME;
  }

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    initMusic();
    if (!muted) music.play().catch(function () {});
  }

  document.addEventListener('pointerdown', unlock, { once: false });
  document.addEventListener('keydown', unlock, { once: false });

  window.Sfx = {
    get muted() { return muted; },

    toggleMute: function () {
      muted = !muted;
      localStorage.setItem('capybara_muted', muted ? '1' : '0');
      if (music) {
        if (muted) music.pause();
        else music.play().catch(function () {});
      }
      return muted;
    },

    play: function (name, opts) {
      if (muted || !SFX[name]) return;
      opts = opts || {};
      var a = new Audio(SFX[name]);
      a.volume = opts.vol === undefined ? 0.8 : opts.vol;
      if (opts.rate) a.playbackRate = opts.rate;
      a.play().catch(function () {});
    },

    // Приземление капибары об кучу — тем глуше, чем крупнее зверь
    land: function (tier) {
      this.play('drop', { vol: 0.7 });
      if (tier >= 3) this.play('thud', { vol: 0.5, rate: 1.2 - tier * 0.06 });
    },

    // Слияние — лёгкий поп + колокольчик, чем выше зверь, тем ниже тон
    merge: function (tier) {
      this.play('pluck', { vol: 0.75, rate: 1.35 - tier * 0.09 });
      if (tier >= 4) this.play('glass', { vol: 0.45 });
      if (tier >= 6) this.play('bigmerge', { vol: 0.6, rate: 1.1 });
      if (tier >= 8) this.play('punch', { vol: 0.5 });
    }
  };
})();
