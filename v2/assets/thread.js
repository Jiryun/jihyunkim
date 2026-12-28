/* One line runs through Home, in short scenes. It leaves the summit (peak.js), goes off the edge of the screen, and comes
   back only when it has something to do: ring the title, underline the point, set off each stage, open the two buttons.
   Every stretch lives in its own section, is measured from the page, and follows the scroll in both directions. */
(function () {
var root = document.documentElement;
if (!root.classList.contains('mo')) return;
root.classList.add('th');
var NS = 'http://www.w3.org/2000/svg', $ = function (s, r) { return (r || document).querySelector(s); }, all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
var scene = matchMedia('(min-width:861px) and (min-height:480px)'), rows = matchMedia('(min-width:1241px)');
function lim(v, a, b) { return v < a ? a : v > b ? b : v; }
function soft(k) { return k * .45 + k * k * (3 - 2 * k) * .55; }
/* scroll position to length along the line: stops are [scroll, length] pairs */
function ramp(y, s) { if (y <= s[0][0]) return s[0][1]; for (var i = 1; i < s.length; i++) if (y <= s[i][0]) return s[i - 1][1] + (s[i][1] - s[i - 1][1]) * soft((y - s[i - 1][0]) / Math.max(1, s[i][0] - s[i - 1][0])); return s[s.length - 1][1]; }
/* position inside a host, untouched by entrance motion */
function box(e, host) { var x = 0, y = 0, n = e; while (n && n !== host) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x: x, y: y, w: e.offsetWidth, h: e.offsetHeight, r: x + e.offsetWidth, b: y + e.offsetHeight, my: y + e.offsetHeight / 2 }; }
function top(e) { return e.getBoundingClientRect().top + scrollY; }
var seed = 5; function R() { return (seed = (seed * 16807) % 2147483647) / 2147483647; }
var G = []; for (var i = 0; i < 1024; i++) G.push((R() + R() + R() - 1.5) * 1.25);
/* a smooth, slightly uneven stroke through a few points */
function curve(q) {
  var P = [];
  for (var i = 0; i < q.length - 1; i++) {
    var a = q[Math.max(0, i - 1)], b = q[i], c = q[i + 1], d = q[Math.min(q.length - 1, i + 2)], L = Math.hypot(c[0] - b[0], c[1] - b[1]), n = Math.max(2, Math.round(L / 6));
    var t1 = Math.max(1e-3, Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1]))), t2 = Math.max(1e-3, Math.sqrt(L)), t3 = Math.max(1e-3, Math.sqrt(Math.hypot(d[0] - c[0], d[1] - c[1])));
    var m = [0, 1].map(function (v) { return [i ? t2 * ((b[v] - a[v]) / t1 - (c[v] - a[v]) / (t1 + t2) + (c[v] - b[v]) / t2) : c[v] - b[v], i < q.length - 2 ? t2 * ((c[v] - b[v]) / t2 - (d[v] - b[v]) / (t2 + t3) + (d[v] - c[v]) / t3) : c[v] - b[v]]; });
    for (var s = i ? 1 : 0; s <= n; s++) { var t = s / n, u = t * t, w = u * t, h1 = 2 * w - 3 * u + 1, h2 = w - 2 * u + t, h3 = 3 * u - 2 * w, h4 = w - u, z = P.length; P.push([0, 1].map(function (v) { return h1 * b[v] + h2 * m[v][0] + h3 * c[v] + h4 * m[v][1] + (q.traced ? 0 : G[(z + v * 500) % 1024]); })); }
  }
  return P;
}
function loop(cx, cy, r, from, to) { var o = [], n = Math.round(Math.abs(to - from) / 35); for (var i = 0; i <= n; i++) { var a = (from + (to - from) * i / n) * Math.PI / 180; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; }
var pull = .17, dotR = []; for (i = 0; i < 20; i++) dotR.push(1 + (R() - .5) * .17);
function blob(x, y, r) { return 'M' + dotR.map(function (k, n) { var a = n / 20 * 6.2832; return (x + Math.cos(a) * r * k).toFixed(1) + ' ' + (y + Math.sin(a) * r * k).toFixed(1); }).join('L') + 'Z'; }
function make(tag, cls, to) { var e = document.createElementNS(NS, tag); if (cls) e.setAttribute('class', cls); to.appendChild(e); return e; }

/* a stretch of the line. map() gives its points, plan(y) says how far the point and the tail are */
function Stretch(host, map, plan, opt) { this.host = host; this.map = map; this.plan = plan; this.opt = opt || {}; this.h = this.t = 0; this.svg = make('svg', 'trail', host); this.svg.setAttribute('aria-hidden', 'true'); this.line = make('path', 'run', this.svg); this.dot = make('path', 'pt', this.svg); }
Stretch.prototype.build = function () {
  this.svg.style.display = ''; var a = this.svg.getBoundingClientRect(), b = this.host.getBoundingClientRect(), z = b.width / this.host.offsetWidth || 1; this.W = a.width / z; this.x0 = (b.left - a.left) / z;
  var self = this, parts = this.map.call(this, function (e) { var q = box(e, self.host); q.x += self.x0; q.r += self.x0; return q; });
  this.on = !!parts; if (!parts) { this.svg.style.display = 'none'; return; }
  this.P = []; this.mark = []; var P = this.P; parts.forEach(function (q) { P.push.apply(P, curve(q)); this.mark.push(P.length - 1); }, this);
  var S = this.S = [0]; for (var i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  this.L = S[S.length - 1]; this.mark = this.mark.map(function (k) { return S[k]; });
  this.line.setAttribute('d', 'M' + P.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' '));
  if (this.ready) this.ready();
};
Stretch.prototype.at = function (l) { var S = this.S, i = 0, z = S.length - 1; while (i < z) { var m = (i + z) >> 1; S[m] < l ? i = m + 1 : z = m; } return this.P[i]; };
Stretch.prototype.step = function (y) {
  if (!this.on) return false;
  var p = this.plan(y), e = function (v, g) { return Math.abs(g - v) < .6 ? g : v + (g - v) * pull; };
  this.h = e(this.h, lim(p[0], 0, this.L)); this.t = Math.min(this.h, e(this.t, lim(p[1], 0, this.L)));
  var show = this.h > 0 && this.t < this.L; this.svg.style.visibility = show ? 'visible' : 'hidden';
  if (show) { this.line.setAttribute('stroke-dasharray', (this.h - this.t).toFixed(1) + ' ' + (this.L * 2 + 9).toFixed(0)); this.line.setAttribute('stroke-dashoffset', (-this.t).toFixed(1)); var q = this.at(this.h), live = this.h < this.L; this.dot.style.visibility = live ? '' : 'hidden'; if (live) this.dot.setAttribute('d', blob(q[0], q[1], 4 + 6 * Math.min(1, (this.opt.keep ? 34 : this.L - this.h) / 34))); }
  if (this.opt.trace) this.opt.trace(this);
  if (this.opt.end && this.h > this.L - (this.opt.keep ? 5 : 24)) this.opt.end();
  return this.h !== lim(p[0], 0, this.L) || this.t !== Math.min(this.h, lim(p[1], 0, this.L));
};
/* one line that can split and join: strokes given in the same parts, moving through each part together. u counts parts */
function Split(host, cls) { this.svg = make('svg', 'trail ' + (cls || ''), host); this.svg.setAttribute('aria-hidden', 'true'); this.svg.style.visibility = 'hidden'; this.all = []; }
Split.prototype.build = function (list) {
  while (this.svg.firstChild) this.svg.firstChild.remove();
  this.all = list.map(function (parts) { var P = [], S = [0], K = [0]; parts.forEach(function (q) { q.forEach(function (p) { if (P.length) S.push(S[S.length - 1] + Math.hypot(p[0] - P[P.length - 1][0], p[1] - P[P.length - 1][1])); P.push(p); }); K.push(S[S.length - 1]); }); return { P: P, S: S, K: K, L: S[S.length - 1] }; });
  this.all.forEach(function (a) { a.e = make('path', 'run', this.svg); a.e.setAttribute('d', 'M' + a.P.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ')); }, this); this.all.forEach(function (a) { a.d = make('path', 'pt', this.svg); }, this);
};
Split.prototype.set = function (u, v, r) {
  this.svg.style.visibility = u > 0 && v < this.all[0].K.length - 1 ? 'visible' : 'hidden';
  this.all.forEach(function (a) {
    var n = a.K.length - 1, len = function (k) { var i = Math.min(n - 1, Math.floor(k)); return a.K[i] + (a.K[i + 1] - a.K[i]) * Math.min(1, k - i); }, h = len(Math.max(0, u)), t = len(Math.max(0, v)), i = 0, z = a.S.length - 1; while (i < z) { var m = (i + z) >> 1; a.S[m] < h ? i = m + 1 : z = m; }
    var p = a.P[i], o = a.P[Math.max(0, i - 1)], f = i ? (h - a.S[i - 1]) / Math.max(.01, a.S[i] - a.S[i - 1]) : 1;
    a.e.setAttribute('stroke-dasharray', Math.max(0, h - t).toFixed(1) + ' ' + (a.L * 2 + 9).toFixed(0)); a.e.setAttribute('stroke-dashoffset', (-t).toFixed(1));
    a.d.style.visibility = u < n ? '' : 'hidden'; if (u < n) a.d.setAttribute('d', blob(o[0] + (p[0] - o[0]) * f, o[1] + (p[1] - o[1]) * f, r));
  });
};
/* time to parts: each part has its own length in ms, with a soft start and stop over the whole trip */
function trip(ms, W) { var T = W.reduce(function (a, b) { return a + b; }), x = soft(lim(ms / T, 0, 1)) * T, i = 0; while (i < W.length && x >= W[i]) { x -= W[i]; i++; } return i < W.length ? i + x / W[i] : i; }

/* a grey drawing already on the page: its stroke order, scaled to where it sits. The section may be scaled down by its
   scroll motion at the moment we measure, so sizes are read back at 100% */
function innerW() { return parseFloat(getComputedStyle($('.trail', ag)).width); }
function traced(svg, host) { var r = svg.getBoundingClientRect(), t = $('.trail', host).getBoundingClientRect(), z = t.width / innerW(), k = r.width / z / svg.viewBox.baseVal.width, x = (r.left - t.left) / z, y = (r.top - t.top) / z; var n = $('mask path', svg).getAttribute('d').slice(1).split(' ').map(Number), o = []; for (var i = 0; i < n.length; i += 2) o.push([x + n[i] * k, y + n[i + 1] * k]); return o; }
function reveal(svg, f) { all('mask path', svg).forEach(function (p) { p.style.strokeDasharray = '1 2'; p.style.strokeDashoffset = f <= 0 ? 1.04 : 1 - Math.min(1, f); }); }

var me = $('.me'), hold = $('.hold'), say = $('.say'), room = $('.room'), pick = $('.pick'), lnW = $('.ln-work'), ag = $('#agents'), steps = all('.step'), job = $('#path'), way = $('.way'), cta = $('.cta'), H = innerHeight, D = {}, line = [];
function add(s) { line.push(s); return s; }

/* About me, first scene: in from the right, once round the title, out on the left */
var ttl = $('h2', me);
add(new Stretch(hold, function (at) {
  var W = this.W, t = at(ttl), r = document.createRange(); r.selectNodeContents(ttl); var w = r.getBoundingClientRect().width / (ttl.getBoundingClientRect().width / ttl.offsetWidth || 1), cx = t.x + t.w / 2, cy = t.my, rx = w / 2 + (W < 700 ? 22 : 34), free = Math.max(24, cy - 80), ry = Math.min(W < 700 ? 24 : 30, free * .64), grow = Math.min(15, free * .2), up = this.up = Math.min(1, free / 60), ring = []; /* stays clear of the menu bar on short screens */
  for (var a = -62; a >= -432; a -= 30) { var k = (a + 62) / -370; ring.push([cx + Math.cos(a * Math.PI / 180) * (rx + k * 16), cy + Math.sin(a * Math.PI / 180) * (ry + k * grow)]); }
  return [[[W + 40, cy - 54 * up], [cx + (W - cx) * .72, cy - 30 * up], [cx + (W - cx) * .42, cy - 46 * up]].concat(ring), [ring[ring.length - 1], [cx - rx * .75, cy - ry - Math.min(22, free * .3)], [cx - rx - (cx - rx) * .3, cy - 6], [cx - rx - (cx - rx) * .68, cy - 22], [-40, cy + 14]]];
}, function (y) {
  var o = D.me, m = this.mark[0], L = this.L;
  return [ramp(y, [[o - H * .42, 0], [o - H * .02, m], [o + H * .1, m], [o + H * .34, L]]), ramp(y, [[o - H * .1, 0], [o + H * .1, m * (this.up < 1 ? .84 : .45)], [o + H * .5, L]])];
}));
/* second scene, as the sentence comes to its end: signs the corner, runs on under "a meaningful difference", out on the right */
var lnA = $('.ln-about');
add(new Stretch(hold, function (at) {
  var W = this.W, t = at(say), h = hold.offsetHeight, u = Math.min(t.b + 20, h - 26), l = t.x + t.w * .19, r = t.x + t.w * .81, out = [[l, u + 3], [(l + r) / 2, u - 3], [r, u + 4], [r + (W - r) * .45, u - 8], [W * .955, u - 40], [W + 40, u - 56]];
  this.sign = lnA.getClientRects().length > 0;
  if (!this.sign) return [[[l - Math.min(150, l * .7), h + 40], [l - Math.min(96, l * .5), u + (h - u) * .45]].concat(out)];
  var a = traced(lnA, hold), e = a[a.length - 1]; a.unshift([-30, a[0][1] + 4]); a.traced = 1; return [a, [e, [e[0] + (l - e[0]) * .5, (e[1] + u) / 2 - 4]].concat(out)];
}, function (y) {
  var z = me.offsetHeight - H, o = D.me, L = this.L, a = this.sign ? this.mark[0] : 0; if (z < H * .4) return [ramp(y, [[o - H * .05, 0], [o + H * .45, L]]), ramp(y, [[o + H * .2, 0], [o + H * .75, L]])];
  return a ? [ramp(y, [[o + z * .56, 0], [o + z * .8, a], [o + z * 1.02, L]]), ramp(y, [[o + z * .66, 0], [o + z * .88, a], [o + z + H * .24, L]])] : [ramp(y, [[o + z * .8, 0], [o + z * 1.02, L]]), ramp(y, [[o + z * .93, 0], [o + z + H * .24, L]])];
}, { trace: function (s) { if (s.sign) reveal(lnA, s.h / s.mark[0]); } }));

/* Selected works: draws the loop behind the projects, then leaves over the top. The list stays quiet */
add(new Stretch(pick, function (at) {
  if (!scene.matches) return null;
  var a = traced(lnW, pick), n = a.length, e = a[n - 1], b = a[Math.max(0, n - 12)], d = Math.hypot(e[0] - b[0], e[1] - b[1]) || 1, vx = (e[0] - b[0]) / d, vy = (e[1] - b[1]) / d; a.unshift([this.W + 40, a[0][1] + 18]); a.traced = 1;
  return [a, [e, [e[0] + vx * 60, e[1] + vy * 60 - 8], [e[0] + vx * 110 - 30, Math.min(e[1] * .5, e[1] + vy * 110)], [e[0] + vx * 120 - 70, -40]]];
}, function (y) {
  var o = D.room, m = this.mark[0], L = this.L;
  return [ramp(y, [[o - H * .74, 0], [o + H * .06, m], [o + H * .2, L]]), ramp(y, [[o - H * .42, 0], [o + H * .34, L]])];
}, { trace: function (s) { reveal(lnW, s.h / s.mark[0]); } }));

/* Agents: each stage gets its own entrance. In from the left, into the fork, and the arrows carry it to the decision */
function wave(W, y, k) { return [[W + 40, y - 10 * k], [W * .86, y + 8 * k], [W * .66, y + 4 * k], [W * .55, y + 14 * k]].concat(loop(W * .47, y - 4 * k, 26 * k, 90, 425), [[W * .36, y + 14 * k], [W * .2, y - 4 * k], [W * .08, y - 6 * k], [-40, y + 6 * k]]); }
add(new Stretch(ag, function () { return rows.matches ? null : [wave(this.W, parseFloat(getComputedStyle(ag).paddingTop) * .5, this.W < 700 ? .62 : 1)]; }, function (y) {
  var o = D.ag; return [ramp(y, [[o - H * .8, 0], [o - H * .3, this.L]]), ramp(y, [[o - H * .56, 0], [o - H * .1, this.L]])];
}));
/* wide screens: in from the left edge, split to every agent, round each box, together again and into "I decide". Plays through once per stage */
var LEG = [560, 330, 620, 330, 210], plays = steps.map(function (s) { return { s: s, k: new Split(ag, 'thin'), at: 0, over: false }; });
function nums(p, r, o) { var n = p.getAttribute('d').slice(1).trim().split(/[\sL]+/).map(Number), q = []; for (var i = 0; i < n.length; i += 2) q.push([n[i] + r.left - o.left, n[i + 1] + r.top - o.top]); return q; }
function edge(b, dir) { var r = 20, x = b.x - 1, X = b.r + 1, y = dir < 0 ? b.y - 1 : b.b + 1, q = [[x, b.my], [x, y - dir * r]], c = function (cx, a, z) { for (var i = 1; i <= 5; i++) { var g = (a + (z - a) * i / 5) * Math.PI / 180; q.push([cx + Math.cos(g) * r, y - dir * r + Math.sin(g) * r]); } }; c(x + r, 180, dir < 0 ? 270 : 90); for (var k = 1; k < 24; k++) q.push([x + r + (X - x - 2 * r) * k / 24, y + G[(k * 37 + (b.y | 0)) % 1024] * .5]); c(X - r, dir < 0 ? -90 : 90, 0); q.push([X, b.my]); return q; }
function plot(p) {
  p.on = rows.matches; if (!p.on) { p.k.set(0, 0, 8); return; }
  var s = p.s, o = p.k.svg.getBoundingClientRect(), hx = ag.getBoundingClientRect().left - o.left, F = $('.fo', s), I = $('.fi', s), fr = F.getBoundingClientRect(), ir = I.getBoundingClientRect(), fo = all('path', F), fi = all('path', I), tiles = all('.tile', s), list = [];
  p.fo = fo; p.fi = fi.slice(0, tiles.length); p.end = fi.slice(tiles.length); var n = nums(fo[0], fr, o)[0], y = n[1] - Math.min(96, s.offsetHeight * .42); p.n = n[1];
  var lead = curve([[-40, y + 16], [n[0] * .3, y - 5], [n[0] * .62, y + 5], [n[0] - 52, y + 4], [n[0] - 20, y + 30], [n[0] - 17, n[1] - 30], n]);
  tiles.forEach(function (t, k) { var b = box(t, ag); b.x += hx; b.r += hx; [-1, 1].forEach(function (d) { list.push([lead, nums(fo[k], fr, o), edge(b, d), nums(fi[k], ir, o), nums(p.end[0], ir, o)]); }); });
  p.k.build(list); if (p.at && p.over) p.k.set(5, 5, 8); show(p, p.over ? 5 : 0, p.over ? 5 : 0);
}
/* grey is what the line leaves behind on its way in, blue is what it leaves on its way to the decision */
function show(p, u, v) { var f = function (e, k) { e.style.transition = 'none'; e.style.strokeDashoffset = k <= 0 ? 1.03 : 1.03 * (1 - Math.min(1, k)); }; p.fo.forEach(function (e) { f(e, v - 1); }); p.fi.forEach(function (e) { f(e, u - 3); }); f(p.end[0], u - 4); f(p.end[1], (u - 4.55) / .45); f(p.end[2], (u - 4.55) / .45); }
function play(p, y, now) {
  if (!p.on || p.over) return false; if (!p.at) { if (y < D.ag + p.n - H * .76) return false; p.at = now; }
  var ms = now - p.at, u = trip(ms, LEG), v = trip(ms - 820, LEG); p.k.set(u, v, 8); show(p, u, v); if (u > 4.7) p.s.classList.add('go'); if (v >= 5) p.over = true; return true;
}
/* smaller screens: down the margin beside the boxes, and up to the decision */
steps.forEach(function (s) {
  add(new Stretch(ag, function (at) {
    if (rows.matches) return null; var b = at(s), c = at($('.mycall', s)), g = c.x * .42, fs = parseFloat(getComputedStyle($('.mycall', s)).fontSize), e = c.y + fs * .62; this.a = b.y; this.e = e;
    return [[[-30, b.y + 6], [g - 3, b.y + 34], [g + 1, b.y + (e - b.y) * .35], [g - 1, b.y + (e - b.y) * .7], [g, e - 34], [g + 3, e - 8], [c.x - 7, e]]];
  }, function (y) { var a = D.ag + this.a, e = D.ag + this.e, L = this.L; return [ramp(y, [[a - H * .78, 0], [e - H * .74, L]]), ramp(y, [[a - H * .4, 0], [e - H * .46, L]])]; }));
});

/* Career path: the page already draws this stretch, so the point rides on its tip */
var rides = all('.wl', way).map(function (s) { var p = make('path', 'pt', s); return { s: s, p: p, g: null }; });
/* After North America the road runs off the screen: the next stop is not drawn yet */
var tail = add(new Stretch(job, function (at) {
  var W = this.W, li = all('.jobs li', way).pop(), b = at($('img', li)), w = at(way), f = at($('.facts')), s = [b.x + b.w / 2, w.y + li.offsetTop], low = Math.max(at(li).b, s[1] + b.h * .5), g = Math.max(s[1] + 96, Math.min(f.y - 34, low + (f.y - low) * .55));
  return [[s, [s[0] + 3, s[1] + (g - s[1]) * .55], [s[0] + 34, g - 16], [s[0] + 110, g + 2], [s[0] + (W - s[0]) * .62, g - 8], [W + 40, g + 12]]];
}, function (y) {
  var a = D.job + this.P[0][1] - H * .6; return [ramp(y, [[a, 0], [a + H * .34, this.L]]), ramp(y, [[a + H * .16, 0], [a + H * .52, this.L]])];
}));
/* and comes back for the reader: round the words and into the two buttons */
var bow = add(new Stretch(cta, function (at) {
  var W = this.W, c = $('h2', cta), hx = at(c), r = document.createRange(); r.selectNodeContents(c); var tw = Math.min(hx.w, r.getBoundingClientRect().width), cx = W / 2, by = at($('.cta-b')).y, wide = W > 860, rx = Math.min(W - 14, cx + tw / 2 + 76), e = [cx, by - 50], q;
  /* a wide arc over the title on large screens, down the side on small ones */
  q = wide ? [[-40, hx.y - 30], [cx - tw * .62, hx.y - 92], [cx - tw * .2, hx.y - 74], [cx + tw * .2, hx.y - 82], [rx - 62, hx.y - 52]] : [[W + 40, hx.y - 60], [W - 30, hx.y - 46], [W - 14, hx.y - 10]];
  q.push([rx, hx.my], [rx - (wide ? 70 : 14), hx.b + 20], [cx + tw * .2, hx.b + 27], [cx + 22, hx.b + 30], [cx, hx.b + 44], e); this.e = e; return [q];
}, function (y) {
  /* once the buttons are open the line has done its job: they pull it in, and it stays gone */
  if (this.done) { var k = lim((performance.now() - this.done - 1000) / 680, 0, 1); return [this.L, this.from + (this.L - this.from) * k * k * (3 - 2 * k)]; }
  var max = root.scrollHeight - H, z = Math.min(max - 24, D.cta + this.e[1] - H * .7), a = Math.min(z - H * .34, D.cta - H * .62); return [ramp(y, [[a, 0], [z, this.L]]), ramp(y, [[a + H * .2, 0], [z, this.L * (this.W > 860 ? .42 : .3)]])];
}, { keep: true, end: function () { if (bow.done) return; bow.done = performance.now(); bow.from = bow.t; until = bow.done + 2600; } }));
/* the point splits in two and each half becomes a button. Then they pull the line in after them */
var two = new Split(cta);
bow.ready = function () {
  var self = this, o = this.svg.getBoundingClientRect(), hx = cta.getBoundingClientRect().left - o.left, e = this.e;
  two.build(all('.cta-b a').map(function (b) { var q = box(b, cta), x = q.x + hx + q.w / 2; return [curve([e, [e[0] + (x - e[0]) * .14, e[1] + 15], [e[0] + (x - e[0]) * .84, e[1] + 25], [x, q.y + 6], [x, q.my]])]; }));
  if (this.done) land(performance.now());
};
function land(now) {
  if (!bow.done || !two.all.length) return false; var ms = now - bow.done; two.set(soft(lim(ms / 520, 0, 1)), soft(lim((ms - 1660) / 420, 0, 1)), 10); if (ms > 500) cta.classList.add('go'); return ms < 2300;
}
function ride() {
  var pen = 1 - (parseFloat(way.style.getPropertyValue('--pen')) || 0), busy = false; rides.forEach(function (r) {
    if (!r.s.getClientRects().length) return; if (!r.g) { r.g = $($('.g use', r.s).getAttribute('href')); r.L = r.g.getTotalLength(); }
    var on = pen > .002 && tail.h <= 0; r.p.style.visibility = on ? '' : 'hidden'; if (on && r.was !== pen) { var q = r.g.getPointAtLength(r.L * pen); r.p.setAttribute('d', blob(q.x, q.y, r.s.classList.contains('wl-m') ? 8 : 11)); r.was = pen; busy = true; } }); return busy;
}
/* same frame as the line's own update, so the point never falls behind its tip */
if (window.MutationObserver) new MutationObserver(ride).observe(way, { attributes: true, attributeFilter: ['style'] });
/* About me: the arrow that hits "challenges" is thrown in by the same line */
(function () { var b = all('.say .hit').pop(); if (!b) return; var s = make('svg', 'fx streak', b), em = parseFloat(getComputedStyle(say).fontSize), x = Math.max(6 * em, innerWidth * .5), p = make('path', '', s); p.setAttribute('pathLength', 1); p.setAttribute('d', 'M' + curve([[x, -x * .176], [x * .5, -x * .088 + 5], [em * 1.6, -em * .28]]).map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' ')); })();

var last = 0, raf = 0, until = 0, size = '';
function measure() { var k = innerWidth + 'x' + root.scrollHeight; if (k === size && innerHeight === H) return; H = innerHeight; size = k; D = { me: top(me), room: top(room), ag: top(ag), job: top(job), cta: top(cta) }; line.forEach(function (s) { s.build(); }); plays.forEach(plot); size = innerWidth + 'x' + root.scrollHeight; }
function tick(now) { raf = 0; pull = 1 - Math.exp(-lim(now - last, 4, 50) / 95); last = now; measure(); var y = scrollY, busy = false; line.forEach(function (s) { if (s.step(y)) busy = true; }); plays.forEach(function (p) { if (play(p, y, now)) busy = true; }); if (land(now)) busy = true; if (ride()) busy = true; if (busy || performance.now() < until) ask(); }
function ask() { if (!raf) raf = requestAnimationFrame(tick); }
addEventListener('scroll', function () { until = performance.now() + 1000; ask(); }, { passive: true }); addEventListener('resize', function () { size = ''; ask(); }); addEventListener('load', function () { size = ''; ask(); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { size = ''; ask(); });
ask();
})();
