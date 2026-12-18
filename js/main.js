// Tycon Engineering (demo). No backend: forms only show a message or open WhatsApp.
(function () {
  'use strict';

  var WA = '923196516599'; // Tycon Engineering, from Google Business Profile

  /* =====================================================================
     RATES in PKR (indicative 2026 figures for the demo). Change freely.
     ===================================================================== */
  var RATES = {
    tensile: {
      fabric: { hdpe: 190, pvc: 430, pvdf: 640 },       // per sq ft
      frame: { enamel: 540, powder: 610, galv: 730 },    // per sq ft
      design: { cant: 1, double: 0.93, pyr: 1.06, wave: 1.12 },
      footingPerSqft: 95, footingFixed: 18000,
      led: 6500, gutter: 950, outstation: 45000
    },
    container: {
      base: { 10: 465000, 20: 865000, 40: 1480000 },
      use: { office: 1, guard: 0.96, store: 0.74, wash: 1.32, bunk: 1.08 },
      insul: { thermo: 3200, rock: 5600 },               // per ft of length
      finish: { standard: 4800, exec: 12500 },           // per ft of length
      stairs: 195000, delivery: 35000,
      ac: 28000, wc: 175000, win: 24000, solar: 265000,
      rentPerMonth: 0.042                                // of purchase price
    },
    fence: {
      coil: { 450: 210, 600: 265, 900: 360 }, flat: 230, barbed: 105,   // per running ft
      chain: { 5: 560, 6: 640, 7: 720, 8: 810 },
      wall: 95, posts: 185, labour: 45, labourChain: 60,
      pgate: 42000, vgate: 165000, sign: 2200, minimum: 60000
    },
    shed: {
      frame: { truss: 1180, peb: 1390 },                  // per sq ft of floor
      height: { 16: 1, 20: 1.06, 25: 1.15, 30: 1.25 },
      roof: { single: 420, eps: 780, pu: 1080 },          // per sq ft of roof
      cladding: 380, vent: 9500, sky: 260, gutter: 1100, shutter: 310000
    },
    gate: {
      design: { bars: 2200, sheet: 2750, laser: 3900 },   // per sq ft
      metal: { ms: 1, gi: 1.18, ss: 2.7 },
      finish: { enamel: 0, powder: 190, duco: 340 },
      motor: { swing: 260000, sliding: 195000 }, wicket: 48000, sensor: 22000
    }
  };

  var COLORS = {
    fabric: [['White', '#f4f3ee'], ['Off-white', '#e9e0c9'], ['Beige', '#d4bd8f'], ['Grey', '#98a0a7'], ['Green', '#2f6b4f'], ['Blue', '#2a5d92'], ['Maroon', '#7b2633']],
    paint: [['White', '#eeeeea'], ['Light grey', '#bfc4c8'], ['Sky blue', '#8db6d6'], ['Olive green', '#6b7d4f'], ['Cream', '#e4d9bb'], ['Red oxide', '#8e3b29']],
    gate: [['Black', '#1c1e20'], ['Charcoal', '#41474d'], ['Grey', '#7d848a'], ['Brown', '#5b3a25'], ['Dark green', '#2c4a39'], ['White', '#ebeae6']]
  };

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function nf(x) { return Math.round(x).toLocaleString('en-US'); }
  function rs(x) { return 'Rs ' + nf(x); }
  function has(s, v) { return s.extras.indexOf(v) > -1; }
  function sum(lines) { return lines.reduce(function (a, l) { return a + l[1]; }, 0); }
  function roundTo(x) { var st = x < 200000 ? 1000 : 5000; return Math.round(x / st) * st; }
  function hex(list, name) { for (var i = 0; i < list.length; i++) if (list[i][0] === name) return list[i][1]; return list[0][1]; }
  function short(v, d) { return String(+v.toFixed(d)); }
  function lakh(x) { return x >= 1e7 ? short(x / 1e7, 2) + ' crore' : short(x / 1e5, 1) + ' lakh'; }
  function lakhRange(lo, hi) {
    var a = lakh(lo), b = lakh(hi);
    return a.split(' ')[1] === b.split(' ')[1] ? a.split(' ')[0] + ' to ' + b : a + ' to ' + b;
  }
  function openWa(text) { window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(text), '_blank', 'noopener'); }

  /* =====================================================================
     Header, menu, mega menu
     ===================================================================== */
  var hdr = $('#hdr'), burger = $('#burger'), megaItem = $('#megaItem'), megaBtn = $('#megaBtn');
  function onScroll() { hdr.classList.toggle('is-solid', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function closeMenu() {
    document.body.classList.remove('menu-open');
    burger.setAttribute('aria-expanded', 'false');
    megaItem.classList.remove('is-open');
    megaBtn.setAttribute('aria-expanded', 'false');
  }
  burger.addEventListener('click', function () {
    var open = !document.body.classList.contains('menu-open');
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
  });
  megaBtn.addEventListener('click', function () {
    var open = megaItem.classList.toggle('is-open');
    megaItem.classList.remove('no-hover');
    megaBtn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', function (e) {
    if (!megaItem.contains(e.target) && window.innerWidth > 1000) { megaItem.classList.remove('is-open'); megaBtn.setAttribute('aria-expanded', 'false'); }
  });
  megaItem.addEventListener('mouseleave', function () { megaItem.classList.remove('no-hover'); });
  $$('#menu a').forEach(function (a) {
    a.addEventListener('click', function () { megaItem.classList.add('no-hover'); closeMenu(); });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* =====================================================================
     Hero slider
     ===================================================================== */
  var slides = $$('.hero__slide'), htabs = $$('.htab'), cur = 0, timer;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function showSlide(i) {
    cur = (i + slides.length) % slides.length;
    slides.forEach(function (s, k) { s.classList.toggle('is-on', k === cur); });
    htabs.forEach(function (t, k) { t.classList.remove('is-on'); t.setAttribute('aria-selected', String(k === cur)); });
    void htabs[cur].offsetWidth; // restart the progress bar
    htabs[cur].classList.add('is-on');
    clearTimeout(timer);
    if (!still) timer = setTimeout(function () { showSlide(cur + 1); }, 6500);
  }
  htabs.forEach(function (t, k) { t.addEventListener('click', function () { showSlide(k); }); });
  if (slides.length && htabs.length) showSlide(0); // slider is only on the home page

  /* =====================================================================
     Drawing helpers (blueprint SVG, viewBox 720 x 400)
     ===================================================================== */
  function r(v) { return Math.round(v * 10) / 10; }
  function P() { // P('M', x, y, 'L', x, y) -> "M x,y L x,y"
    var s = '', n = 0;
    for (var i = 0; i < arguments.length; i++) {
      var a = arguments[i];
      if (typeof a === 'string') { s += a; n = 0; } else { n++; s += r(a) + (n % 2 ? ',' : ' '); }
    }
    return s;
  }
  function ln(x1, y1, x2, y2, c) { return '<line x1="' + r(x1) + '" y1="' + r(y1) + '" x2="' + r(x2) + '" y2="' + r(y2) + '" class="' + (c || 's') + '"/>'; }
  function rc(x, y, w, h, c, st) { return '<rect x="' + r(x) + '" y="' + r(y) + '" width="' + r(Math.max(0, w)) + '" height="' + r(Math.max(0, h)) + '" class="' + (c || 's') + '"' + (st ? ' style="' + st + '"' : '') + '/>'; }
  function pt(d, c, st) { return '<path d="' + d + '" class="' + (c || 's') + '"' + (st ? ' style="' + st + '"' : '') + '/>'; }
  function circ(x, y, rad, c, st) { return '<circle cx="' + r(x) + '" cy="' + r(y) + '" r="' + r(rad) + '" class="' + (c || 's') + '"' + (st ? ' style="' + st + '"' : '') + '/>'; }
  function tx(x, y, t, c, anchor, rot) {
    return '<text x="' + r(x) + '" y="' + r(y) + '" class="' + (c || 'dt') + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') +
      (rot ? ' transform="rotate(' + rot + ' ' + r(x) + ' ' + r(y) + ')"' : '') + '>' + t + '</text>';
  }
  function ft(v) { var f = Math.floor(v + 1e-9), i = Math.round((v - f) * 12); if (i === 12) { f++; i = 0; } return f + "'-" + i + '"'; }
  function dimH(x1, x2, y, label) {
    return ln(x1, y, x2, y, 'd') + ln(x1, y - 8, x1, y + 8, 'd') + ln(x2, y - 8, x2, y + 8, 'd') +
      ln(x1 - 4, y + 4, x1 + 4, y - 4, 'dk') + ln(x2 - 4, y + 4, x2 + 4, y - 4, 'dk') + tx((x1 + x2) / 2, y - 7, label, 'dt', 'middle');
  }
  function dimV(y1, y2, x, label) {
    var m = (y1 + y2) / 2;
    return ln(x, y1, x, y2, 'd') + ln(x - 8, y1, x + 8, y1, 'd') + ln(x - 8, y2, x + 8, y2, 'd') +
      ln(x - 4, y1 + 4, x + 4, y1 - 4, 'dk') + ln(x - 4, y2 + 4, x + 4, y2 - 4, 'dk') + tx(x - 7, m, label, 'dt', 'middle', -90);
  }
  function ground(x1, x2, y) {
    var s = ln(x1, y, x2, y, 's');
    for (var x = x1 + 4; x < x2 - 8; x += 12) s += ln(x, y + 9, x + 8, y + 1, 'h');
    return s;
  }
  function co(x, y, n, lx, ly) {
    return (lx !== undefined ? ln(x, y, lx, ly, 'ld') : '') + '<g class="co">' + circ(x, y, 9.5, '') + tx(x, y + 4, n, 'cot', 'middle') + '</g>';
  }
  var STEEL = 'fill:#1a4268';
  var CAR = 'M2,-14 L2,-25 Q3,-31 14,-33 L44,-37 L63,-52 Q68,-56 78,-56 L117,-56 Q125,-56 131,-51 L149,-37 L161,-34 Q170,-31 170,-23 L170,-14 Z';
  var CARWIN = 'M69,-39 L80,-51 L104,-51 L104,-39 Z M110,-39 L110,-51 L123,-51 L137,-39 Z';
  function car(x, y, len, flip) {
    var k = len / 170;
    var t = flip ? 'translate(' + r(x + len) + ',' + y + ') scale(' + (-k).toFixed(3) + ',' + k.toFixed(3) + ')' : 'translate(' + r(x) + ',' + y + ') scale(' + k.toFixed(3) + ')';
    return '<g class="car" transform="' + t + '"><path class="cb" d="' + CAR + '"/><path class="cw" d="' + CARWIN + '"/>' +
      '<circle class="cb" cx="38" cy="-12" r="12"/><circle class="cb" cx="134" cy="-12" r="12"/>' +
      '<circle class="cw" cx="38" cy="-12" r="4.5"/><circle class="cw" cx="134" cy="-12" r="4.5"/></g>';
  }
  var DEFS = '<defs>' +
    '<pattern id="pBrick" width="24" height="12" patternUnits="userSpaceOnUse"><path class="pl" d="M0 .5H24M0 6.5H24M6 .5V6.5M18 6.5V12"/></pattern>' +
    '<pattern id="pChain" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V11M0 0H11" style="fill:none;stroke:rgba(227,238,250,.6);stroke-width:1"/></pattern>' +
    '<pattern id="pSheet" width="8" height="10" patternUnits="userSpaceOnUse"><path class="pl" d="M.5 0V10"/></pattern>' +
    '<pattern id="pLaser" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M12 4L20 12L12 20L4 12Z" style="fill:#0f2d4a"/>' +
      '<circle cx="0" cy="0" r="3.5" style="fill:#0f2d4a"/><circle cx="24" cy="0" r="3.5" style="fill:#0f2d4a"/><circle cx="0" cy="24" r="3.5" style="fill:#0f2d4a"/><circle cx="24" cy="24" r="3.5" style="fill:#0f2d4a"/></pattern>' +
    '</defs>';
  function svg(inner) { return '<svg class="dwg" viewBox="0 0 720 400" xmlns="http://www.w3.org/2000/svg" role="img">' + DEFS + inner + '</svg>'; }

  /* ---------- 01 Tensile shed ---------- */
  function drawTensile(s) {
    var col = hex(COLORS.fabric, s.color), fab = 'fill:' + col, GY = 300, o = ground(24, 500, GY), d = s.design, k, cx, top, jy, ty;
    function column(x, t) { return rc(x - 6, t, 12, GY - t, 'sf', STEEL) + rc(x - 22, GY + 1, 44, 34, 'hid'); }
    function arm(x1, y1, x2, y2) { return pt(P('M', x1, y1 - 3, 'L', x2, y2 - 3, 'L', x2, y2 + 3, 'L', x1, y1 + 4, 'Z'), 'sf', STEEL); }

    if (d === 'cant') {
      k = 13; cx = 140; var tip = cx + 18 * k; top = GY - 12.5 * k; jy = GY - 11 * k; ty = GY - 8.5 * k;
      var mx = cx + 0.5 * (tip - cx);
      o += car(cx + 26, GY, 15 * k * 0.92, true) + column(cx, top) + arm(cx, jy, tip, ty);
      o += ln(cx, top + 3, cx + 0.62 * (tip - cx), jy + 0.62 * (ty - jy), 'th');
      o += pt(P('M', cx - 16, jy - 9, 'Q', mx, jy - 22, tip + 10, ty - 9, 'L', tip + 10, ty - 2, 'Q', mx, jy - 12, cx - 16, jy - 1, 'Z'), 'sf', fab);
      o += dimH(cx, tip, GY + 58, "18'-0\"") + dimV(top, GY, cx - 52, ft(12.5)) + dimV(ty, GY, tip + 36, ft(8.5));
      o += co(mx + 14, jy - 60, 1, mx + 14, jy - 18) + co(cx - 28, GY - 70, 2, cx - 6, GY - 70) + co(cx + 46, GY + 22, 3, cx + 22, GY + 18);
    } else if (d === 'double') {
      k = 10; cx = 270; var Lx = cx - 18 * k, Rx = cx + 18 * k, cl = 15 * k * 0.92; top = GY - 13 * k; jy = GY - 11.5 * k; ty = GY - 8.5 * k;
      o += car(Lx + 12, GY, cl, false) + car(Rx - 12 - cl, GY, cl, true) + column(cx, top) + arm(cx, jy, Lx, ty) + arm(cx, jy, Rx, ty);
      o += ln(cx, top + 3, cx - 0.62 * 18 * k, jy + 0.62 * (ty - jy), 'th') + ln(cx, top + 3, cx + 0.62 * 18 * k, jy + 0.62 * (ty - jy), 'th');
      o += pt(P('M', Lx - 8, ty - 9, 'Q', (Lx + cx) / 2, jy - 20, cx, jy - 9, 'Q', (cx + Rx) / 2, jy - 20, Rx + 8, ty - 9,
        'L', Rx + 8, ty - 2, 'Q', (cx + Rx) / 2, jy - 10, cx, jy - 1, 'Q', (Lx + cx) / 2, jy - 10, Lx - 8, ty - 2, 'Z'), 'sf', fab);
      o += dimH(Lx, cx, GY + 58, "18'-0\"") + dimH(cx, Rx, GY + 58, "18'-0\"") + dimV(top, GY, Lx - 34, ft(13)) + dimV(ty, GY, Rx + 34, ft(8.5));
      o += co((Lx + cx) / 2, jy - 58, 1, (Lx + cx) / 2, jy - 18) + co(cx + 36, top - 26, 2, cx + 6, top + 2) + co(cx + 46, GY + 22, 3, cx + 22, GY + 18);
    } else if (d === 'pyr') {
      k = 14; var a = 110, b = a + 18 * k, m = (a + b) / 2, q = 0.36 * (b - a), pk = GY - 14 * k; top = GY - 9 * k;
      o += car(m - 15 * k * 0.46, GY, 15 * k * 0.92, false) + column(a, top) + column(b, top) + rc(a, top, b - a, 7, 'sf', STEEL);
      o += ln(m, top, m, pk + 8, 'th') + ln(a, top + 3, m, pk + 10, 'th') + ln(b, top + 3, m, pk + 10, 'th');
      o += pt(P('M', a - 8, top - 2, 'Q', a + q, top - 14, m, pk, 'Q', b - q, top - 14, b + 8, top - 2,
        'L', b + 8, top + 4, 'Q', b - q, top - 6, m, pk + 8, 'Q', a + q, top - 6, a - 8, top + 4, 'Z'), 'sf', fab);
      o += circ(m, pk, 5, 'sf', STEEL);
      o += dimH(a, b, GY + 58, "18'-0\"") + dimV(pk, GY, a - 44, ft(14)) + dimV(top, GY, b + 36, ft(9));
      o += co(m - 78, pk + 4, 1, m - 44, top - 26) + co(a + 30, GY - 80, 2, a + 6, GY - 80) + co(a + 46, GY + 22, 3, a + 22, GY + 18);
    } else {
      k = 13; var wa = 110, wb = wa + 20 * k, hA = GY - 11 * k, hB = GY - 9 * k;
      o += car((wa + wb) / 2 - 15 * k * 0.46, GY, 15 * k * 0.92, false) + column(wa, hA) + column(wb, hB);
      o += pt(P('M', wa, hA + 8, 'C', wa + 90, hA - 26, wb - 110, hB + 42, wb, hB + 6), 's', 'stroke:#e3eefa;stroke-width:7') +
           pt(P('M', wa, hA + 8, 'C', wa + 90, hA - 26, wb - 110, hB + 42, wb, hB + 6), 's', 'stroke:#1a4268;stroke-width:4');
      o += pt(P('M', wa - 12, hA - 4, 'C', wa + 90, hA - 44, wb - 110, hB + 28, wb + 12, hB - 8,
        'L', wb + 12, hB - 1, 'C', wb - 110, hB + 36, wa + 90, hA - 34, wa - 12, hA + 4, 'Z'), 'sf', fab);
      o += dimH(wa, wb, GY + 58, "20'-0\"") + dimV(hA, GY, wa - 44, ft(11)) + dimV(hB, GY, wb + 36, ft(9));
      o += co(wa + 90, hA - 58, 1, wa + 90, hA - 16) + co(wa + 30, GY - 80, 2, wa + 6, GY - 80) + co(wa + 46, GY + 22, 3, wa + 22, GY + 18);
    }

    // plan of bays
    var n = s.cars, px = 534, py = 62, bw = 15, bh = 28, dbl = d === 'double';
    o += tx(px, 42, 'PLAN · ' + n + (n === 1 ? ' BAY' : ' BAYS'), 'tt');
    for (var i = 0; i < n; i++) {
      var x, y;
      if (dbl) { var blk = Math.floor(i / 20), j = i % 20; x = px + Math.floor(j / 2) * bw; y = py + blk * 68 + (j % 2) * bh; }
      else { x = px + (i % 10) * bw; y = py + Math.floor(i / 10) * (bh + 6); }
      o += rc(x, y, bw, bh, 'sf', 'fill:' + col + ';stroke-width:1');
      if (d === 'pyr' && i % 2 === 1) o += ln(x - bw, y, x + bw, y + bh, 'cor') + ln(x - bw, y + bh, x + bw, y, 'cor');
    }
    if (dbl) for (var bl = 0; bl < Math.ceil(n / 20); bl++) o += ln(px - 6, py + bl * 68 + bh, px + Math.min(10, Math.ceil(Math.min(n - bl * 20, 20) / 2)) * bw + 6, py + bl * 68 + bh, 'hid');
    o += tx(px, 300, nf(n * 162) + ' SQ FT COVERED', 'tt');
    return o;
  }

  /* ---------- 02 Office container ---------- */
  function drawContainer(s) {
    var col = hex(COLORS.paint, s.color), GY = 300, k = 13, len = +s.size, L = len * k, H = 8.5 * k;
    var two = s.size !== '10' && s.floors === '2', floors = two ? 2 : 1, stairW = two ? 96 : 0;
    var x0 = Math.round((720 - L - stairW) / 2), base = GY - 7, o = ground(16, 704, GY);
    var store = s.use === 'store', wash = s.use === 'wash';
    var doorW = store ? 6 * k : 3 * k, doorH = 7 * k, winW = wash ? 2 * k : 3 * k, winH = wash ? 1.2 * k : 3 * k;
    var want = (store ? 0 : { 10: 1, 20: 2, 40: 4 }[len]) + (has(s, 'win') ? 1 : 0), first = null;

    [x0 + 8, x0 + L - 38].concat(len === 40 ? [x0 + L / 2 - 15] : []).forEach(function (px) { o += rc(px, base, 30, 7, 'sf', STEEL); });
    for (var f = 0; f < floors; f++) {
      var y = base - (f + 1) * H, up = two && f === 1;
      o += rc(x0, y, L, H, 'sf', 'fill:' + col);
      for (var cx = x0 + 12; cx < x0 + L - 8; cx += 9) o += ln(cx, y + 7, cx, y + H - 7, 'cor');
      o += rc(x0, y, L, 6, 'sf', 'fill:rgba(0,0,0,.2)') + rc(x0, y + H - 6, L, 6, 'sf', 'fill:rgba(0,0,0,.2)');
      o += rc(x0, y, 7, H, 'sf', 'fill:rgba(0,0,0,.14)') + rc(x0 + L - 7, y, 7, H, 'sf', 'fill:rgba(0,0,0,.14)');
      var dx = up ? x0 + L - 16 - doorW : x0 + 16, dy = y + H - 6 - doorH;
      o += rc(dx, dy, doorW, doorH, 'sf', 'fill:#26313a');
      if (store) o += ln(dx + doorW / 2, dy, dx + doorW / 2, dy + doorH, 's') + ln(dx + doorW * 0.3, dy + 4, dx + doorW * 0.3, dy + doorH - 4, 'th') + ln(dx + doorW * 0.7, dy + 4, dx + doorW * 0.7, dy + doorH - 4, 'th');
      o += circ(store ? dx + doorW / 2 - 6 : dx + doorW - 7, dy + doorH * 0.52, 2.5, 'sf', 'fill:#e3eefa;stroke-width:1');
      var ws = up ? x0 + 16 : dx + doorW + 14, we = up ? dx - 14 : x0 + L - 14;
      var n = Math.max(0, Math.min(want, Math.floor((we - ws) / (winW + 12)))), gap = (we - ws - n * winW) / (n + 1);
      var wy = wash ? y + 16 : y + H * 0.3, wins = [];
      for (var i = 0; i < n; i++) {
        var wx = ws + gap + i * (winW + gap); wins.push(wx);
        o += rc(wx, wy, winW, winH, 'sf', 'fill:rgba(159,208,245,.45)');
        for (var g = 1; g < 4; g++) o += ln(wx + winW * g / 4, wy, wx + winW * g / 4, wy + winH, 'th');
      }
      if (f === 0) {
        first = { dx: dx, wins: wins };
        if (has(s, 'ac') && !store) {
          var ax = x0 + L - 56, ay = y + H - 38;
          o += rc(ax, ay, 38, 26, 'sf', 'fill:#d9dde0;stroke-width:1.2') + circ(ax + 13, ay + 13, 8, 'th') + ln(ax + 26, ay + 6, ax + 34, ay + 6, 'cor') + ln(ax + 26, ay + 12, ax + 34, ay + 12, 'cor') + ln(ax + 26, ay + 18, ax + 34, ay + 18, 'cor');
        }
      }
    }
    var roofY = base - floors * H;
    if (has(s, 'solar')) {
      var np = Math.min(4, Math.floor((L - 20) / 56));
      for (var p = 0; p < np; p++) {
        var sx = x0 + 14 + p * 56;
        o += pt(P('M', sx, roofY - 5, 'L', sx + 46, roofY - 19, 'L', sx + 48, roofY - 14, 'L', sx + 2, roofY, 'Z'), 'sf', 'fill:#1d4f7a;stroke-width:1.2') + ln(sx + 40, roofY - 15, sx + 40, roofY, 'th');
      }
    }
    if (two) {
      var s0 = x0 + L + stairW - 6, s1 = x0 + L + 4, y1 = base - H, steps = 10, ddx = (s0 - s1) / steps, ddy = (GY - y1) / steps, dd = 'M' + r(s0) + ',' + GY;
      for (var st = 0; st < steps; st++) dd += ' L' + r(s0 - st * ddx) + ',' + r(GY - (st + 1) * ddy) + ' L' + r(s0 - (st + 1) * ddx) + ',' + r(GY - (st + 1) * ddy);
      o += pt(dd, 's') + ln(s0 + 5, GY, s1 + 5, y1 + 2, 'th');
      o += ln(s0 + 2, GY - 34, s1 + 2, y1 - 34, 's') + ln(s0 + 2, GY - 34, s0 + 2, GY, 'th') + ln(s1 + 2, y1 - 34, s1 + 2, y1, 'th');
      o += rc(x0 + L, y1 - 3, 10, 4, 'sf', STEEL);
    }
    o += dimH(x0, x0 + L, GY + 48, ft(len)) + dimV(roofY, GY, x0 - 30, ft(8.5 * floors + 0.5));
    var c1 = x0 + L * 0.5 + (len === 10 ? 0 : 24);
    o += co(c1, roofY - 34, 1, c1, roofY + 2) + co(first.dx + doorW / 2, GY + 24, 2, first.dx + doorW / 2, GY - 9);
    if (first.wins.length) o += co(first.wins[0] + winW / 2, GY + 24, 3, first.wins[0] + winW / 2, GY - 9);
    else o += co(x0 + L * 0.72, GY + 24, 3, x0 + L * 0.72, GY - 9);
    return o;
  }

  /* ---------- 03 Razor wire / fencing ---------- */
  function drawFence(s) {
    var GY = 300, k = 18, W = 30 * k, x0 = 96, x1 = x0 + W, o = ground(24, 696, GY);
    var t = s.type, coil = t === 'razor' || t === 'chainrazor', chain = t === 'chain' || t === 'chainrazor', wall = !chain && s.mount === 'wall';
    var H = (chain ? +s.height : (wall ? 7 : 6)) * k, top = GY - H, sp = chain ? 10 : 7.5, posts = [], wb, topY, p;
    for (p = 0; p <= 30.01; p += sp) posts.push(x0 + p * k);

    if (wall) {
      o += rc(x0, top, W, H, 'sf', 'fill:url(#pBrick)') + rc(x0 - 5, top - 7, W + 10, 7, 'sf', STEEL);
      wb = top - 7;
      posts.forEach(function (px) { o += ln(px, wb, px, wb - 1.3 * k, 's') + ln(px, wb - 1.3 * k, px - 9, wb - 2.5 * k, 's') + ln(px, wb - 1.3 * k, px + 9, wb - 2.5 * k, 's'); });
    } else {
      if (chain) o += rc(x0, top + 6, W, H - 12, 'sf', 'fill:url(#pChain);stroke-width:1') + ln(x0, GY - 6, x1, GY - 6, 's');
      else if (t !== 'barbed') [0.15, 0.5, 0.85].forEach(function (m) { o += ln(x0, GY - m * H, x1, GY - m * H, 'th'); });
      posts.forEach(function (px) { o += rc(px - 4, top, 8, H, 'sf', STEEL) + rc(px - 13, GY + 1, 26, 30, 'hid'); });
      if (chain) o += rc(x0, top, W, 5, 'sf', STEEL);
      wb = top;
    }

    if (coil || t === 'flat') {
      var R = coil ? (+s.coil / 1000 * 3.28 * k / 2) : 15;
      var cy = wall ? wb - 1.3 * k - R * 0.5 : wb - R - 2, x;
      if (t === 'flat') for (x = x0 + R; x <= x1 - R + 0.1; x += R * 1.15) o += circ(x, cy, R, 'coil');
      else for (x = x0; x <= x1 + 0.1; x += R * 0.5) o += '<ellipse class="coil" cx="' + r(x) + '" cy="' + r(cy) + '" rx="' + r(R * 0.6) + '" ry="' + r(R) + '"/>';
      topY = cy - R;
    } else if (t === 'barbed') {
      var lines = wall ? [0.45, 0.9, 1.35, 1.8, 2.25].map(function (m) { return wb - m * k; }) : [0.15, 0.36, 0.57, 0.78, 0.97].map(function (m) { return GY - m * H; });
      lines.forEach(function (yy) {
        o += ln(x0, yy, x1, yy, 's');
        for (var bx = x0 + 10; bx < x1; bx += 22) o += ln(bx - 3, yy - 3, bx + 3, yy + 3, 'th') + ln(bx - 3, yy + 3, bx + 3, yy - 3, 'th');
      });
      topY = Math.min.apply(null, lines) - 4;
    } else topY = top;

    o += dimH(x0, x1, GY + 52, "30'-0\" TYPICAL") + dimV(topY, GY, x0 - 34, ft((GY - topY) / k));
    o += tx(704, 34, nf(s.len) + ' RFT TOTAL', 'tt', 'end');
    var c1 = x0 + W * 0.36;
    o += co(c1, topY - 26, 1, c1, topY + 2) + co(x1 + 32, GY - H * 0.5, 2, x1 + 2, GY - H * 0.5);
    o += wall ? co(posts[1] + 28, wb - 0.7 * k, 3, posts[1] + 3, wb - 0.7 * k) : co(posts[1] + 30, GY + 24, 3, posts[1] + 13, GY + 16);
    return o;
  }

  /* ---------- 04 Industrial shed ---------- */
  function drawShed(s) {
    var w = +s.w, l = +s.l, h = +s.h, peb = s.frame === 'peb', slope = peb ? 0.1 : 0.2, rise = w / 2 * slope, GY = 300;
    var k = Math.min(440 / w, 215 / (h + rise + 1.5)), W = w * k, Hh = h * k, R = rise * k;
    var x0 = 60 + (440 - W) / 2, x1 = x0 + W, mid = x0 + W / 2, ey = GY - Hh, ry = ey - R, o = ground(24, 530, GY);
    function topY(x) { return ey - R * (1 - Math.abs(x - mid) / (W / 2)); }

    if (s.sides === 'full') o += pt(P('M', x0, GY, 'L', x0, ey, 'L', mid, ry, 'L', x1, ey, 'L', x1, GY, 'Z'), 'sf', 'fill:url(#pSheet);stroke-width:1');
    else if (s.sides === 'half') o += rc(x0, GY - Hh * 0.5, W, Hh * 0.5, 'sf', 'fill:url(#pSheet);stroke-width:1');
    if (has(s, 'shutter')) {
      var sw = Math.min(14 * k, W * 0.5), sh = Math.min(16, h - 2) * k;
      o += rc(mid - sw / 2, GY - sh, sw, sh, 'sf', 'fill:#16314d');
      for (var yy = GY - sh + 5; yy < GY; yy += 5) o += ln(mid - sw / 2, yy, mid + sw / 2, yy, 'th');
    }
    if (peb) {
      o += pt(P('M', x0 - 5, GY, 'L', x0 + 5, GY, 'L', x0 + 9, ey + 14, 'L', x0 - 5, ey, 'Z'), 'sf', STEEL);
      o += pt(P('M', x1 + 5, GY, 'L', x1 - 5, GY, 'L', x1 - 9, ey + 14, 'L', x1 + 5, ey, 'Z'), 'sf', STEEL);
      o += pt(P('M', x0 - 5, ey - 1, 'L', mid, ry - 1, 'L', mid, ry + 9, 'L', x0 + 9, ey + 16, 'L', x0 - 5, ey + 5, 'Z'), 'sf', STEEL);
      o += pt(P('M', x1 + 5, ey - 1, 'L', mid, ry - 1, 'L', mid, ry + 9, 'L', x1 - 9, ey + 16, 'L', x1 + 5, ey + 5, 'Z'), 'sf', STEEL);
    } else {
      o += rc(x0 - 5, ey, 10, Hh, 'sf', STEEL) + rc(x1 - 5, ey, 10, Hh, 'sf', STEEL);
      o += ln(x0, ey, mid, ry, 's') + ln(mid, ry, x1, ey, 's') + ln(x0, ey, x1, ey, 's');
      var np = Math.max(4, Math.round(w / 8)); if (np % 2) np++;
      for (var i = 0; i < np; i++) {
        var xa = x0 + W * i / np, xb = x0 + W * (i + 1) / np;
        if (i + 1 < np) o += ln(xb, ey, xb, topY(xb), 'th');
        o += xb <= mid + 0.1 ? ln(xa, topY(xa), xb, ey, 'th') : ln(xa, ey, xb, topY(xb), 'th');
      }
    }
    var rw = s.roof === 'single' ? 3 : 7, ov = 12, oy = ov * R / (W / 2), lift = rw / 2 + 2;
    var roof = P('M', x0 - ov, ey + oy - lift, 'L', mid, ry - lift, 'L', x1 + ov, ey + oy - lift);
    o += pt(roof, 's', 'stroke:#e3eefa;stroke-width:' + rw);
    if (rw > 3) o += pt(roof, 's', 'stroke:#0f2d4a;stroke-width:3');
    if (has(s, 'vent')) o += pt(P('M', mid - 9, ry - lift - 2, 'Q', mid, ry - lift - 24, mid + 9, ry - lift - 2, 'Z'), 'sf', STEEL) + ln(mid, ry - lift - 13, mid, ry - lift - 22, 's');
    o += rc(x0 - 18, GY + 1, 36, 30, 'hid') + rc(x1 - 18, GY + 1, 36, 30, 'hid');
    o += dimH(x0, x1, GY + 54, ft(w)) + dimV(ey, GY, x0 - 30, ft(h)) + dimV(ry, GY, x1 + 30, ft(h + rise));

    var pk = Math.min(150 / l, 96 / w), PW = l * pk, PH = w * pk, PX = 548, PY = 62;
    o += tx(PX, 44, 'PLAN', 'tt') + rc(PX, PY, PW, PH, 'sf', 'fill:rgba(227,36,43,.2);stroke-width:1.2');
    for (var bx = 20; bx < l; bx += 20) o += ln(PX + bx * pk, PY, PX + bx * pk, PY + PH, 'th');
    o += tx(PX, PY + PH + 20, l + "' × " + w + "'", 'tt') + tx(PX, PY + PH + 38, nf(w * l) + ' SQ FT', 'tt');

    var rx = x0 + W * 0.28, rv = topY(rx) - lift - 4;
    o += co(rx, rv - 30, 1, rx, rv) + co(x0 + 32, ey + 46, 2, x0 + 6, ey + 46) + co(x1 - 36, GY - 26, 3);
    return o;
  }

  /* ---------- 05 Main gate ---------- */
  function drawGate(s) {
    var w = +s.w, h = +s.h, GY = 300, slide = s.type === 'sliding', ss = s.metal === 'ss';
    var col = ss ? '#c9d1d8' : hex(COLORS.gate, s.color);
    var k = Math.min((slide ? 270 : 420) / w, 210 / (h + 1)), W = w * k, H = h * k, Pw = Math.max(16, 2 * k);
    var x0 = slide ? 100 : (720 - W) / 2, x1 = x0 + W, top = GY - H, cap = top - 0.8 * k, o = ground(24, 700, GY);

    o += rc(x0 - Pw, cap, Pw, GY - cap, 'sf', 'fill:url(#pBrick)') + rc(x1, cap, Pw, GY - cap, 'sf', 'fill:url(#pBrick)');
    o += rc(x0 - Pw - 3, cap - 6, Pw + 6, 6, 'sf', STEEL) + rc(x1 - 3, cap - 6, Pw + 6, 6, 'sf', STEEL);
    var gy = top + 3, gh = H - 9;
    var leaves = slide ? [[x0 + 2, W - 4]] : [[x0 + 2, W / 2 - 4], [x0 + W / 2 + 2, W / 2 - 4]];
    if (slide) {
      o += rc(x1 + Pw + 2, gy, W - 4, gh, 'hid') + ln(x0 - 6, GY - 1.5, x1 + Pw + W, GY - 1.5, 's');
      o += tx(x1 + Pw + W / 2, gy + gh / 2 + 4, 'OPEN POSITION', 'tt', 'middle');
    }
    leaves.forEach(function (lf, li) {
      var lx = lf[0], lw = lf[1];
      if (s.design === 'bars') {
        o += rc(lx, gy, lw, gh, 'sf', 'fill:rgba(159,208,245,.14);stroke-width:1');
        var step = Math.max(7, 0.42 * k);
        for (var bx = lx + step; bx < lx + lw - 3; bx += step) o += ln(bx, gy + 2, bx, gy + gh - 2, 's').replace('class="s"', 'class="s" style="stroke:' + col + ';stroke-width:3"');
        [0.16, 0.84].forEach(function (m) { o += rc(lx, gy + gh * m - 3, lw, 6, 'sf', 'fill:' + col + ';stroke-width:1'); });
      } else {
        o += rc(lx, gy, lw, gh, 'sf', 'fill:' + col + ';stroke-width:1.2');
        if (s.design === 'sheet') for (var ry = gy + k; ry < gy + gh - 4; ry += k) o += ln(lx + 4, ry, lx + lw - 4, ry, 'th') + ln(lx + 4, ry + 2, lx + lw - 4, ry + 2, 'cor');
        else o += rc(lx + 9, gy + 9, lw - 18, gh - 18, 'sf', 'fill:url(#pLaser);stroke:none');
      }
      o += rc(lx, gy, lw, gh, 'sf', 'fill:none;stroke:' + col + ';stroke-width:4') + rc(lx - 2, gy - 2, lw + 4, gh + 4, 'th');
      if (!slide) {
        var hx = li === 0 ? lx : lx + lw, fx = li === 0 ? lx + lw : lx;
        o += ln(fx, gy, hx, gy + gh / 2, 'hid') + ln(fx, gy + gh, hx, gy + gh / 2, 'hid');
        o += rc(hx - 3, gy + gh * 0.18, 6, 12, 'sf', STEEL) + rc(hx - 3, gy + gh * 0.78, 6, 12, 'sf', STEEL);
      } else {
        o += circ(lx + 18, GY - 6, 5, 'sf', STEEL) + circ(lx + lw - 18, GY - 6, 5, 'sf', STEEL);
      }
    });
    if (has(s, 'wicket')) {
      var ww = 3 * k, wh = Math.min(6.5 * k, gh - 12), wx = leaves[0][0] + Math.min(leaves[0][1] * 0.18, 30);
      o += rc(wx, gy + gh - wh - 4, ww, wh, 'sf', 'fill:none;stroke:#ff6166;stroke-width:1.5;stroke-dasharray:4 3') + circ(wx + ww - 7, gy + gh - wh / 2 - 4, 2.5, 'sf', 'fill:#ff6166;stroke:none');
    }
    if (has(s, 'motor')) o += rc(x0 + 6, GY - 22, 28, 18, 'sf', STEEL) + tx(x0 + 20, GY - 9, 'M', 'tt', 'middle');
    if (has(s, 'sensor')) o += rc(x0 - 7, GY - 2 * k - 6, 5, 12, 'sf', 'fill:#ff6166;stroke:none') + rc(x1 + 2, GY - 2 * k - 6, 5, 12, 'sf', 'fill:#ff6166;stroke:none');
    o += dimH(x0, x1, GY + 50, ft(w)) + dimV(gy, GY, x0 - Pw - 26, ft(h));
    var c1 = x0 + W * 0.22;
    o += co(c1, cap - 30, 1, c1, gy + 4) + co(x0 - Pw / 2, cap - 34, 2, x0 - Pw / 2, cap - 7) + co(x1 - 26, GY + 24, 3, x1 - 26, GY - 4);
    return o;
  }

  /* =====================================================================
     Calculator definitions
     ===================================================================== */
  function lab(cfg, id, v) {
    var f = cfg.fields.filter(function (x) { return x.id === id; })[0];
    var o = f && f.opts && f.opts.filter(function (x) { return x.v === v; })[0];
    return o ? o.t : String(v);
  }
  var T = RATES.tensile, C = RATES.container, F = RATES.fence, S = RATES.shed, G = RATES.gate;

  var CALC = {
    tensile: {
      name: 'Tensile Parking Shade', dwg: 'TS-01', view: 'Side elevation', form: 'Tensile / Parking Shade',
      init: { design: 'cant', cars: 4, fabric: 'pvc', frame: 'powder', color: 'White', extras: ['gutter'] },
      fields: [
        { id: 'design', type: 'seg', label: 'Shade style', opts: [{ v: 'cant', t: 'Single cantilever', s: 'posts on one side' }, { v: 'double', t: 'Double cantilever', s: 'two rows of cars' }, { v: 'pyr', t: 'Cone / pyramid', s: 'one centre pole' }, { v: 'wave', t: 'Wave', s: 'curved roof' }] },
        { id: 'cars', type: 'range', label: 'How many cars?', min: 1, max: 60, step: 1, fmt: function (v) { return v + (+v === 1 ? ' car' : ' cars'); } },
        { id: 'fabric', type: 'seg', label: 'Fabric', help: 'Better fabric lasts longer and has a longer warranty.', opts: [{ v: 'hdpe', t: 'HDPE shade net', s: 'Basic · 3 yr warranty' }, { v: 'pvc', t: 'PVC 650 gsm', s: 'Standard · 5 yr warranty' }, { v: 'pvdf', t: 'PVDF 900 gsm', s: 'Premium · 10 yr warranty' }] },
        { id: 'frame', type: 'seg', label: 'Steel finish', opts: [{ v: 'enamel', t: 'Enamel paint', s: 'basic' }, { v: 'powder', t: 'Powder coated', s: 'lasts longer' }, { v: 'galv', t: 'Hot-dip galvanized', s: 'best against rust' }] },
        { id: 'color', type: 'swatch', label: 'Fabric colour', opts: COLORS.fabric },
        { id: 'extras', type: 'check', label: 'Extras (optional)', opts: [
          { v: 'led', t: 'LED lights under the shed', p: rs(T.led) + ' / car' },
          { v: 'gutter', t: 'Rain gutter and down pipes', p: rs(T.gutter) + ' / ft' },
          { v: 'out', t: 'Site outside Lahore / Islamabad', p: 'transport + stay' }] }
      ],
      calc: function (s) {
        var area = s.cars * 162, k = T.design[s.design] * (area < 400 ? 1.15 : 1), L = [];
        L.push([lab(this, 'fabric', s.fabric) + ' fabric, ' + nf(area) + ' sq ft', area * T.fabric[s.fabric] * k]);
        L.push(['Steel frame, ' + lab(this, 'frame', s.frame).toLowerCase(), area * T.frame[s.frame] * k]);
        L.push(['Footings, anchor bolts and fixing', area * T.footingPerSqft + T.footingFixed]);
        if (has(s, 'led')) L.push(['LED lights, ' + s.cars + ' points', s.cars * T.led]);
        if (has(s, 'gutter')) { var g = (s.design === 'double' ? 2 * Math.ceil(s.cars / 2) : s.cars) * 9; L.push(['Rain gutter and down pipes, ' + g + ' ft', g * T.gutter]); }
        if (has(s, 'out')) L.push(['Transport and team stay', T.outstation + sum(L) * 0.03]);
        L.push(['Site survey and design drawing', 0]);
        var t = sum(L);
        return {
          lines: L,
          meta: ['Covered ' + nf(area) + ' sq ft', '≈ ' + rs(Math.round(t / area / 10) * 10) + ' per sq ft', 'Fabric warranty ' + { hdpe: 3, pvc: 5, pvdf: 10 }[s.fabric] + ' yrs'],
          notes: [lab(this, 'fabric', s.fabric) + ' fabric, ' + s.color, 'MS pipe column, ' + lab(this, 'frame', s.frame).toLowerCase(), "RCC footing 3' × 3' × 4'"],
          note: 'Includes fabrication, delivery and installation.' + (s.design === 'double' ? ' Double cantilever covers two rows of cars from one line of columns.' : '')
        };
      },
      draw: drawTensile
    },

    container: {
      name: 'Office Container', dwg: 'OC-02', view: 'Side elevation', form: 'Office Container',
      init: { mode: 'buy', size: '20', use: 'office', floors: '1', insul: 'thermo', finish: 'standard', color: 'White', extras: ['ac'] },
      fields: [
        { id: 'mode', type: 'seg', label: 'Buy or rent?', opts: [{ v: 'buy', t: 'Buy' }, { v: 'rent', t: 'Rent monthly' }] },
        { id: 'size', type: 'seg', label: 'Size', opts: [{ v: '10', t: '10 ft', s: 'guard cabin' }, { v: '20', t: '20 ft', s: '8 × 20 ft' }, { v: '40', t: '40 ft', s: '8 × 40 ft' }] },
        { id: 'use', type: 'seg', label: 'What is it for?', opts: [{ v: 'office', t: 'Site office' }, { v: 'guard', t: 'Guard room' }, { v: 'store', t: 'Store' }, { v: 'wash', t: 'Washroom block' }, { v: 'bunk', t: 'Labour camp' }] },
        { id: 'floors', type: 'seg', label: 'Floors', when: function (s) { return s.size !== '10'; }, opts: [{ v: '1', t: 'Single' }, { v: '2', t: 'Double, with stairs' }] },
        { id: 'insul', type: 'seg', label: 'Heat insulation', help: 'Keeps the inside cooler in summer.', opts: [{ v: 'none', t: 'None' }, { v: 'thermo', t: 'Thermopore 2"', s: 'standard' }, { v: 'rock', t: 'Rockwool 50 mm', s: 'best for heat' }] },
        { id: 'finish', type: 'seg', label: 'Inside finish', when: function (s) { return s.use !== 'store'; }, opts: [{ v: 'basic', t: 'Basic', s: 'paint only' }, { v: 'standard', t: 'Standard', s: 'panels, ceiling, tiles' }, { v: 'exec', t: 'Executive', s: 'wood finish, lights' }] },
        { id: 'color', type: 'swatch', label: 'Outside colour', opts: COLORS.paint },
        { id: 'extras', type: 'check', label: 'Extras (optional)', opts: [
          { v: 'ac', t: 'Split AC fitting and wiring', p: rs(C.ac) },
          { v: 'wc', t: 'Attached washroom', p: rs(C.wc) },
          { v: 'win', t: 'Extra window with grill', p: rs(C.win) },
          { v: 'solar', t: 'Solar system 1.5 kW', p: rs(C.solar) }] }
      ],
      calc: function (s) {
        var len = +s.size, two = s.size !== '10' && s.floors === '2', fl = two ? 2 : 1, L = [], use = lab(this, 'use', s.use).toLowerCase();
        L.push([len + ' ft ' + use + (two ? ', 2 units stacked' : ''), C.base[len] * C.use[s.use] * fl]);
        if (s.insul !== 'none') L.push([lab(this, 'insul', s.insul) + ' insulation', len * C.insul[s.insul] * fl]);
        if (s.use !== 'store' && s.finish !== 'basic') L.push([lab(this, 'finish', s.finish) + ' inside finish', len * C.finish[s.finish] * fl]);
        if (two) L.push(['Steel staircase and railing', C.stairs]);
        if (has(s, 'ac')) L.push(['Split AC fitting and wiring' + (two ? ' × 2' : ''), C.ac * fl]);
        if (has(s, 'wc')) L.push(['Attached washroom', C.wc]);
        if (has(s, 'win')) L.push(['Extra window with grill' + (two ? ' × 2' : ''), C.win * fl]);
        if (has(s, 'solar')) L.push(['Solar system 1.5 kW', C.solar]);
        var store = s.use === 'store', wins = (store ? 0 : { 10: 1, 20: 2, 40: 4 }[len]) + (has(s, 'win') ? 1 : 0);
        var res = {
          meta: [nf(len * 8 * fl) + ' sq ft' + (two ? ' on 2 floors' : ''), 'Ready in ' + (len === 40 || two ? '15 to 20' : '10 to 15') + ' working days'],
          notes: ['Walls and roof: ' + (s.insul === 'none' ? 'no insulation' : lab(this, 'insul', s.insul)) + ', ' + s.color,
                  store ? 'Double steel door, 6 ft' : 'Steel door 3 × 7 ft with lock',
                  wins ? wins + (wins === 1 ? ' window' : ' windows') + (s.use === 'wash' ? ' with exhaust' : ', 3 × 3 ft with grill') : 'Plain store, no windows']
        };
        if (s.mode === 'rent') {
          res.lines = [['Rent, ' + len + ' ft ' + use + (two ? ' × 2' : ''), sum(L) * C.rentPerMonth]];
          res.monthly = true;
          res.sub = 'Minimum 3 months. Delivery and pickup ' + rs(C.delivery * fl * 2) + ' once.';
          res.note = 'Security deposit of 2 months rent, refunded when the container comes back.';
        } else {
          L.push(['Delivery and crane, within city', C.delivery * fl]);
          res.lines = L;
          res.note = 'Made in our workshop and placed on site by crane. Ground should be level and firm.';
        }
        return res;
      },
      draw: drawContainer
    },

    fence: {
      name: 'Razor Wire & Fencing', dwg: 'RW-03', view: 'Boundary elevation', form: 'Razor Wire & Fencing',
      init: { type: 'razor', len: 400, coil: '600', height: '7', mount: 'wall', extras: [] },
      fields: [
        { id: 'type', type: 'seg', label: 'What type?', opts: [{ v: 'razor', t: 'Razor wire coil', s: 'round coils' }, { v: 'flat', t: 'Flat razor wire', s: 'neat, flat look' }, { v: 'barbed', t: 'Barbed wire' }, { v: 'chain', t: 'Chain link fence' }, { v: 'chainrazor', t: 'Chain link + razor' }] },
        { id: 'len', type: 'range', label: 'Boundary length', help: 'Total length of the wall or fence line in feet.', min: 50, max: 5000, step: 50, fmt: function (v) { return nf(v) + ' ft'; } },
        { id: 'coil', type: 'seg', label: 'Coil size', pre: 'Coil', when: function (s) { return s.type === 'razor' || s.type === 'chainrazor'; }, opts: [{ v: '450', t: '450 mm', s: 'small' }, { v: '600', t: '600 mm', s: 'medium' }, { v: '900', t: '900 mm', s: 'large' }] },
        { id: 'height', type: 'seg', label: 'Fence height', pre: 'Height', when: function (s) { return s.type === 'chain' || s.type === 'chainrazor'; }, opts: [{ v: '5', t: '5 ft' }, { v: '6', t: '6 ft' }, { v: '7', t: '7 ft' }, { v: '8', t: '8 ft' }] },
        { id: 'mount', type: 'seg', label: 'Where will it go?', when: function (s) { return s.type === 'razor' || s.type === 'flat' || s.type === 'barbed'; }, opts: [{ v: 'wall', t: 'On top of a wall' }, { v: 'posts', t: 'New posts in the ground' }] },
        { id: 'extras', type: 'check', label: 'Extras (optional)', opts: [
          { v: 'pgate', t: 'Pedestrian gate 4 ft', p: rs(F.pgate) },
          { v: 'vgate', t: 'Vehicle gate 14 ft', p: rs(F.vgate) },
          { v: 'signs', t: 'Warning boards every 100 ft', p: rs(F.sign) + ' each' }] }
      ],
      calc: function (s) {
        var t = s.type, len = +s.len, chain = t === 'chain' || t === 'chainrazor', wall = !chain && s.mount === 'wall', L = [];
        if (t === 'razor') L.push(['Concertina razor wire ' + s.coil + ' mm, ' + nf(len) + ' ft', len * F.coil[s.coil]]);
        if (t === 'flat') L.push(['Flat razor wire, ' + nf(len) + ' ft', len * F.flat]);
        if (t === 'barbed') L.push(['Barbed wire, 5 lines, ' + nf(len) + ' ft', len * F.barbed]);
        if (chain) L.push(['Chain link ' + s.height + ' ft with GI posts, ' + nf(len) + ' ft', len * F.chain[s.height]]);
        if (t === 'chainrazor') L.push(['Razor coil ' + s.coil + ' mm on top', len * F.coil[s.coil] * 0.85]);
        if (!chain) L.push([wall ? 'Y-brackets on wall, every 7.5 ft' : 'GI posts in RCC, every 7.5 ft', len * (wall ? F.wall : F.posts)]);
        L.push(['Labour and fixing', len * (chain ? F.labourChain : F.labour)]);
        if (has(s, 'pgate')) L.push(['Pedestrian gate 4 ft', F.pgate]);
        if (has(s, 'vgate')) L.push(['Vehicle gate 14 ft', F.vgate]);
        if (has(s, 'signs')) { var ns = Math.max(1, Math.ceil(len / 100)); L.push(['Warning boards × ' + ns, ns * F.sign]); }
        var sub = sum(L);
        if (sub < F.minimum) L.push(['Minimum job charge', F.minimum - sub]);
        L.push(['Site measurement', 0]);
        var days = Math.max(1, Math.ceil(len / (chain ? 250 : 600))), notes;
        if (chain) notes = [t === 'chainrazor' ? 'Razor coil ' + s.coil + ' mm on brackets' : 'Top rail, 1.5" GI pipe', 'Chain link ' + s.height + ' ft, 10 gauge galvanized', 'GI posts every 10 ft in RCC'];
        else notes = [{ razor: 'Concertina razor wire ' + s.coil + ' mm', flat: 'Flat razor wire 450 mm', barbed: 'Barbed wire, 5 lines' }[t] + ', galvanized',
          wall ? 'Existing boundary wall' : 'Tension wires between posts', wall ? 'Y-brackets every 7.5 ft, anchor bolts' : 'GI posts every 7.5 ft in RCC'];
        return {
          lines: L,
          meta: ['≈ ' + rs(sum(L) / len) + ' per running ft', 'Work time about ' + days + (days === 1 ? ' day' : ' days')],
          notes: notes,
          note: 'We measure the boundary before the final quote. Gates and boards can be added later.'
        };
      },
      draw: drawFence
    },

    shed: {
      name: 'PEB / Industrial Shed', dwg: 'IS-04', view: 'Gable end elevation', form: 'PEB / Industrial Shed',
      init: { w: 60, l: 120, h: '20', frame: 'peb', roof: 'single', sides: 'full', extras: ['vent', 'gutter'] },
      fields: [
        { id: 'w', type: 'range', label: 'Width', pre: 'Width', help: 'Inside width, with no columns in between.', min: 30, max: 150, step: 5, fmt: function (v) { return v + ' ft'; } },
        { id: 'l', type: 'range', label: 'Length', pre: 'Length', min: 40, max: 400, step: 10, fmt: function (v) { return v + ' ft'; } },
        { id: 'h', type: 'seg', label: 'Height at the sides', pre: 'Height', opts: [{ v: '16', t: '16 ft' }, { v: '20', t: '20 ft' }, { v: '25', t: '25 ft' }, { v: '30', t: '30 ft' }] },
        { id: 'frame', type: 'seg', label: 'Steel structure', opts: [{ v: 'truss', t: 'Truss', s: 'lighter, up to 80 ft wide' }, { v: 'peb', t: 'PEB', s: 'heavy I-beam frames' }] },
        { id: 'roof', type: 'seg', label: 'Roof', opts: [{ v: 'single', t: 'Colour sheet', s: 'standard' }, { v: 'eps', t: 'EPS sandwich panel', s: 'cooler inside' }, { v: 'pu', t: 'PU sandwich panel', s: 'coolest, for cold stores' }] },
        { id: 'sides', type: 'seg', label: 'Side walls', opts: [{ v: 'open', t: 'Open sides' }, { v: 'half', t: 'Half covered' }, { v: 'full', t: 'Fully covered' }] },
        { id: 'extras', type: 'check', label: 'Extras (optional)', opts: [
          { v: 'vent', t: 'Turbo ventilators', p: '1 per 1,000 sq ft' },
          { v: 'sky', t: 'Skylight sheets', p: '10% of roof' },
          { v: 'gutter', t: 'Gutters and down pipes', p: rs(S.gutter) + ' / ft' },
          { v: 'shutter', t: 'Rolling shutter 14 × 16 ft', p: rs(S.shutter) }] }
      ],
      calc: function (s) {
        var w = +s.w, l = +s.l, h = +s.h, area = w * l, peb = s.frame === 'peb', wide = !peb && w > 80, L = [];
        L.push([(peb ? 'PEB' : 'Truss') + ' steel structure, ' + nf(area) + ' sq ft', area * S.frame[s.frame] * S.height[h] * (wide ? 1.14 : 1)]);
        L.push([lab(this, 'roof', s.roof) + ' roofing', area * 1.03 * S.roof[s.roof]]);
        if (s.sides !== 'open') { var wa = 2 * (w + l) * h * (s.sides === 'full' ? 1 : 0.5); L.push([lab(this, 'sides', s.sides) + ', ' + nf(wa) + ' sq ft', wa * S.cladding]); }
        if (has(s, 'vent')) { var nv = Math.ceil(area / 1000); L.push(['Turbo ventilators × ' + nv, nv * S.vent]); }
        if (has(s, 'sky')) L.push(['Skylight sheets', area * 0.1 * S.sky]);
        if (has(s, 'gutter')) L.push(['Gutters and down pipes, ' + 2 * l + ' ft', 2 * l * S.gutter]);
        if (has(s, 'shutter')) L.push(['Rolling shutter 14 × 16 ft', S.shutter]);
        L.push(['Structural design and drawings', 0]);
        var t = sum(L), weeks = Math.round(4 + area / 4000);
        return {
          lines: L,
          meta: ['Covered ' + nf(area) + ' sq ft', '≈ ' + rs(Math.round(t / area / 10) * 10) + ' per sq ft', 'About ' + Math.min(weeks, 16) + ' weeks'],
          notes: [lab(this, 'roof', s.roof) + ' roofing on Z-purlins', (peb ? 'PEB tapered I-frame' : 'Angle iron truss') + ', ' + (peb ? '1:10' : '1:5') + ' roof slope', s.sides === 'open' ? 'Open sides' : lab(this, 'sides', s.sides) + ', colour sheet'],
          note: (wide ? 'For spans above 80 ft a truss gets heavy and costly. PEB is usually better here. ' : '') + 'Civil work (foundations and floor) is not included.'
        };
      },
      draw: drawShed
    },

    gate: {
      name: 'Main Gate', dwg: 'MG-05', view: 'Front elevation', form: 'Main Gate / Fabrication',
      init: { type: 'swing', w: 14, h: 8, design: 'sheet', metal: 'ms', finish: 'powder', color: 'Charcoal', extras: [] },
      fields: [
        { id: 'type', type: 'seg', label: 'How does it open?', opts: [{ v: 'swing', t: 'Swing', s: '2 doors open inwards' }, { v: 'sliding', t: 'Sliding', s: 'slides to one side' }] },
        { id: 'w', type: 'range', label: 'Width', pre: 'Width', min: 8, max: 24, step: 1, fmt: function (v) { return v + ' ft'; } },
        { id: 'h', type: 'range', label: 'Height', pre: 'Height', min: 6, max: 12, step: 0.5, fmt: function (v) { return v + ' ft'; } },
        { id: 'design', type: 'seg', label: 'Design', opts: [{ v: 'bars', t: 'Pipe and bars', s: 'see-through' }, { v: 'sheet', t: 'Solid sheet', s: 'full privacy' }, { v: 'laser', t: 'Laser-cut pattern', s: 'decorative' }] },
        { id: 'metal', type: 'seg', label: 'Metal', opts: [{ v: 'ms', t: 'Mild steel', s: 'standard' }, { v: 'gi', t: 'Galvanized', s: 'rust resistant' }, { v: 'ss', t: 'Stainless steel', s: 'no paint needed' }] },
        { id: 'finish', type: 'seg', label: 'Paint', when: function (s) { return s.metal !== 'ss'; }, opts: [{ v: 'enamel', t: 'Enamel paint' }, { v: 'powder', t: 'Powder coat' }, { v: 'duco', t: 'Car paint (Duco)' }] },
        { id: 'color', type: 'swatch', label: 'Colour', when: function (s) { return s.metal !== 'ss'; }, opts: COLORS.gate },
        { id: 'extras', type: 'check', label: 'Extras (optional)', opts: [
          { v: 'motor', t: 'Automatic motor, 2 remotes', p: 'from ' + rs(G.motor.sliding) },
          { v: 'wicket', t: 'Wicket door for people', p: rs(G.wicket) },
          { v: 'sensor', t: 'Safety sensors', p: rs(G.sensor) }] }
      ],
      calc: function (s) {
        var w = +s.w, h = +s.h, a = w * h, ss = s.metal === 'ss', slide = s.type === 'sliding', L = [];
        L.push([lab(this, 'design', s.design) + ', ' + lab(this, 'metal', s.metal).toLowerCase() + ', ' + nf(a) + ' sq ft', a * G.design[s.design] * G.metal[s.metal]]);
        if (!ss && s.finish !== 'enamel') L.push([lab(this, 'finish', s.finish), a * G.finish[s.finish]]);
        L.push(slide ? ['Track, wheels and top guide', 38000 + w * 2600] : ['Heavy hinges, tower bolt and lock', 18000 + w * 600]);
        L.push(['Installation', 15000 + a * 60]);
        if (has(s, 'motor')) L.push(['Automatic motor, 2 remotes', G.motor[s.type]]);
        if (has(s, 'wicket')) L.push(['Wicket door', G.wicket]);
        if (has(s, 'sensor')) L.push(['Safety sensors', G.sensor]);
        L.push(['Site measurement', 0]);
        return {
          lines: L,
          meta: [w + ' × ' + h + ' ft = ' + nf(a) + ' sq ft', 'Ready in ' + (s.design === 'laser' ? '12 to 15' : '7 to 10') + ' working days'],
          notes: [lab(this, 'design', s.design) + ', ' + lab(this, 'metal', s.metal).toLowerCase(), 'Pillars by client (brick or RCC)', slide ? 'Track, wheels and top guide' : 'Heavy hinges, tower bolt, lock'],
          note: (ss ? 'Stainless steel has a brushed finish and needs no paint. ' : 'Finish: ' + lab(this, 'finish', s.finish).toLowerCase() + ', ' + s.color.toLowerCase() + '. ') + 'Pillars and civil work are not included.'
        };
      },
      draw: drawGate
    }
  };

  /* =====================================================================
     Calculator UI
     ===================================================================== */
  var state = {}, active = 'tensile';
  Object.keys(CALC).forEach(function (k) { state[k] = JSON.parse(JSON.stringify(CALC[k].init)); });
  var elCtrls = $('#ctrls'), elDwg = $('#drawing'), elBrk = $('#brk'), elNote = $('#calcNote');
  var elNum = $('#priceNum'), elSub = $('#priceSub'), elLab = $('#priceLab'), elMeta = $('#priceMeta'), elSum = $('#priceSum');
  var picks = $$('#ctabs [data-k]');

  if (elCtrls) { // the calculator is only on the home page
  function fieldById(id) { return CALC[active].fields.filter(function (f) { return f.id === id; })[0]; }
  function fillRange(inp) { inp.style.setProperty('--p', ((inp.value - inp.min) / (inp.max - inp.min) * 100) + '%'); }

  function renderCtrls() {
    var s = state[active], h = '';
    CALC[active].fields.forEach(function (f) {
      if (f.when && !f.when(s)) return;
      var out = '<output id="out-' + f.id + '">' + (f.type === 'range' ? f.fmt(s[f.id]) : f.type === 'swatch' ? s[f.id] : '') + '</output>';
      if (f.type === 'range') out = '<div class="stp"><button type="button" data-stp="' + f.id + '" data-d="-1" aria-label="Less">−</button>' + out + '<button type="button" data-stp="' + f.id + '" data-d="1" aria-label="More">+</button></div>';
      h += '<div class="fld"><div class="fld__head"><span>' + f.label + '</span>' + out + '</div>' + (f.help ? '<p class="fld__help">' + f.help + '</p>' : '');
      if (f.type === 'seg') {
        h += '<div class="seg">';
        f.opts.forEach(function (o) {
          var on = s[f.id] === o.v;
          h += '<button type="button" class="' + (on ? 'is-on' : '') + '" aria-pressed="' + on + '" data-f="' + f.id + '" data-v="' + o.v + '">' + o.t + (o.s ? '<small>' + o.s + '</small>' : '') + '</button>';
        });
        h += '</div>';
      } else if (f.type === 'range') {
        h += '<input type="range" data-f="' + f.id + '" min="' + f.min + '" max="' + f.max + '" step="' + f.step + '" value="' + s[f.id] + '" aria-label="' + f.label + '">' +
          '<div class="range__scale"><span>' + f.fmt(f.min) + '</span><span>' + f.fmt(f.max) + '</span></div>';
      } else if (f.type === 'swatch') {
        h += '<div class="sw">';
        f.opts.forEach(function (o) {
          var on = s[f.id] === o[0];
          h += '<button type="button" class="' + (on ? 'is-on' : '') + '" style="--c:' + o[1] + '" title="' + o[0] + '" aria-label="' + o[0] + '" aria-pressed="' + on + '" data-f="' + f.id + '" data-v="' + o[0] + '"></button>';
        });
        h += '</div>';
      } else if (f.type === 'check') {
        h += '<div class="chk">';
        f.opts.forEach(function (o) {
          h += '<label><input type="checkbox" data-f="' + f.id + '" value="' + o.v + '"' + (s[f.id].indexOf(o.v) > -1 ? ' checked' : '') + '><span class="chk__box"></span><span class="chk__t">' + o.t + '</span><span class="chk__p">' + o.p + '</span></label>';
        });
        h += '</div>';
      }
      h += '</div>';
    });
    elCtrls.innerHTML = h;
    $$('input[type=range]', elCtrls).forEach(fillRange);
  }

  function update() {
    var cfg = CALC[active], s = state[active], res = cfg.calc(s), total = sum(res.lines);
    var lo = roundTo(total * 0.94), hi = roundTo(total * 1.08);
    elLab.textContent = res.monthly ? 'Estimated monthly rent' : 'Estimated cost';
    elNum.innerHTML = rs(lo) + ' – ' + nf(hi) + (res.monthly ? '<small>per month</small>' : '');
    elSub.textContent = res.monthly ? res.sub : '≈ ' + lakhRange(lo, hi) + ', installed';
    elMeta.innerHTML = res.meta.map(function (m) { return '<span>' + m + '</span>'; }).join('');
    elBrk.innerHTML = res.lines.map(function (l) {
      return '<tr><td>' + l[0] + '</td><td' + (l[1] ? '>' + nf(l[1]) : ' class="free">Free') + '</td></tr>';
    }).join('') + '<tr class="tot"><td>' + (res.monthly ? 'Total per month' : 'Total before site visit') + '</td><td>' + rs(total) + '</td></tr>';
    elNote.textContent = res.note || '';
    elDwg.innerHTML = svg(cfg.draw(s));
    elSum.innerHTML = choices().map(function (t) { return '<li>' + t + '</li>'; }).join('');
  }

  // Short list of what the visitor picked, shown under the price.
  function choices() {
    var cfg = CALC[active], s = state[active], out = [];
    cfg.fields.forEach(function (f) {
      if (f.when && !f.when(s)) return;
      var v = s[f.id], pre = f.pre ? f.pre + ' ' : '';
      if (f.type === 'seg') out.push(pre + lab(cfg, f.id, v));
      else if (f.type === 'range') out.push(pre + f.fmt(v));
      else if (f.type === 'swatch') out.push(v);
      else if (f.type === 'check') f.opts.forEach(function (o) { if (v.indexOf(o.v) > -1) out.push('+ ' + o.t); });
    });
    return out;
  }

  function setCalc(k) {
    active = k;
    picks.forEach(function (b) { var on = b.dataset.k === k; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', String(on)); });
    renderCtrls();
    update();
  }

  elCtrls.addEventListener('click', function (e) {
    var st = e.target.closest('button[data-stp]');
    if (st) {
      var f = fieldById(st.dataset.stp), inp = elCtrls.querySelector('input[data-f="' + f.id + '"]');
      var v = Math.min(f.max, Math.max(f.min, +state[active][f.id] + f.step * st.dataset.d));
      state[active][f.id] = v;
      inp.value = v;
      fillRange(inp);
      $('#out-' + f.id).textContent = f.fmt(v);
      update();
      return;
    }
    var b = e.target.closest('button[data-f]');
    if (!b) return;
    state[active][b.dataset.f] = b.dataset.v;
    renderCtrls();
    update();
    var again = elCtrls.querySelector('button[data-f="' + b.dataset.f + '"][data-v="' + b.dataset.v + '"]');
    if (again) again.focus({ preventScroll: true });
  });
  elCtrls.addEventListener('input', function (e) {
    var t = e.target;
    if (t.type !== 'range') return;
    state[active][t.dataset.f] = +t.value;
    $('#out-' + t.dataset.f).textContent = fieldById(t.dataset.f).fmt(+t.value);
    fillRange(t);
    update();
  });
  elCtrls.addEventListener('change', function (e) {
    var t = e.target;
    if (t.type !== 'checkbox') return;
    var arr = state[active][t.dataset.f], i = arr.indexOf(t.value);
    if (t.checked && i < 0) arr.push(t.value);
    if (!t.checked && i > -1) arr.splice(i, 1);
    update();
  });
  picks.forEach(function (b) { b.addEventListener('click', function () { setCalc(b.dataset.k); }); });
  $$('[data-calc]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      setCalc(b.dataset.calc);
      $('#calculator').scrollIntoView({ behavior: 'smooth' });
    });
  });

  function summary() {
    var cfg = CALC[active], s = state[active], out = [cfg.name];
    cfg.fields.forEach(function (f) {
      if (f.when && !f.when(s)) return;
      var v = s[f.id];
      if (f.type === 'seg') v = lab(cfg, f.id, v);
      else if (f.type === 'range') v = f.fmt(v);
      else if (f.type === 'check') v = f.opts.filter(function (o) { return s.extras.indexOf(o.v) > -1; }).map(function (o) { return o.t; }).join(', ') || 'None';
      out.push(f.label + ': ' + v);
    });
    out.push('Estimate on website: ' + elNum.textContent);
    return out.join('\n');
  }
  $('#calcWa').addEventListener('click', function () {
    openWa('Assalam o Alaikum. I used the price calculator on your website.\n\n' + summary() + '\n\nPlease send me a quotation.');
  });
  $('#calcBook').addEventListener('click', function () {
    $('#fService').value = CALC[active].form;
    $('#fMsg').value = summary();
    $('#contact').scrollIntoView({ behavior: 'smooth' });
    setTimeout(function () { form.elements.namedItem('name').focus({ preventScroll: true }); }, 800);
  });

  // Service pages link here as ./?calc=fence#calculator to open the right calculator.
  var want = new URLSearchParams(location.search).get('calc');
  setCalc(CALC[want] ? want : 'tensile');
  }

  // Links from another page (./#faq, tensile-shades#pool) land on the right section.
  var target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (target) window.addEventListener('load', function () { target.scrollIntoView({ behavior: 'instant' }); });

  /* =====================================================================
     Projects filter + lightbox
     ===================================================================== */
  var tiles = $$('.tile'), chips = $$('#chips button');
  function setFilter(f) {
    chips.forEach(function (b) { b.classList.toggle('is-on', b.dataset.f === f); });
    tiles.forEach(function (t) { t.classList.toggle('is-hidden', f !== 'all' && t.dataset.c !== f); });
  }
  chips.forEach(function (b) { b.addEventListener('click', function () { setFilter(b.dataset.f); }); });
  $$('[data-filter]').forEach(function (a) { a.addEventListener('click', function (e) { e.stopPropagation(); setFilter(a.dataset.filter); }); });

  var lb = $('#lb'), lbImg = $('#lbImg'), vis = [], li = 0;
  if (lb) { // pages without a photo gallery have no lightbox
  function visible() { return tiles.filter(function (t) { return !t.classList.contains('is-hidden'); }); }
  function showLb() {
    var t = vis[li], img = t.querySelector('img');
    lbImg.src = img.src.replace(/([?&]w=)\d+/, function (m, p) { return p + '1800'; }).replace(/=w\d+$/, '=w1800');
    lbImg.alt = img.alt;
    $('#lbTitle').textContent = t.querySelector('figcaption b').textContent;
    $('#lbSub').textContent = t.querySelector('figcaption span').textContent;
    $('#lbCount').textContent = (li + 1) + ' / ' + vis.length;
  }
  function stepLb(d) { li = (li + d + vis.length) % vis.length; showLb(); }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ''; }
  tiles.forEach(function (t) {
    t.addEventListener('click', function () {
      vis = visible(); li = vis.indexOf(t); showLb();
      lb.hidden = false; document.body.style.overflow = 'hidden';
      $('.lb__x').focus();
    });
  });
  $('.lb__x').addEventListener('click', closeLb);
  $('.lb__p').addEventListener('click', function () { stepLb(-1); });
  $('.lb__n').addEventListener('click', function () { stepLb(1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') stepLb(-1);
    if (e.key === 'ArrowRight') stepLb(1);
  });
  }

  /* =====================================================================
     Quotation form
     ===================================================================== */
  var form = $('#qform'), msg = $('#formMsg');
  if (form) { // the quote form is on the home and contact pages
  function field(n) { return form.elements.namedItem(n); }
  function check() {
    if (!field('name').value.trim()) return 'Please enter your name.';
    if (field('phone').value.replace(/\D/g, '').length < 10) return 'Please enter a valid phone number.';
    return '';
  }
  // Requests are emailed by FormSubmit (formsubmit.co). To change who gets them, change this address.
  // The first request sent to a new address triggers an email with an "Activate" link.
  var MAIL_TO = 'keepdistance070@gmail.com', MAX_FILES = 10 * 1024 * 1024;
  var sendBtn = $('button[type="submit"]', form);
  function say(ok, text) { msg.className = 'form-msg ' + (ok ? 'ok' : 'err'); msg.textContent = text; }
  function mailData() {
    return {
      Name: field('name').value.trim(), Phone: field('phone').value.trim(), City: field('city').value,
      Service: field('service').value, Details: field('msg').value.trim() || '-', Page: location.origin + location.pathname,
      _subject: 'Quote request: ' + field('service').value + ' - ' + field('name').value.trim(), _template: 'table', _honey: field('_honey').value
    };
  }
  // Photos need a normal form post. FormSubmit then sends the visitor back here with ?sent=1.
  function postWithFiles(files) {
    var f = document.createElement('form'), data = mailData();
    f.method = 'POST'; f.enctype = 'multipart/form-data'; f.action = 'https://formsubmit.co/' + MAIL_TO; f.style.display = 'none';
    data._next = location.origin + location.pathname + '?sent=1#contact';
    Object.keys(data).forEach(function (k) {
      var i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = data[k]; f.appendChild(i);
    });
    files.forEach(function (file, n) {
      var i = document.createElement('input'), dt = new DataTransfer();
      dt.items.add(file); i.type = 'file'; i.name = 'attachment' + (n + 1); i.files = dt.files; f.appendChild(i);
    });
    document.body.appendChild(f); f.submit();
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sendBtn.disabled) return;
    var err = check(), files = Array.prototype.slice.call(field('files').files);
    if (!err && files.reduce(function (t, f) { return t + f.size; }, 0) > MAX_FILES) err = 'Your photos are over 10 MB. Please choose fewer, or send them on WhatsApp.';
    if (err) { say(false, err); return; }
    say(true, 'Sending...');
    if (files.length) { postWithFiles(files); return; }
    sendBtn.disabled = true;
    // FormSubmit can be slow. Tell the visitor after 6 seconds and give up after 60.
    var stop = new AbortController();
    var slow = setTimeout(function () { say(true, 'Still sending. This can take up to a minute, please keep this page open.'); }, 6000);
    var limit = setTimeout(function () { stop.abort(); }, 60000);
    // Sent as plain form data: JSON would make the browser do an extra request first.
    fetch('https://formsubmit.co/ajax/' + MAIL_TO, {
      method: 'POST', headers: { Accept: 'application/json' }, body: new URLSearchParams(mailData()), signal: stop.signal
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (String(d.success) !== 'true') throw new Error(d.message);
      say(true, 'Thank you, ' + field('name').value.trim() + '. Your request is sent. We will call you soon.');
      form.reset();
    }).catch(function () {
      say(false, 'Sorry, we could not confirm that your request was sent. Please use "Send on WhatsApp" or call 0319 6516599.');
    }).then(function () { clearTimeout(slow); clearTimeout(limit); sendBtn.disabled = false; });
  });
  if (new URLSearchParams(location.search).get('sent')) {
    say(true, 'Thank you. Your request is sent. We will call you soon.');
    history.replaceState(null, '', location.pathname + location.hash);
  }
  $('#formWa').addEventListener('click', function () {
    var err = check();
    if (err) { msg.className = 'form-msg err'; msg.textContent = err; return; }
    openWa(['Assalam o Alaikum, I need a quotation.', 'Name: ' + field('name').value.trim(), 'Phone: ' + field('phone').value.trim(),
      'City: ' + field('city').value, 'Service: ' + field('service').value, field('msg').value.trim()].join('\n'));
  });
  }

  $('#year').textContent = new Date().getFullYear();
})();
