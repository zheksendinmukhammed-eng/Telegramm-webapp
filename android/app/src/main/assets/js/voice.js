(function () {
  'use strict';

  var PHRASES = {
    nice:         { text: 'Nice!',         pitch: 0.75, rate: 1.0,  file: 'audio/voice/nice.wav' },
    great:        { text: 'Great!',        pitch: 0.8,  rate: 1.05, file: 'audio/voice/great.wav' },
    super:        { text: 'Super!',        pitch: 0.85, rate: 1.1,  file: 'audio/voice/super.wav' },
    wow:          { text: 'Wow!',          pitch: 0.9,  rate: 1.1,  file: 'audio/voice/wow.wav' },
    amazing:      { text: 'Amazing!',      pitch: 0.95, rate: 1.1,  file: 'audio/voice/amazing.wav' },
    fantastic:    { text: 'Fantastic!',    pitch: 0.95, rate: 1.1,  file: 'audio/voice/fantastic.wav' },
    incredible:   { text: 'Incredible!',   pitch: 1.0,  rate: 1.15, file: 'audio/voice/incredible.wav' },
    unbelievable: { text: 'Unbelievable!', pitch: 1.05, rate: 1.2,  file: 'audio/voice/unbelievable.wav' },
    legendary:    { text: 'Legendary!',    pitch: 1.0,  rate: 0.9,  file: 'audio/voice/legendary.wav' },
    gameover:     { text: 'Oh no...',      pitch: 0.6,  rate: 0.85, file: 'audio/voice/gameover.wav' }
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
    phrases: PHRASES,

    // Системный мужской голос с индивидуальной эмоцией на фразу,
    // иначе — вшитый espeak-звук с той же интонацией
    say: function (key, force) {
      var ph = PHRASES[key];
      if (!ph) return;
      var now = Date.now();
      if (!force && lastSaid[key] && now - lastSaid[key] < 2500) return;
      lastSaid[key] = now;

      if (voiceReady && speechSynthesis) {
        try {
          var u = new SpeechSynthesisUtterance(ph.text);
          if (voice) u.voice = voice;
          u.pitch = ph.pitch + (Math.random() * 0.08 - 0.04);
          u.rate = ph.rate + (Math.random() * 0.08 - 0.04);
          u.volume = 0.95;
          speechSynthesis.cancel();
          speechSynthesis.speak(u);
          return;
        } catch (e) {}
      }
      if (!Settings.get('sfx')) return;
      var a = new Audio(ph.file);
      a.volume = 0.9;
      a.play().catch(function () {});
    }
  };
})();
