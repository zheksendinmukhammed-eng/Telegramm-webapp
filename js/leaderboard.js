(function () {
  'use strict';

  var LOCAL_KEY = 'capybara_leaderboard';
  var MAX_ENTRIES = 50;
  var remoteUrl = (window.CAPY_CONFIG && window.CAPY_CONFIG.rtdbUrl || '').replace(/\/+$/, '');
  var isRemote = remoteUrl.length > 0;

  function readLocal() {
    try { return JSON.parse(localStorage.getItem(LOCAL_KEY)) || []; }
    catch (e) { return []; }
  }

  function writeLocal(list) {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(list.slice(0, MAX_ENTRIES)));
  }

  function sortList(list) {
    return list
      .filter(function (e) { return e && typeof e.score === 'number' && e.name; })
      .sort(function (a, b) { return b.score - a.score; })
      .slice(0, MAX_ENTRIES);
  }

  window.Leaderboard = {
    isRemote: isRemote,

    top: function (limit) {
      return sortList(readLocal()).slice(0, limit || 10);
    },

    // Сохраняет результат. cb(err, list) — list это обновлённый общий топ.
    submit: function (name, score, cb) {
      var entry = { name: String(name).slice(0, 16) || 'Анонимная капибара', score: score, ts: Date.now() };
      if (!isRemote) {
        var list = sortList(readLocal().concat([entry]));
        writeLocal(list);
        cb(null, list);
        return;
      }
      fetch(remoteUrl + '/scores.json', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry)
      })
        .then(function () { return Leaderboard.fetchRemote(); })
        .then(function (list) { cb(null, list); })
        .catch(function (err) {
          var list = sortList(readLocal().concat([entry]));
          writeLocal(list);
          cb(err, list);
        });
    },

    fetchRemote: function () {
      return fetch(remoteUrl + '/scores.json')
        .then(function (r) { return r.json(); })
        .then(function (data) {
          var list = data ? Object.keys(data).map(function (k) { return data[k]; }) : [];
          list = sortList(list);
          writeLocal(list);
          return list;
        });
    },

    // Топ для показа: с Firebase, а если он не настроен/недоступен — локальный.
    displayTop: function (limit, cb) {
      if (isRemote) {
        Leaderboard.fetchRemote()
          .then(function (list) { cb(null, list.slice(0, limit || 10)); })
          .catch(function (err) { cb(err, sortList(readLocal()).slice(0, limit || 10)); });
      } else {
        setTimeout(function () { cb(null, sortList(readLocal()).slice(0, limit || 10)); }, 0);
      }
    }
  };
})();
