(function () {
  'use strict';

  if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) {
      this.moveTo(x, y);
      this.lineTo(x + w, y);
      this.lineTo(x + w, y + h);
      this.lineTo(x, y + h);
      this.lineTo(x, y);
      return this;
    };
  }

  var ART = 128;
  var C = ART / 2;
  var R = 40;
  var OUTLINE = '#3a2a1c';

  function px(n) { return n; }

  function circle(g, x, y, r, fill) {
    g.beginPath();
    g.arc(px(x), px(y), px(r), 0, Math.PI * 2);
    if (fill) { g.fillStyle = fill; g.fill(); }
  }

  function stroke(g, w) {
    g.lineWidth = w === undefined ? 3 : w;
    g.strokeStyle = OUTLINE;
    g.stroke();
  }

  function ellipse(g, x, y, rx, ry, fill, rot) {
    g.beginPath();
    g.ellipse(px(x), px(y), px(rx), px(ry), rot || 0, 0, Math.PI * 2);
    if (fill) { g.fillStyle = fill; g.fill(); }
  }

  function body(g, color, rx, ry, dy) {
    rx = rx || R;
    ry = ry || R;
    var grad = g.createRadialGradient(C - 12, C - 14 + (dy || 0), 6, C, C, Math.max(rx, ry) + 8);
    grad.addColorStop(0, shade(color, 18));
    grad.addColorStop(0.65, color);
    grad.addColorStop(1, shade(color, -22));
    g.beginPath();
    g.ellipse(px(C), px(C + (dy || 0)), px(rx || R), px(ry || R), 0, 0, Math.PI * 2);
    g.fillStyle = grad;
    g.fill();
    g.lineWidth = 3.2;
    g.strokeStyle = OUTLINE;
    g.stroke();
  }

  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.min(255, Math.max(0, (n >> 16) + amt));
    var gr = Math.min(255, Math.max(0, ((n >> 8) & 255) + amt));
    var b = Math.min(255, Math.max(0, (n & 255) + amt));
    return 'rgb(' + r + ',' + gr + ',' + b + ')';
  }

  function eye(g, x, y, opt) {
    opt = opt || {};
    if (opt.zen) {
      g.beginPath();
      g.arc(px(x), px(y + 2), px(7), Math.PI * 1.15, Math.PI * 1.85);
      g.lineWidth = 3;
      g.strokeStyle = OUTLINE;
      g.stroke();
      return;
    }
    circle(g, x, y, 7.5, '#fff');
    circle(g, x + (opt.dx || 0), y + (opt.dy || 1), 4.2, '#241a10');
    circle(g, x + (opt.dx || 0) - 1.5, y + (opt.dy || 1) - 2, 1.6, '#fff');
    g.beginPath();
    g.arc(px(x), px(y), px(7.5), 0, Math.PI * 2);
    g.lineWidth = 2;
    g.strokeStyle = OUTLINE;
    g.stroke();
  }

  function blush(g, x, y) {
    g.globalAlpha = 0.5;
    ellipse(g, x, y, 6.5, 4, '#f48b8b');
    g.globalAlpha = 1;
  }

  function nose(g, x, y, w, h) {
    ellipse(g, x, y, w, h, '#c96a6a');
    g.beginPath();
    g.ellipse(px(x), px(y), px(w), px(h), 0, 0, Math.PI * 2);
    g.lineWidth = 2;
    g.strokeStyle = OUTLINE;
    g.stroke();
  }

  function mouth(g, x, y, w) {
    g.beginPath();
    g.arc(px(x), px(y - 2), px(w), Math.PI * 0.15, Math.PI * 0.85);
    g.lineWidth = 2.6;
    g.strokeStyle = OUTLINE;
    g.stroke();
  }

  function orange(g, x, y, r, rot) {
    g.save();
    g.translate(px(x), px(y));
    g.rotate(rot || -0.25);
    circle(g, 0, 0, r, '#f6a12e');
    g.beginPath();
    g.arc(px(0), px(0), px(r), 0, Math.PI * 2);
    g.lineWidth = 2.4;
    g.strokeStyle = OUTLINE;
    g.stroke();
    ellipse(g, r * 0.35, -r * 0.85, 4.5, 2.6, '#57a05a', -0.5);
    g.globalAlpha = 0.35;
    circle(g, -r * 0.3, -r * 0.3, r * 0.32, '#ffd9a0');
    g.globalAlpha = 1;
    g.restore();
  }

  function waterDrop(g, x, y, s) {
    g.save();
    g.translate(px(x), px(y));
    g.beginPath();
    g.moveTo(0, -10 * s);
    g.bezierCurveTo(7 * s, -1 * s, 6 * s, 8 * s, 0, 8 * s);
    g.bezierCurveTo(-6 * s, 8 * s, -7 * s, -1 * s, 0, -10 * s);
    g.fillStyle = '#7fc5f0';
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = '#2e6f9e';
    g.stroke();
    g.restore();
  }

  var painters = {
    rat: function (g) {
      circle(g, C - 19, C - 30, 16, '#8b98a1');
      circle(g, C + 19, C - 30, 16, '#8b98a1');
      g.lineWidth = 3; g.strokeStyle = OUTLINE;
      circle(g, C - 19, C - 30, 16); g.stroke();
      circle(g, C + 19, C - 30, 16); g.stroke();
      circle(g, C - 19, C - 30, 9, '#e8a8b0');
      circle(g, C + 19, C - 30, 9, '#e8a8b0');
      body(g, '#9aa7b0');
      ellipse(g, C, C + 16, 20, 14, '#c4ced4');
      eye(g, C - 14, C - 8);
      eye(g, C + 14, C - 8);
      nose(g, C, C + 6, 5.5, 4.5);
      mouth(g, C, C + 16, 6);
      g.lineWidth = 1.8;
      g.strokeStyle = 'rgba(58,42,28,0.75)';
      [-1, 1].forEach(function (s) {
        for (var i = -1; i <= 1; i++) {
          g.beginPath();
          g.moveTo(C + s * 14, C + 8);
          g.quadraticCurveTo(C + s * 30, C + 6 + i * 7, C + s * 44, C + 2 + i * 10);
          g.stroke();
        }
      });
      waterDrop(g, C + 26, C - 34, 1.1);
    },

    hamster: function (g) {
      circle(g, C - 17, C - 33, 11, '#d3a866');
      circle(g, C + 17, C - 33, 11, '#d3a866');
      circle(g, C - 17, C - 33, 5.5, '#e8b5b5');
      circle(g, C + 17, C - 33, 5.5, '#e8b5b5');
      body(g, '#e6bd7d');
      circle(g, C - 25, C + 12, 14, '#f2d7a8');
      circle(g, C + 25, C + 12, 14, '#f2d7a8');
      ellipse(g, C, C + 18, 17, 12, '#f2d7a8');
      eye(g, C - 13, C - 10, { dx: 1 });
      eye(g, C + 13, C - 10, { dx: 1 });
      nose(g, C, C + 4, 4.5, 3.5);
      g.fillStyle = '#fff';
      g.fillRect(px(C - 4.5), px(C + 12), 4, 7);
      g.fillRect(px(C + 0.5), px(C + 12), 4, 7);
      g.lineWidth = 2;
      g.strokeStyle = OUTLINE;
      g.strokeRect(px(C - 4.5), px(C + 12), 4, 7);
      g.strokeRect(px(C + 0.5), px(C + 12), 4, 7);
      circle(g, C - 20, C + 2, 1.4, 'rgba(58,42,28,0.5)');
      circle(g, C - 23, C + 8, 1.4, 'rgba(58,42,28,0.5)');
      circle(g, C + 20, C + 2, 1.4, 'rgba(58,42,28,0.5)');
      circle(g, C + 23, C + 8, 1.4, 'rgba(58,42,28,0.5)');
    },

    bunny: function (g) {
      ellipse(g, C - 13, C - 38, 9.5, 22, '#f0d4da', -0.16);
      ellipse(g, C + 13, C - 38, 9.5, 22, '#f0d4da', 0.16);
      ellipse(g, C - 13, C - 38, 4.5, 14.5, '#eeb1bd', -0.16);
      ellipse(g, C + 13, C - 38, 4.5, 14.5, '#eeb1bd', 0.16);
      g.lineWidth = 3; g.strokeStyle = OUTLINE;
      ellipse(g, C - 13, C - 38, 9.5, 22, null, -0.16); g.stroke();
      ellipse(g, C + 13, C - 38, 9.5, 22, null, 0.16); g.stroke();
      body(g, '#f6dfe4');
      eye(g, C - 13, C - 8);
      eye(g, C + 13, C - 8);
      nose(g, C, C + 4, 5, 4);
      mouth(g, C - 4, C + 14, 5);
      mouth(g, C + 4, C + 14, 5);
      g.fillStyle = '#fff';
      g.fillRect(px(C - 4), px(C + 10), 8, 6);
      g.lineWidth = 2;
      g.strokeRect(px(C - 4), px(C + 10), 8, 6);
      g.beginPath();
      g.moveTo(px(C), px(C + 10));
      g.lineTo(px(C), px(C + 16));
      g.stroke();
      blush(g, C - 24, C + 4);
      blush(g, C + 24, C + 4);
    },

    capybara: function (g) {
      circle(g, C - 24, C - 33, 8.5, '#8a5a30');
      circle(g, C + 24, C - 33, 8.5, '#8a5a30');
      g.lineWidth = 3; g.strokeStyle = OUTLINE;
      circle(g, C - 24, C - 33, 8.5); g.stroke();
      circle(g, C + 24, C - 33, 8.5); g.stroke();
      body(g, '#a4703f', 43, 39, 2);
      ellipse(g, C, C + 16, 27, 17, '#8a5a30');
      g.lineWidth = 3;
      g.beginPath();
      g.ellipse(px(C), px(C + 16), px(27), px(17), 0, 0, Math.PI * 2);
      g.strokeStyle = 'rgba(58,42,28,0.55)';
      g.stroke();
      ellipse(g, C - 9, C + 8, 3.4, 2.6, '#3a2a1c');
      ellipse(g, C + 9, C + 8, 3.4, 2.6, '#3a2a1c');
      mouth(g, C, C + 20, 7);
      eye(g, C - 16, C - 6, { zen: true });
      eye(g, C + 16, C - 6, { zen: true });
      blush(g, C - 30, C + 6);
      blush(g, C + 30, C + 6);
      orange(g, C + 8, C - 42, 10.5);
    },

    fatCapybara: function (g) {
      circle(g, C - 26, C - 31, 9, '#96592e');
      circle(g, C + 26, C - 31, 9, '#96592e');
      g.lineWidth = 3; g.strokeStyle = OUTLINE;
      circle(g, C - 26, C - 31, 9); g.stroke();
      circle(g, C + 26, C - 31, 9); g.stroke();
      body(g, '#b06a3c', 46, 42, 4);
      g.beginPath();
      g.arc(px(C - 14), px(C + 34), px(10), Math.PI * 1.2, Math.PI * 1.9);
      g.arc(px(C + 14), px(C + 36), px(9), Math.PI * 1.1, Math.PI * 1.8);
      g.lineWidth = 2.6;
      g.strokeStyle = 'rgba(58,42,28,0.5)';
      g.stroke();
      ellipse(g, C, C + 18, 29, 17, '#96592e');
      ellipse(g, C - 9, C + 9, 3.6, 2.8, '#3a2a1c');
      ellipse(g, C + 9, C + 9, 3.6, 2.8, '#3a2a1c');
      mouth(g, C, C + 22, 8);
      g.fillStyle = '#241a10';
      g.beginPath();
      g.roundRect(px(C - 27), px(C - 14), px(21), px(13), 5);
      g.roundRect(px(C + 6), px(C - 14), px(21), px(13), 5);
      g.fill();
      g.fillRect(px(C - 7), px(C - 10), px(14), 4);
      g.strokeStyle = OUTLINE;
      g.lineWidth = 2.4;
      g.strokeRect(px(C - 7), px(C - 10), px(14), 4);
      orange(g, C - 2, C - 46, 11);
    },

    hippo: function (g) {
      circle(g, C - 28, C - 27, 9, '#8d76a8');
      circle(g, C + 28, C - 27, 9, '#8d76a8');
      g.lineWidth = 3; g.strokeStyle = OUTLINE;
      circle(g, C - 28, C - 27, 9); g.stroke();
      circle(g, C + 28, C - 27, 9); g.stroke();
      body(g, '#9e86b8', 45, 41);
      eye(g, C - 16, C - 16, { dy: 0 });
      eye(g, C + 16, C - 16, { dy: 0 });
      ellipse(g, C, C + 18, 25, 17, '#6f5a8e');
      g.lineWidth = 3;
      g.beginPath();
      g.ellipse(px(C), px(C + 18), px(25), px(17), 0, 0, Math.PI * 2);
      g.strokeStyle = OUTLINE;
      g.stroke();
      ellipse(g, C - 10, C + 6, 3.8, 3, '#3a2a1c');
      ellipse(g, C + 10, C + 6, 3.8, 3, '#3a2a1c');
      g.fillStyle = '#fff';
      g.beginPath();
      g.roundRect(px(C - 16), px(C + 12), px(9), px(10), 2);
      g.roundRect(px(C + 7), px(C + 12), px(9), px(10), 2);
      g.fill();
      g.lineWidth = 2;
      g.strokeRect(px(C - 16), px(C + 12), px(9), px(10));
      g.strokeRect(px(C + 7), px(C + 12), px(9), px(10));
      blush(g, C - 32, C + 2);
      blush(g, C + 32, C + 2);
    },

    elephant: function (g) {
      circle(g, C - 36, C - 4, 21, '#a9adb2');
      circle(g, C + 36, C - 4, 21, '#a9adb2');
      circle(g, C - 36, C - 4, 12, '#c9cdd2');
      circle(g, C + 36, C - 4, 12, '#c9cdd2');
      g.lineWidth = 3; g.strokeStyle = OUTLINE;
      circle(g, C - 36, C - 4, 21); g.stroke();
      circle(g, C + 36, C - 4, 21); g.stroke();
      body(g, '#b8bcc0');
      ellipse(g, C, C + 22, 19, 13, '#cfd3d7');
      eye(g, C - 15, C - 10);
      eye(g, C + 15, C - 10);
      g.beginPath();
      g.moveTo(px(C - 5), px(C + 6));
      g.bezierCurveTo(px(C - 8), px(C + 22), px(C + 2), px(C + 30), px(C - 2), px(C + 44));
      g.lineWidth = 13;
      g.lineCap = 'round';
      g.strokeStyle = '#b8bcc0';
      g.stroke();
      g.lineWidth = 3;
      g.strokeStyle = OUTLINE;
      g.beginPath();
      g.moveTo(px(C - 5), px(C + 6));
      g.bezierCurveTo(px(C - 8), px(C + 22), px(C + 2), px(C + 30), px(C - 2), px(C + 44));
      g.stroke();
      ellipse(g, C - 17, C + 16, 5, 8, '#f3efe6', 0.5);
      ellipse(g, C + 17, C + 16, 5, 8, '#f3efe6', -0.5);
      blush(g, C - 27, C + 4);
      blush(g, C + 27, C + 4);
    },

    mammoth: function (g) {
      circle(g, C - 20, C - 32, 9, '#6e4c34');
      circle(g, C + 20, C - 32, 9, '#6e4c34');
      g.lineWidth = 3; g.strokeStyle = OUTLINE;
      circle(g, C - 20, C - 32, 9); g.stroke();
      circle(g, C + 20, C - 32, 9); g.stroke();
      body(g, '#8d6448', 44, 41);
      for (var i = -3; i <= 3; i++) {
        g.beginPath();
        g.arc(px(C + i * 12), px(C + 30), px(9), 0, Math.PI);
        g.fillStyle = '#6e4c34';
        g.fill();
      }
      g.beginPath();
      g.moveTo(px(C - 8), px(C + 4));
      g.bezierCurveTo(px(C - 12), px(C + 20), px(C + 0), px(C + 26), px(C - 4), px(C + 40));
      g.lineWidth = 12;
      g.lineCap = 'round';
      g.strokeStyle = '#8d6448';
      g.stroke();
      g.lineWidth = 3;
      g.strokeStyle = OUTLINE;
      g.beginPath();
      g.moveTo(px(C - 8), px(C + 4));
      g.bezierCurveTo(px(C - 12), px(C + 20), px(C + 0), px(C + 26), px(C - 4), px(C + 40));
      g.stroke();
      g.lineWidth = 8;
      g.lineCap = 'round';
      g.strokeStyle = '#f3efe6';
      g.beginPath();
      g.arc(px(C - 30), px(C + 6), px(20), Math.PI * 1.75, Math.PI * 0.55);
      g.stroke();
      g.beginPath();
      g.arc(px(C + 30), px(C + 6), px(20), Math.PI * 0.45, Math.PI * 1.25);
      g.stroke();
      eye(g, C - 14, C - 12, { zen: true });
      eye(g, C + 14, C - 12, { zen: true });
      waterDrop(g, C + 30, C - 36, 0.8);
    },

    whale: function (g) {
      circle(g, C - 24, C - 34, 8, '#a4703f');
      circle(g, C + 24, C - 34, 8, '#a4703f');
      g.lineWidth = 3; g.strokeStyle = OUTLINE;
      circle(g, C - 24, C - 34, 8); g.stroke();
      circle(g, C + 24, C - 34, 8); g.stroke();
      body(g, '#5c9fd4', 45, 40);
      g.save();
      g.beginPath();
      g.ellipse(px(C), px(C), px(45), px(40), 0, 0, Math.PI * 2);
      g.clip();
      g.fillStyle = '#bfe0f2';
      g.fillRect(px(C - 48), px(C + 16), px(96), px(48));
      g.restore();
      ellipse(g, C - 38, C + 18, 10, 16, '#4a88b8', 0.5);
      ellipse(g, C + 38, C + 18, 10, 16, '#4a88b8', -0.5);
      eye(g, C - 16, C - 10);
      eye(g, C + 16, C - 10);
      mouth(g, C, C + 12, 16);
      blush(g, C - 30, C + 4);
      blush(g, C + 30, C + 4);
      orange(g, C, C - 42, 10);
      circle(g, C - 7, C - 52, 3.5, '#9fd6f5');
      circle(g, C + 7, C - 55, 4.5, '#9fd6f5');
      circle(g, C, C - 59, 3, '#c9e9fa');
    }
  };

  var cache = {};

  window.Sprites = {
    get: function (tier) {
      if (cache[tier]) return cache[tier];
      var names = ['rat', 'hamster', 'bunny', 'capybara', 'fatCapybara', 'hippo', 'elephant', 'mammoth', 'whale'];
      var cv = document.createElement('canvas');
      cv.width = ART;
      cv.height = ART;
      var g = cv.getContext('2d');
      try {
        (painters[names[tier]] || painters.capybara)(g);
      } catch (e) {
        // Спрайт не нарисовался — рисуем простую каплю, игра не должна слепнуть
        body(g, TIERS_FALLBACK[tier] || '#a4703f');
        eye(g, C - 14, C - 8);
        eye(g, C + 14, C - 8);
      }
      cache[tier] = cv;
      return cv;
    },

    dataUrl: function (tier) {
      return this.get(tier).toDataURL();
    }
  };

  var TIERS_FALLBACK = ['#9aa7b0', '#e6bd7d', '#f6dfe4', '#a4703f', '#b06a3c', '#9e86b8', '#b8bcc0', '#8d6448', '#5c9fd4'];
})();
