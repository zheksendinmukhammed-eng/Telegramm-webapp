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

  var ART = 256;
  var C = ART / 2;
  var R = 80;
  var OUTLINE = '#33241a';
  var OW = 6;

  function circle(g, x, y, r, fill) {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { g.fillStyle = fill; g.fill(); }
  }

  function outlined(g, w) {
    g.lineWidth = w || OW;
    g.strokeStyle = OUTLINE;
    g.stroke();
  }

  function ellipse(g, x, y, rx, ry, fill, rot) {
    g.beginPath();
    g.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
    if (fill) { g.fillStyle = fill; g.fill(); }
  }

  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.min(255, Math.max(0, (n >> 16) + amt));
    var gr = Math.min(255, Math.max(0, ((n >> 8) & 255) + amt));
    var b = Math.min(255, Math.max(0, (n & 255) + amt));
    return 'rgb(' + r + ',' + gr + ',' + b + ')';
  }

  // Тело: объёмный градиент + глянец + контур
  function body(g, color, rx, ry, dy) {
    rx = rx || R;
    ry = ry || R;
    dy = dy || 0;
    var grad = g.createRadialGradient(C - rx * 0.3, C - ry * 0.35 + dy, rx * 0.15, C, C + dy, Math.max(rx, ry) * 1.15);
    grad.addColorStop(0, shade(color, 26));
    grad.addColorStop(0.62, color);
    grad.addColorStop(1, shade(color, -30));
    g.beginPath();
    g.ellipse(C, C + dy, rx, ry, 0, 0, Math.PI * 2);
    g.fillStyle = grad;
    g.fill();
    outlined(g);
    // глянцевый блик
    g.globalAlpha = 0.22;
    ellipse(g, C - rx * 0.32, C - ry * 0.42 + dy, rx * 0.34, ry * 0.2, '#ffffff', -0.5);
    g.globalAlpha = 1;
    // тень снизу
    g.globalAlpha = 0.25;
    g.beginPath();
    g.ellipse(C, C + ry * 0.78 + dy, rx * 0.62, ry * 0.22, 0, 0, Math.PI);
    g.fillStyle = shade(color, -40);
    g.fill();
    g.globalAlpha = 1;
  }

  // Мех: короткие штрихи на макушке
  function fur(g, color, cx, cy, n, len) {
    g.lineWidth = 3;
    g.strokeStyle = shade(color, -35);
    g.lineCap = 'round';
    for (var i = 0; i < n; i++) {
      var a = Math.PI * (1.15 + 0.7 * i / (n - 1));
      var x1 = cx + Math.cos(a) * (R * 0.86);
      var y1 = cy + Math.sin(a) * (R * 0.86);
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x1 + Math.cos(a) * len, y1 + Math.sin(a) * len);
      g.stroke();
    }
  }

  function eye(g, x, y, opt) {
    opt = opt || {};
    if (opt.zen) {
      g.beginPath();
      g.arc(x, y + 4, 14, Math.PI * 1.12, Math.PI * 1.88);
      g.lineWidth = 6;
      g.strokeStyle = OUTLINE;
      g.lineCap = 'round';
      g.stroke();
      return;
    }
    if (opt.happy) {
      g.beginPath();
      g.arc(x, y + 6, 11, Math.PI * 1.1, Math.PI * 1.9);
      g.lineWidth = 6;
      g.strokeStyle = OUTLINE;
      g.lineCap = 'round';
      g.stroke();
      return;
    }
    ellipse(g, x, y, 15, 16, '#ffffff');
    circle(g, x + (opt.dx || 1), y + (opt.dy || 2), 8.5, '#221812');
    circle(g, x + (opt.dx || 1), y + (opt.dy || 2), 8.5);
    outlined(g, 2.5);
    circle(g, x + (opt.dx || 1) - 3, y + (opt.dy || 2) - 4, 3.2, '#fff');
    circle(g, x + (opt.dx || 1) + 3, y + (opt.dy || 2) + 2, 1.6, 'rgba(255,255,255,0.85)');
  }

  function blush(g, x, y) {
    g.globalAlpha = 0.45;
    ellipse(g, x, y, 14, 8.5, '#f48b8b');
    g.globalAlpha = 1;
  }

  function nose(g, x, y, w, h) {
    ellipse(g, x, y, w, h, '#d37070');
    g.beginPath();
    g.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    outlined(g, 4);
  }

  function smile(g, x, y, w, lw) {
    g.beginPath();
    g.arc(x, y - 5, w, Math.PI * 0.15, Math.PI * 0.85);
    g.lineWidth = lw || 5;
    g.strokeStyle = OUTLINE;
    g.lineCap = 'round';
    g.stroke();
  }

  function teeth(g, x, y, w, h) {
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.roundRect(x - w / 2, y, w, h, 3);
    g.fill();
    outlined(g, 3.5);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, y + h);
    g.lineWidth = 3;
    g.stroke();
  }

  function orange(g, x, y, r, rot) {
    g.save();
    g.translate(x, y);
    g.rotate(rot || -0.25);
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    var og = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r * 1.1);
    og.addColorStop(0, '#ffc36b');
    og.addColorStop(1, '#ef9425');
    g.fillStyle = og;
    g.fill();
    outlined(g, 5);
    ellipse(g, r * 0.5, -r * 0.95, 11, 6, '#57a05a', -0.55);
    outlined(g, 4);
    circle(g, -r * 0.32, -r * 0.32, r * 0.28, 'rgba(255,255,255,0.35)');
    g.restore();
  }

  function crown(g, x, y, s) {
    g.save();
    g.translate(x, y);
    g.beginPath();
    g.moveTo(-s, 0);
    g.lineTo(-s, -s * 0.9);
    g.lineTo(-s * 0.45, -s * 0.35);
    g.lineTo(0, -s * 1.15);
    g.lineTo(s * 0.45, -s * 0.35);
    g.lineTo(s, -s * 0.9);
    g.lineTo(s, 0);
    g.closePath();
    var cg = g.createLinearGradient(0, -s, 0, 0);
    cg.addColorStop(0, '#ffe082');
    cg.addColorStop(1, '#f0a818');
    g.fillStyle = cg;
    g.fill();
    outlined(g, 5);
    circle(g, -s * 0.75, -s * 1.0, s * 0.14, '#ef5350');
    circle(g, 0, -s * 1.25, s * 0.14, '#ef5350');
    circle(g, s * 0.75, -s * 1.0, s * 0.14, '#ef5350');
    g.restore();
  }

  function waterDrop(g, x, y, s) {
    g.save();
    g.translate(x, y);
    g.beginPath();
    g.moveTo(0, -20 * s);
    g.bezierCurveTo(14 * s, -2 * s, 12 * s, 16 * s, 0, 16 * s);
    g.bezierCurveTo(-12 * s, 16 * s, -14 * s, -2 * s, 0, -20 * s);
    g.fillStyle = '#7fc5f0';
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = '#2e6f9e';
    g.stroke();
    circle(g, -3 * s, 2 * s, 3.5 * s, 'rgba(255,255,255,0.7)');
    g.restore();
  }

  function whiskers(g, cx, cy) {
    g.lineWidth = 3.5;
    g.strokeStyle = 'rgba(51,36,26,0.7)';
    g.lineCap = 'round';
    [-1, 1].forEach(function (s) {
      for (var i = -1; i <= 1; i++) {
        g.beginPath();
        g.moveTo(cx + s * 28, cy);
        g.quadraticCurveTo(cx + s * 60, cy - 4 + i * 14, cx + s * 88, cy - 6 + i * 20);
        g.stroke();
      }
    });
  }

  function trunk(g, x, y, color) {
    g.beginPath();
    g.moveTo(x - 10, y);
    g.bezierCurveTo(x - 16, y + 40, x + 4, y + 60, x - 8, y + 88);
    g.lineWidth = 30;
    g.lineCap = 'round';
    g.strokeStyle = OUTLINE;
    g.stroke();
    g.beginPath();
    g.moveTo(x - 10, y);
    g.bezierCurveTo(x - 16, y + 40, x + 4, y + 60, x - 8, y + 88);
    g.lineWidth = 22;
    g.strokeStyle = color;
    g.stroke();
  }

  var painters = {
    rat: function (g) {
      circle(g, C - 40, C - 62, 34, '#8b98a1');
      circle(g, C + 40, C - 62, 34, '#8b98a1');
      outlined(g);
      circle(g, C - 40, C - 62, 19, '#e8a8b0');
      circle(g, C + 40, C - 62, 19, '#e8a8b0');
      body(g, '#9aa7b0');
      ellipse(g, C, C + 34, 42, 30, '#c4ced4');
      eye(g, C - 30, C - 18);
      eye(g, C + 30, C - 18);
      nose(g, C, C + 12, 12, 9.5);
      smile(g, C, C + 34, 13);
      whiskers(g, C, C + 22);
      circle(g, C - 42, C + 4, 3, 'rgba(51,36,26,0.5)');
      circle(g, C - 49, C + 18, 3, 'rgba(51,36,26,0.5)');
      circle(g, C + 42, C + 4, 3, 'rgba(51,36,26,0.5)');
      circle(g, C + 49, C + 18, 3, 'rgba(51,36,26,0.5)');
      waterDrop(g, C + 58, C - 72, 1);
    },

    hamster: function (g) {
      circle(g, C - 36, C - 68, 23, '#d3a866');
      circle(g, C + 36, C - 68, 23, '#d3a866');
      circle(g, C - 36, C - 68, 12, '#e8b5b5');
      circle(g, C + 36, C - 68, 12, '#e8b5b5');
      outlined(g);
      body(g, '#e6bd7d');
      circle(g, C - 52, C + 26, 30, '#f2d7a8');
      circle(g, C + 52, C + 26, 30, '#f2d7a8');
      ellipse(g, C, C + 38, 36, 26, '#f2d7a8');
      eye(g, C - 27, C - 20, { dx: 2 });
      eye(g, C + 27, C - 20, { dx: 2 });
      nose(g, C, C + 8, 9.5, 7.5);
      teeth(g, C, C + 26, 17, 14);
      // кофе фрилансера
      g.fillStyle = '#fafafa';
      g.beginPath();
      g.roundRect(C + 58, C + 30, 40, 34, 8);
      g.fill();
      outlined(g, 4.5);
      ellipse(g, C + 78, C + 30, 20, 7, '#6b4a2f');
      g.beginPath();
      g.arc(C + 102, C + 47, 11, -Math.PI / 2, Math.PI / 2);
      g.lineWidth = 7;
      g.strokeStyle = OUTLINE;
      g.stroke();
      g.lineWidth = 4;
      g.strokeStyle = 'rgba(255,255,255,0.75)';
      g.beginPath();
      g.moveTo(C + 70, C + 14);
      g.quadraticCurveTo(C + 64, C + 4, C + 72, C - 6);
      g.stroke();
      g.beginPath();
      g.moveTo(C + 84, C + 14);
      g.quadraticCurveTo(C + 78, C + 4, C + 86, C - 6);
      g.stroke();
    },

    bunny: function (g) {
      ellipse(g, C - 27, C - 84, 18, 38, '#f0d4da', -0.16);
      ellipse(g, C + 27, C - 84, 18, 38, '#f0d4da', 0.16);
      ellipse(g, C - 27, C - 84, 9, 26, '#eeb1bd', -0.16);
      ellipse(g, C + 27, C - 84, 9, 26, '#eeb1bd', 0.16);
      outlined(g);
      ellipse(g, C - 27, C - 84, 18, 38, null, -0.16);
      outlined(g);
      ellipse(g, C + 27, C - 84, 18, 38, null, 0.16);
      outlined(g);
      body(g, '#f6dfe4');
      circle(g, C + 74, C + 48, 17, '#ffffff');
      outlined(g, 4.5);
      eye(g, C - 27, C - 16);
      eye(g, C + 27, C - 16);
      nose(g, C, C + 8, 11, 8.5);
      teeth(g, C, C + 20, 17, 13);
      smile(g, C - 8, C + 32, 9, 4);
      smile(g, C + 8, C + 32, 9, 4);
      blush(g, C - 50, C + 8);
      blush(g, C + 50, C + 8);
    },

    capybara: function (g) {
      circle(g, C - 50, C - 68, 18, '#8a5a30');
      circle(g, C + 50, C - 68, 18, '#8a5a30');
      outlined(g);
      body(g, '#a4703f', 86, 78, 4);
      fur(g, '#a4703f', C, C - 20, 5, 16);
      // морда
      g.fillStyle = '#8a5a30';
      g.beginPath();
      g.roundRect(C - 54, C + 24, 108, 72, 34);
      g.fill();
      outlined(g, 5);
      ellipse(g, C - 19, C + 12, 7.5, 5.5, '#33241a');
      ellipse(g, C + 19, C + 12, 7.5, 5.5, '#33241a');
      smile(g, C, C + 52, 15);
      eye(g, C - 33, C - 12, { zen: true });
      eye(g, C + 33, C - 12, { zen: true });
      blush(g, C - 62, C + 12);
      blush(g, C + 62, C + 12);
      orange(g, C + 16, C - 84, 22);
    },

    fatCapybara: function (g) {
      circle(g, C - 54, C - 62, 19, '#96592e');
      circle(g, C + 54, C - 62, 19, '#96592e');
      outlined(g);
      body(g, '#b06a3c', 92, 84, 8);
      fur(g, '#b06a3c', C, C - 16, 5, 16);
      // второй подбородок
      g.lineWidth = 5;
      g.strokeStyle = 'rgba(51,36,26,0.45)';
      g.beginPath();
      g.arc(C - 28, C + 72, 22, Math.PI * 1.15, Math.PI * 1.85);
      g.stroke();
      g.beginPath();
      g.arc(C + 28, C + 76, 20, Math.PI * 1.15, Math.PI * 1.85);
      g.stroke();
      g.fillStyle = '#96592e';
      g.beginPath();
      g.roundRect(C - 58, C + 28, 116, 70, 34);
      g.fill();
      outlined(g, 5);
      ellipse(g, C - 19, C + 18, 8, 6, '#33241a');
      ellipse(g, C + 19, C + 18, 8, 6, '#33241a');
      smile(g, C, C + 56, 16);
      // солнечные очки
      g.fillStyle = '#1c1410';
      g.beginPath();
      g.roundRect(C - 58, C - 30, 48, 28, 10);
      g.roundRect(C + 10, C - 30, 48, 28, 10);
      g.fill();
      outlined(g, 5);
      g.fillRect(C - 12, C - 22, 24, 8);
      g.strokeStyle = 'rgba(255,255,255,0.6)';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(C - 52, C - 26);
      g.lineTo(C - 38, C - 14);
      g.stroke();
      g.beginPath();
      g.moveTo(C + 16, C - 26);
      g.lineTo(C + 30, C - 14);
      g.stroke();
      orange(g, C - 6, C - 94, 23, 0.2);
    },

    hippo: function (g) {
      circle(g, C - 58, C - 56, 19, '#8d76a8');
      circle(g, C + 58, C - 56, 19, '#8d76a8');
      outlined(g);
      body(g, '#9e86b8', 90, 82);
      eye(g, C - 33, C - 34, { dy: -2 });
      eye(g, C + 33, C - 34, { dy: -2 });
      ellipse(g, C, C + 38, 52, 36, '#6f5a8e');
      outlined(g);
      ellipse(g, C - 21, C + 8, 8, 6.5, '#33241a');
      ellipse(g, C + 21, C + 8, 8, 6.5, '#33241a');
      // зубы
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.roundRect(C - 34, C + 24, 20, 22, 5);
      g.roundRect(C + 14, C + 24, 20, 22, 5);
      g.fill();
      outlined(g, 4);
      blush(g, C - 66, C + 4);
      blush(g, C + 66, C + 4);
    },

    elephant: function (g) {
      circle(g, C - 74, C - 8, 44, '#a9adb2');
      circle(g, C + 74, C - 8, 44, '#a9adb2');
      circle(g, C - 74, C - 8, 25, '#c9cdd2');
      circle(g, C + 74, C - 8, 25, '#c9cdd2');
      outlined(g);
      body(g, '#b8bcc0');
      ellipse(g, C, C + 44, 40, 28, '#cfd3d7');
      eye(g, C - 31, C - 22);
      eye(g, C + 31, C - 22);
      trunk(g, C - 8, C + 8, '#b8bcc0');
      ellipse(g, C - 36, C + 34, 11, 18, '#f3efe6', 0.5);
      ellipse(g, C + 36, C + 34, 11, 18, '#f3efe6', -0.5);
      outlined(g, 4);
      blush(g, C - 56, C + 8);
      blush(g, C + 56, C + 8);
    },

    mammoth: function (g) {
      circle(g, C - 42, C - 66, 19, '#6e4c34');
      circle(g, C + 42, C - 66, 19, '#6e4c34');
      outlined(g);
      body(g, '#8d6448', 88, 82);
      // шерсть-волнушки
      for (var i = -3; i <= 3; i++) {
        g.beginPath();
        g.arc(C + i * 25, C + 62, 19, 0, Math.PI);
        g.fillStyle = '#6e4c34';
        g.fill();
      }
      // чубчик
      ellipse(g, C - 2, C - 62, 34, 16, '#6e4c34', -0.15);
      outlined(g, 4.5);
      eye(g, C - 29, C - 24, { zen: true });
      eye(g, C + 29, C - 24, { zen: true });
      trunk(g, C - 14, C + 10, '#8d6448');
      // бивни
      g.lineWidth = 17;
      g.lineCap = 'round';
      g.strokeStyle = '#f3efe6';
      g.beginPath();
      g.arc(C - 62, C + 12, 42, Math.PI * 1.78, Math.PI * 0.55);
      g.stroke();
      g.beginPath();
      g.arc(C + 62, C + 12, 42, Math.PI * 0.45, Math.PI * 1.22);
      g.stroke();
      g.lineWidth = 5;
      g.strokeStyle = '#c9c0b0';
      g.beginPath();
      g.arc(C - 62, C + 12, 42, Math.PI * 1.78, Math.PI * 0.55);
      g.stroke();
      waterDrop(g, C + 64, C - 74, 0.75);
    },

    whale: function (g) {
      circle(g, C - 50, C - 70, 17, '#a4703f');
      circle(g, C + 50, C - 70, 17, '#a4703f');
      outlined(g);
      body(g, '#5c9fd4', 90, 80);
      g.save();
      g.beginPath();
      g.ellipse(C, C, 90, 80, 0, 0, Math.PI * 2);
      g.clip();
      g.fillStyle = '#bfe0f2';
      g.fillRect(C - 95, C + 34, 190, 95);
      g.restore();
      ellipse(g, C - 78, C + 38, 21, 34, '#4a88b8', 0.5);
      ellipse(g, C + 78, C + 38, 21, 34, '#4a88b8', -0.5);
      eye(g, C - 33, C - 20, { happy: true });
      eye(g, C + 33, C - 20, { happy: true });
      smile(g, C, C + 28, 34, 6);
      blush(g, C - 62, C + 8);
      blush(g, C + 62, C + 8);
      crown(g, C, C - 78, 26);
      // фонтан
      circle(g, C - 14, C - 104, 7, '#9fd6f5');
      circle(g, C + 15, C - 110, 9.5, '#9fd6f5');
      circle(g, C + 2, C - 118, 6, '#c9e9fa');
      circle(g, C - 26, C - 112, 4.5, '#c9e9fa');
    }
  };

  var NAMES = ['rat', 'hamster', 'bunny', 'capybara', 'fatCapybara', 'hippo', 'elephant', 'mammoth', 'whale'];
  var FALLBACK = ['#9aa7b0', '#e6bd7d', '#f6dfe4', '#a4703f', '#b06a3c', '#9e86b8', '#b8bcc0', '#8d6448', '#5c9fd4'];
  var cache = {};

  window.Sprites = {
    get: function (tier) {
      if (cache[tier]) return cache[tier];
      var cv = document.createElement('canvas');
      cv.width = ART;
      cv.height = ART;
      var g = cv.getContext('2d');
      try {
        (painters[NAMES[tier]] || painters.capybara)(g);
      } catch (e) {
        body(g, FALLBACK[tier] || '#a4703f');
        eye(g, C - 28, C - 16);
        eye(g, C + 28, C - 16);
        smile(g, C, C + 24, 14);
      }
      cache[tier] = cv;
      return cv;
    },

    dataUrl: function (tier) {
      return this.get(tier).toDataURL();
    },

    count: NAMES.length
  };
})();
