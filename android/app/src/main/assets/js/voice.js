(function () {
  'use strict';

  var WAVES = {
    nice: 'audio/voice/nice.wav',
    great: 'audio/voice/great.wav',
    super: 'audio/voice/super.wav',
    amazing: 'audio/voice/amazing.wav',
    incredible: 'audio/voice/incredible.wav',
    unbelievable: 'audio/voice/unbelievable.wav',
    legendary: 'audio/voice/legendary.wav',
    gameover: 'audio/voice/gameover.wav'
  };

  var TEXTS = {
    nice: 'Nice!',
    great: 'Great!',
    super: 'Super!',
    amazing: 'Amazing!',
    incredible: 'Incredible!',
    unbelievable: 'Unbelievable!',
    legendary: 'Legendary!',
    gameover: 'Oh no!'
  };

  var voice = null;
  var voiceReady = false;
  var lastSaid = {};

  function pickVoice() {
    var vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    if (!vs.length) return null;
    var male = vs.filter(function (v) {
      return /male|daniel|alex|fred|george|david/i.test(v.name) && /^en/i.test(v.lang);
    });
    var en = vs.filter(function (v) { return /^en/i.test(v.lang); });
    return male[0] || en[0] || vs[0];
  }

  function initVoice() {
    if (!window.speechSynthesis) return;
    voice = pickVoice();
    voiceReady = !!voice;
    speechSynthesis.onvoiceschanged = function () {
      voice = pickVoice();
      voiceReady = !!voice;
    };
  }
  initVoice();

  window.Voice = {
    // Сначала пробуем системный мужской голос, иначе — вшитый espeak-звук
    say: function (key, force) {
      if (!TEXTS[key]) return;
      var now = Date.now();
      if (!force && lastSaid[key] && now - lastSaid[key] < 2500) return;
      lastSaid[key] = now;

      if (voiceReady && speechSynthesis) {
        try {
          var u = new SpeechSynthesisUtterance(TEXTS[key]);
          if (voice) u.voice = voice;
          u.pitch = 0.7;
          u.rate = 1.05;
          u.volume = 0.9;
          speechSynthesis.cancel();
          speechSynthesis.speak(u);
          return;
        } catch (e) {}
      }
      if (!Sfx.muted && WAVES[key]) {
        var a = new Audio(WAVES[key]);
        a.volume = 0.9;
        a.play().catch(function () {});
      }
    }
  };
})();
