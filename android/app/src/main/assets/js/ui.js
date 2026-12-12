(function () {
  'use strict';

  // Показываем ошибку на экране — иначе на устройстве она невидима
  window.addEventListener('error', function (e) {
    var t = document.getElementById('loadText');
    if (t && document.getElementById('screenLoading').classList.contains('active')) {
      t.textContent = 'Ошибка: ' + (e.message || 'неизвестно');
    }
  });

  var current = 'loading';

  var screens = {
    loading: document.getElementById('screenLoading'),
    menu: document.getElementById('screenMenu'),
    game: document.getElementById('screenGame')
  };

  window.UI = {
    show: function (name) {
      Object.keys(screens).forEach(function (k) {
        screens[k].classList.toggle('active', k === name);
      });
      current = name;
      if (name === 'menu') {
        document.getElementById('menuBest').textContent = localStorage.getItem('capybara_best') || '0';
        var max = parseInt(localStorage.getItem('capybara_maxtier') || '0', 10);
        var strip = document.getElementById('zooStrip');
        strip.innerHTML = '';
        for (var t = 0; t < Sprites.count; t++) {
          var im = document.createElement('img');
          im.src = Sprites.dataUrl(t);
          im.alt = 'зверь ' + (t + 1);
          if (t > max) im.className = 'unknown';
          else if (t === max) im.className = 'latest';
          strip.appendChild(im);
        }
      }
    },

    screen: function () { return current; },

    modal: function (id, show) {
      document.getElementById(id).classList.toggle('hidden', !show);
    }
  };

  // --- Экран загрузки ---
  var fill = document.getElementById('loadFill');
  var loadText = document.getElementById('loadText');
  var logo = document.getElementById('menuLogo');
  var loadLogo = document.getElementById('loadLogo');
  var logoUrl = Sprites.dataUrl(3);
  loadLogo.src = logoUrl;
  logo.src = logoUrl;

  var total = 1, done = 0;
  Sfx.preload(function (d, t) {
    done = d; total = t;
    fill.style.width = Math.round(done / total * 100) + '%';
    loadText.textContent = done < total ? 'Нагружаем капибар… ' + Math.round(done / total * 100) + '%' : 'Готово!';
  });

  var waitAssets = setInterval(function () {
    if (window.__assetsReady) {
      clearInterval(waitAssets);
      setTimeout(function () { UI.show('menu'); }, 250);
    }
  }, 100);

  // На всякий случай: даже если preload завис, через 6 секунд показываем меню
  setTimeout(function () {
    window.__assetsReady = true;
  }, 6000);

  // --- Меню ---
  document.getElementById('playBtn').addEventListener('click', function () {
    Sfx.play('click');
    Sfx.startMusic();
    UI.show('game');
    Game.start();
  });
  document.getElementById('menuLbBtn').addEventListener('click', function () {
    Sfx.play('click');
    Game.showLeaderboard();
  });
  document.getElementById('settingsBtn').addEventListener('click', function () {
    Sfx.play('click');
    SettingsUI.refresh();
    UI.modal('settings', true);
  });
})();
