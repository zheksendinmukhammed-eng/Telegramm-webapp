(function () {
  'use strict';

  var DEFAULTS = { sfx: true, music: true, gfx: 'high', fps: 60, showFps: false, vib: true };
  var KEY = 'capybara_settings';
  var data;

  try { data = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { data = {}; }
  Object.keys(DEFAULTS).forEach(function (k) {
    if (data[k] === undefined) data[k] = DEFAULTS[k];
  });

  function save() {
    localStorage.setItem(KEY, JSON.stringify(data));
  }

  window.Settings = {
    get: function (k) { return data[k]; },
    set: function (k, v) { data[k] = v; save(); },
    toggle: function (k) { data[k] = !data[k]; save(); return data[k]; },
    cycle: function (k, values) {
      var i = values.indexOf(data[k]);
      data[k] = values[(i + 1) % values.length];
      save();
      return data[k];
    }
  };
})();
