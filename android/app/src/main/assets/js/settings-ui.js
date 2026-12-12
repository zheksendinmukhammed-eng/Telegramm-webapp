(function () {
  'use strict';

  function label(v) { return typeof v === 'boolean' ? (v ? 'ВКЛ' : 'ВЫКЛ') : v; }

  function refresh() {
    document.getElementById('setSfx').textContent = label(Settings.get('sfx'));
    document.getElementById('setMusic').textContent = label(Settings.get('music'));
    document.getElementById('setGfx').textContent = Settings.get('gfx') === 'high' ? 'Высокая' : 'Эконом';
    document.getElementById('setFps').textContent = Settings.get('fps');
    document.getElementById('setFpsShow').textContent = label(Settings.get('showFps'));
    document.getElementById('setVib').textContent = label(Settings.get('vib'));
    var fc = document.getElementById('fpsCounter');
    fc.classList.toggle('hidden', !Settings.get('showFps'));
  }

  window.SettingsUI = { refresh: refresh };

  document.getElementById('setSfx').addEventListener('click', function () {
    Settings.toggle('sfx');
    Sfx.play('click');
    refresh();
  });
  document.getElementById('setMusic').addEventListener('click', function () {
    var on = Settings.toggle('music');
    Sfx.setMusic(on);
    refresh();
  });
  document.getElementById('setGfx').addEventListener('click', function () {
    Settings.cycle('gfx', ['high', 'low']);
    Sfx.play('click');
    refresh();
  });
  document.getElementById('setFps').addEventListener('click', function () {
    Settings.cycle('fps', [60, 30]);
    Sfx.play('click');
    refresh();
  });
  document.getElementById('setFpsShow').addEventListener('click', function () {
    Settings.toggle('showFps');
    Sfx.play('click');
    refresh();
  });
  document.getElementById('setVib').addEventListener('click', function () {
    Settings.toggle('vib');
    if (Settings.get('vib') && navigator.vibrate) navigator.vibrate(40);
    Sfx.play('click');
    refresh();
  });
  document.getElementById('settingsClose').addEventListener('click', function () {
    Sfx.play('click');
    UI.modal('settings', false);
  });
})();
