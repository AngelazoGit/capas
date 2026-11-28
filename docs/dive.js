// Inmersión con scroll de CAPAS: lluvia de bytes -> entras en el archivo ->
// se pela capa a capa -> los bytes se vuelven código. Canvas 2D, sin dependencias.
// El progreso p (0..1) sale del scroll dentro de .dive; todo se dibuja en función de p.
(function () {
  var root = document.querySelector('.dive');
  var cv = root && root.querySelector('canvas');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('dv-on');

  var caps = [].slice.call(root.querySelectorAll('.dv-cap'));
  var ticks = [].slice.call(root.querySelectorAll('.dv-rail span'));
  var nums = [].slice.call(root.querySelectorAll('[data-n]'));
  var bar = root.querySelector('.dv-bar'), hint = root.querySelector('.dv-hint');

  var MONO = '"IBM Plex Mono",ui-monospace,Menlo,monospace';
  var IND = '124,108,255', LAV = '169,155,255', AMB = '240,184,78', OK = '53,212,154', INK = '233,235,242', SLATE = '154,163,183';
  var HEX = '0123456789ABCDEF';
  // Tramos de cada escena sobre p: archivo, entrar, pelar, descifrar, hecho.
  var CUT = [0, 0.14, 0.30, 0.60, 0.82, 1];
  // Firmas reales de cada formato.
  var LAYERS = [
    ['game.apk', 'APK · ZIP container', '50 4B 03 04'],
    ['classes.dex', 'Dalvik bytecode → Java', '64 65 78 0A'],
    ['data.unity3d', 'UnityFS · LZ4HC', '55 6E 69 74'],
    ['global-metadata.dat', 'IL2CPP · 4,812 types', 'AF 1B B1 FA'],
    ['config.luac', 'Lua 5.4 bytecode', '1B 4C 75 61']
  ];
  var TOPS = ['#9a8cff', '#8b7bff', '#7c6cff', '#6d5cf5', '#5f4fe0'];
  // Código "recuperado": [texto, color] por tramo. c=comentario k=clave s=cadena n=normal a=alerta
  var CODE = [
    [['-- config.lua · recovered from bytecode', 'c']],
    [['local ', 'k'], ['Game = {}', 'n']],
    [['Game.title   = ', 'n'], ['"Starfall Arena"', 's']],
    [['Game.version = ', 'n'], ['"2.4.1"', 's']],
    [['Game.api_key = ', 'n'], ['"AKIA••••••••••3F9Q"', 'a']],
    [],
    [['function ', 'k'], ['Game.start(player)', 'n']],
    [['  if ', 'k'], ['player.level >= 10 ', 'n'], ['then', 'k']],
    [['    unlock(', 'n'], ['"ranked"', 's'], [')', 'n']],
    [['  end', 'k']],
    [['end', 'k']],
    [['return ', 'k'], ['Game', 'n']]
  ];
  var COL = { c: '107,114,128', k: LAV, s: OK, n: INK, a: AMB };

  var W = 0, H = 0, D = 1, p = 0, target = 0, live = false, rainT = 0, last = 0, lastCap = -1;

  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(x, a, b) { return clamp((x - a) / (b - a)); }
  function ease(x) { return x * x * (3 - 2 * x); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function hash(n) { var s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function rgba(c, a) { return 'rgba(' + c + ',' + a + ')'; }

  function resize() {
    var r = cv.getBoundingClientRect();
    W = r.width; H = r.height; D = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * D); cv.height = Math.round(H * D);
  }
  function readScroll() {
    var r = root.getBoundingClientRect();
    target = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
  }

  // ---- lluvia de bytes (rejilla fija, cabeza brillante, estela que se apaga)
  function rain(t, alpha, zoom, vx, vy) {
    if (alpha <= 0.01) return;
    var cs = W < 700 ? 20 : 24, rs = 18, cols = Math.ceil(W / cs) + 1;
    ctx.save();
    if (zoom !== 1) { ctx.translate(vx, vy); ctx.scale(zoom, zoom); ctx.translate(-vx, -vy); }
    ctx.font = '13px ' + MONO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var fl = Math.floor(t * 3);
    for (var c = 0; c < cols; c++) {
      var h = hash(c + 1), len = 8 + Math.floor(hash(c + 77) * 10);
      var span = Math.ceil(H / rs) + len + 4;
      var head = Math.floor((rainT * (2.5 + h * 6) + h * 400) % span);
      for (var k = 0; k < len; k++) {
        var row = head - k;
        if (row < -1 || row * rs > H + rs) continue;
        var g = hash(c * 131 + row * 17);
        if (hash(c * 7 + row * 3 + fl) < 0.05) g = hash(g + fl);
        var f = 1 - k / len;
        ctx.globalAlpha = alpha * f * f;
        ctx.fillStyle = k === 0 ? '#e4e0ff' : rgba(IND, 1);
        ctx.fillText(HEX[(g * 16) | 0] + HEX[(hash(g * 9.3) * 16) | 0], c * cs + cs / 2, row * rs + rs / 2);
      }
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function rrect(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  // ---- escena 1: el archivo (documento con esquina doblada, bytes dentro)
  function fileIcon(t, vx, vy, u, sA, sB) {
    var sc = reduce ? 1 : 1 + Math.pow(sB, 3) * 16;
    var al = 1 - seg(sB, 0.45, 0.8);
    if (al <= 0) return;
    var w = u * 0.36, h = w * 1.28, f = w * 0.24;
    var bob = reduce ? 0 : Math.sin(t * 1.3) * 5 * (1 - sB);
    ctx.save();
    ctx.translate(vx, vy - u * 0.06 + bob); ctx.scale(sc, sc); ctx.globalAlpha = al;
    var x = -w / 2, y = -h / 2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w - f, y); ctx.lineTo(x + w, y + f); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath();
    var gr = ctx.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#1b1e30'); gr.addColorStop(1, '#0e1019');
    ctx.shadowColor = rgba(IND, 0.75); ctx.shadowBlur = 46; ctx.fillStyle = gr; ctx.fill(); ctx.shadowBlur = 0;
    ctx.lineWidth = 1.5 / sc; ctx.strokeStyle = rgba(LAV, 0.95); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w - f, y); ctx.lineTo(x + w - f, y + f); ctx.lineTo(x + w, y + f); ctx.stroke();
    // bytes dentro; la firma (4 primeros) se enciende en ámbar al final de la escena
    var fs = w * 0.078, rows = 9, lit = seg(sA, 0.45, 0.8);
    ctx.font = fs + 'px ' + MONO; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    var sig = ['50', '4B', '03', '04'], fl = reduce ? 0 : Math.floor(t * 4);
    for (var r = 0; r < rows; r++) for (var c = 0; c < 6; c++) {
      var bx = x + w * 0.1 + c * fs * 1.72, by = y + f + h * 0.06 + r * fs * 1.75;
      if (r === 0 && c < 4) { ctx.fillStyle = lit > 0 ? rgba(AMB, 0.35 + 0.65 * lit) : rgba(LAV, 0.5); ctx.fillText(sig[c], bx, by); continue; }
      var g = hash(r * 31 + c * 7 + (hash(r * 5 + c + fl) < 0.08 ? fl : 0));
      ctx.fillStyle = rgba(LAV, 0.16 + 0.3 * hash(r + c * 3)); ctx.fillText(HEX[(g * 16) | 0] + HEX[(hash(g * 5) * 16) | 0], bx, by);
    }
    if (!reduce) { // línea de escaneo
      var sy = y + ((t * 0.35) % 1) * h, sg = ctx.createLinearGradient(0, sy - 26, 0, sy);
      sg.addColorStop(0, rgba(LAV, 0)); sg.addColorStop(1, rgba(LAV, 0.22));
      ctx.fillStyle = sg; ctx.fillRect(x, Math.max(y, sy - 26), w, Math.min(26, sy - y));
    }
    ctx.restore();
    // rótulo bajo el archivo
    var la = (1 - seg(sB, 0, 0.3));
    if (la > 0) {
      var ly = vy - u * 0.06 + h / 2 + 26;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '600 15px ' + MONO; ctx.fillStyle = rgba(INK, la); ctx.fillText('game.apk', vx, ly);
      ctx.font = '11px ' + MONO;
      if (lit > 0.5) { ctx.fillStyle = rgba(AMB, la * seg(lit, 0.5, 1)); ctx.fillText('50 4B 03 04  →  ZIP ✓', vx, ly + 20); }
      else { ctx.fillStyle = rgba(SLATE, la * 0.9); ctx.fillText('48.2 MB · unknown', vx, ly + 20); }
    }
  }

  // ---- escena 2: túnel de marcos que pasan mientras entras
  function tunnel(vx, vy, u, sB) {
    if (reduce || sB <= 0 || sB >= 1) return;
    var env = Math.sin(Math.PI * sB), bw = u * 0.36, bh = bw * 1.28;
    for (var i = 0; i < 11; i++) {
      var d = (i + 1) * 0.42 - sB * 4.6;
      if (d <= 0.05) continue;
      var s = 1 / d; if (s > 9) continue;
      ctx.globalAlpha = env * Math.min(1, s * 0.7) * (1 - s / 9);
      ctx.strokeStyle = i % 3 ? rgba(IND, 1) : rgba(LAV, 1); ctx.lineWidth = Math.min(3, 0.8 + s * 0.5);
      rrect(vx - bw * s / 2, vy - bh * s / 2, bw * s, bh * s, 6 * s); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // ---- escenas 3 y 5: la pila isométrica (como el logo) que se separa
  function slab(x, y, a, th, top, al, glow) {
    var b = a * 0.5;
    ctx.globalAlpha = al; ctx.lineJoin = 'round'; ctx.lineWidth = 1.2; ctx.strokeStyle = '#0b0d12';
    if (glow > 0) { ctx.shadowColor = rgba(LAV, 0.9 * glow); ctx.shadowBlur = 34 * glow; }
    ctx.beginPath(); ctx.moveTo(x - a, y); ctx.lineTo(x, y + b); ctx.lineTo(x, y + b + th); ctx.lineTo(x - a, y + th); ctx.closePath();
    ctx.fillStyle = '#3d3397'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y + b); ctx.lineTo(x + a, y); ctx.lineTo(x + a, y + th); ctx.lineTo(x, y + b + th); ctx.closePath();
    ctx.fillStyle = '#2c2568'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - b); ctx.lineTo(x + a, y); ctx.lineTo(x, y + b); ctx.lineTo(x - a, y); ctx.closePath();
    ctx.fillStyle = top; ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = rgba('228,224,255', 0.55); ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function stack(t, o) {
    // o: x, cy, a, q (apertura 0..1), al, lab (alfa de etiquetas)
    var a = o.a, b = a * 0.5, th = a * 0.16, G = a * 0.42, n = LAYERS.length, ys = [], e = [], y = 0, i;
    for (i = 0; i < n; i++) {
      ys.push(y);
      e.push(ease(clamp(o.q * (n - 1) * 1.08 - i)));
      y += th + e[i] * G;
    }
    var total = ys[n - 1] + th + 2 * b, y0 = o.cy - total / 2 + b;
    var act = Math.min(n - 1, Math.floor(o.q * (n - 1) * 1.08) + 1);
    // haz de extracción que atraviesa las capas
    if (o.q > 0.02 && o.al > 0.3) {
      ctx.save(); ctx.globalAlpha = o.al * 0.7; ctx.setLineDash([3, 6]); ctx.lineDashOffset = reduce ? 0 : -t * 22;
      ctx.strokeStyle = rgba(LAV, 0.9); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(o.x, y0); ctx.lineTo(o.x, y0 + ys[n - 1]); ctx.stroke(); ctx.restore();
    }
    for (i = n - 1; i >= 0; i--) {
      var ly = y0 + ys[i];
      var isAct = i === act && o.q > 0 && o.q < 1 && o.lab > 0.5;
      slab(o.x, ly, a, th, TOPS[i], o.al, isAct ? 1 : (o.glow || 0));
      if (isAct && !reduce) { // barrido sobre la capa que se acaba de abrir
        var s = (t * 0.7) % 1;
        ctx.strokeStyle = rgba('255,255,255', 0.75 * (1 - s)); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(o.x - a + a * s, ly - b * s); ctx.lineTo(o.x + a * s, ly + b - b * s); ctx.stroke();
      }
      var la = o.lab * (i === 0 ? seg(o.q, 0, 0.06) : seg(e[i - 1], 0.5, 1));
      if (la > 0.02) label(i, o.x + a, ly + th / 2, la, a);
    }
  }

  function label(i, x, y, al, a) {
    var small = W < 700, fs = small ? 11 : 13, lx = x + (small ? 26 : 44), L = LAYERS[i];
    ctx.strokeStyle = rgba(LAV, 0.55 * al); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + 3, y); ctx.lineTo(lx - 8, y); ctx.stroke();
    ctx.fillStyle = rgba(LAV, al); ctx.beginPath(); ctx.arc(x + 3, y, 2.2, 0, 7); ctx.fill();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    var ty = y - fs * 1.25;
    ctx.fillStyle = rgba(IND, al); ctx.fillRect(lx, ty - fs * 0.62, fs * 1.75, fs * 1.24);
    ctx.font = '600 ' + (fs - 2) + 'px ' + MONO; ctx.fillStyle = rgba('255,255,255', al); ctx.fillText('L' + i, lx + fs * 0.34, ty + 0.5);
    ctx.font = '600 ' + fs + 'px ' + MONO; ctx.fillStyle = rgba(INK, al); ctx.fillText(L[0], lx + fs * 2.2, ty + 0.5);
    ctx.font = (fs - 1.5) + 'px ' + MONO; ctx.fillStyle = rgba(LAV, al); ctx.fillText(L[1], lx, y + 1);
    ctx.fillStyle = rgba('107,114,128', al); ctx.fillText(L[2], lx, y + fs * 1.3);
    ctx.fillStyle = rgba(OK, al); ctx.fillText('✓', lx + ctx.measureText(L[2] + ' ').width + 2, y + fs * 1.3);
  }

  // ---- escena 4: los bytes se resuelven en código legible
  function terminal(t, vx, vy, wide, al, r) {
    if (al <= 0.01) return;
    var w = wide ? Math.min(600, W * 0.5) : W - 28, cols = 42;
    var fs = Math.min(15, (w - 36) / cols / 0.602), lh = fs * 1.7, n = CODE.length;
    var h = 40 + n * lh + 22, x = vx - w / 2, y = vy - h / 2 + (1 - al) * 18;
    ctx.save(); ctx.globalAlpha = al;
    rrect(x, y, w, h, 8); ctx.shadowColor = rgba(IND, 0.55); ctx.shadowBlur = 50; ctx.fillStyle = 'rgba(12,14,23,.96)'; ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = rgba(IND, 0.8); ctx.lineWidth = 1; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y + 32); ctx.lineTo(x + w, y + 32); ctx.strokeStyle = 'rgba(53,59,77,.9)'; ctx.stroke();
    for (var d = 0; d < 3; d++) { ctx.fillStyle = 'rgba(53,59,77,1)'; ctx.beginPath(); ctx.arc(x + 16 + d * 13, y + 16, 3.5, 0, 7); ctx.fill(); }
    ctx.font = '11px ' + MONO; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.fillStyle = rgba(SLATE, 1); ctx.fillText('config.luac → config.lua', x + 62, y + 16.5);
    ctx.textAlign = 'right'; ctx.fillStyle = r >= 1 ? rgba(OK, 1) : rgba(LAV, 1);
    ctx.fillText(r >= 1 ? '✓ 100%' : Math.floor(r * 100) + '%', x + w - 14, y + 16.5);
    ctx.textAlign = 'left'; ctx.font = fs + 'px ' + MONO;
    var cw = fs * 0.602, fl = reduce ? 0 : Math.floor(t * 14);
    for (var l = 0; l < n; l++) {
      var cy = y + 40 + lh * (l + 0.6), col = 0, line = CODE[l];
      for (var s2 = 0; s2 < line.length; s2++) {
        var txt = line[s2][0], kind = line[s2][1], done0 = -1;
        for (var j = 0; j < txt.length; j++, col++) {
          var ch = txt[j]; if (ch === ' ') continue;
          var th = (l / n) * 0.72 + (col / cols) * 0.2;
          var cx = x + 18 + col * cw;
          if (r > th + 0.08) {
            if (kind === 'a' && done0 < 0) done0 = col;
            ctx.fillStyle = rgba(COL[kind], 1); ctx.fillText(ch, cx, cy);
          } else if (r > th - 0.12) { ctx.fillStyle = '#fff'; ctx.fillText(HEX[(hash(col * 13 + l * 7 + fl) * 16) | 0], cx, cy); }
          else { ctx.fillStyle = rgba(IND, 0.38); ctx.fillText(HEX[(hash(col * 13 + l * 7 + Math.floor(fl / 5)) * 16) | 0], cx, cy); }
        }
        if (kind === 'a') { // secreto detectado: marco ámbar + etiqueta
          var sa = seg(r, (l / n) * 0.72 + 0.34, (l / n) * 0.72 + 0.44);
          if (sa > 0) {
            var x0 = x + 18 + (col - txt.length) * cw - 4;
            ctx.strokeStyle = rgba(AMB, sa); ctx.lineWidth = 1; ctx.fillStyle = rgba(AMB, 0.1 * sa);
            ctx.fillRect(x0, cy - lh * 0.44, txt.length * cw + 8, lh * 0.88); ctx.strokeRect(x0, cy - lh * 0.44, txt.length * cw + 8, lh * 0.88);
            ctx.font = '600 ' + Math.max(9, fs - 4) + 'px ' + MONO; ctx.fillStyle = rgba(AMB, sa); ctx.textAlign = 'right';
            ctx.fillText('⚠ SECRET · REDACTED', x + w - 14, cy - lh * 0.95);
            ctx.textAlign = 'left'; ctx.font = fs + 'px ' + MONO;
          }
        }
      }
    }
    ctx.restore();
  }

  function hud(wide) {
    var y = wide ? 86 : 72, depth = p < CUT[2] ? 0 : Math.min(5, 1 + Math.floor(seg(p, CUT[2], CUT[3]) * 4.3));
    ctx.font = '11px ' + MONO; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.fillStyle = rgba(LAV, 0.85); ctx.fillText('capas://game.apk' + (depth > 1 ? ' › ' + LAYERS[depth - 1][0] : ''), wide ? 48 : 16, y);
    if (wide) {
      ctx.textAlign = 'right'; ctx.fillStyle = rgba(SLATE, 0.7);
      var off = Math.floor(p * 0x2E1F000).toString(16).toUpperCase();
      ctx.fillText('LAYER ' + depth + '/5   0x' + ('0000000' + off).slice(-8), W - 26, y);
    }
  }

  function frame(now) {
    var t = now / 1000, dt = Math.min(0.05, t - last); last = t;
    p = reduce ? target : p + (target - p) * Math.min(1, dt * 9);
    if (Math.abs(target - p) < 0.0004) p = target;
    var wide = W >= 1024;
    var vx = wide ? W * 0.64 : W / 2, vy = wide ? H * 0.52 : H * 0.39;
    var u = wide ? Math.min(W * 0.5, H * 0.8) : Math.min(W * 0.9, H * 0.5);
    var sA = seg(p, CUT[0], CUT[1]), sB = seg(p, CUT[1], CUT[2]), sC = seg(p, CUT[2], CUT[3] - 0.02), sD = seg(p, CUT[3] + 0.04, CUT[4] - 0.02), sE = seg(p, CUT[4], 0.93);

    ctx.setTransform(D, 0, 0, D, 0, 0);
    ctx.fillStyle = '#090a11'; ctx.fillRect(0, 0, W, H);

    // lluvia: suave al principio, acelera y se acerca al entrar, queda de fondo dentro
    var rAl = p < CUT[1] ? 0.5 : p < CUT[2] ? mix(0.5, 0.95, sB) * (1 - seg(sB, 0.8, 1)) : mix(0, 0.2, seg(p, CUT[2], CUT[2] + 0.05)) + 0.14 * sE;
    if (!reduce) rainT += dt * (1 + ease(sB) * (1 - sB) * 26);
    rain(t, rAl, reduce || p >= CUT[2] ? 1 : 1 + sB * sB * 3, vx, vy);
    var g = ctx.createRadialGradient(vx, vy, 0, vx, vy, u * 0.75);
    g.addColorStop(0, 'rgba(9,10,17,.92)'); g.addColorStop(0.55, 'rgba(9,10,17,.6)'); g.addColorStop(1, 'rgba(9,10,17,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    g = ctx.createRadialGradient(vx, vy, 0, vx, vy, u * 0.7);
    g.addColorStop(0, rgba(IND, 0.16)); g.addColorStop(1, rgba(IND, 0));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    if (p < CUT[2]) { fileIcon(t, vx, vy, u, sA, sB); tunnel(vx, vy, u, sB); }

    if (p > CUT[2] - 0.02) {
      var inA = seg(p, CUT[2] - 0.02, CUT[2] + 0.03), dim = seg(p, CUT[3], CUT[3] + 0.05), back = ease(sE);
      var a = wide ? u * 0.27 : Math.min(u * 0.3, W * 0.22);
      var sx = wide ? vx - a * 0.6 : a + 16;
      stack(t, {
        x: mix(sx, vx, back), cy: mix(vy, wide ? vy : H * 0.3, back), a: a * mix(1, wide ? 0.95 : 1.15, back) * mix(0.9, 1, ease(inA)),
        q: sC * (1 - back), al: inA * mix(1, 0.1, dim * (1 - seg(p, CUT[4] - 0.02, CUT[4] + 0.03))),
        lab: 1 - dim, glow: back * (reduce ? 0.8 : 0.65 + 0.25 * Math.sin(t * 2))
      });
    }
    terminal(t, vx, wide ? vy : H * 0.36, wide, seg(p, CUT[3] + 0.01, CUT[3] + 0.06) * (1 - seg(p, CUT[4] - 0.01, CUT[4] + 0.04)), sD);

    // destello al cruzar al interior del archivo
    var fl = 1 - Math.abs(p - CUT[2]) / 0.03;
    if (fl > 0 && !reduce) { ctx.fillStyle = rgba('200,192,255', fl * 0.5); ctx.fillRect(0, 0, W, H); }
    hud(wide);

    // textos HTML: un rótulo por escena, con fundido
    var cur = 0;
    for (var i = 0; i < caps.length; i++) {
      var a0 = CUT[i], a1 = CUT[i + 1], f = 0.028;
      var o = Math.min(i === 0 ? 1 : seg(p, a0 + 0.005, a0 + 0.005 + f), i === caps.length - 1 ? 1 : 1 - seg(p, a1 - f, a1));
      caps[i].style.opacity = o; caps[i].style.transform = 'translateY(' + ((1 - o) * 14).toFixed(1) + 'px)';
      if (p >= a0) cur = i;
    }
    if (cur !== lastCap) {
      lastCap = cur;
      caps.forEach(function (c, k) { c.classList.toggle('on', k === cur); });
      ticks.forEach(function (c, k) { c.classList.toggle('on', k === cur); });
    }
    var cnt = ease(seg(p, CUT[4] + 0.02, 0.95));
    nums.forEach(function (el) { el.textContent = Math.round(+el.getAttribute('data-n') * cnt).toLocaleString('en-US'); });
    if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    if (hint) hint.style.opacity = 1 - seg(p, 0.01, 0.06);

    if (live && (!reduce || p !== target)) requestAnimationFrame(frame);
  }

  function kick() { readScroll(); if (reduce && live) requestAnimationFrame(frame); }
  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', function () { resize(); kick(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      var was = live; live = en[0].isIntersecting;
      if (live && !was) { last = performance.now() / 1000; requestAnimationFrame(frame); }
    }).observe(root);
  } else { live = true; requestAnimationFrame(frame); }
  resize(); readScroll(); p = target;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (reduce) requestAnimationFrame(frame); });
}());
