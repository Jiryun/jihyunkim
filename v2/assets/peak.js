/* Home hero: scattered parts gather into a mountain while one point finds the way up. Plays once, then the point travels on with the scroll; still for people who ask for less motion. */
(function () {
if (!window.IntersectionObserver) return;
const END = 5;
class Peak {
  constructor(cv) { this.cv = cv; this.hero = cv.closest('.hello'); this.accent = getComputedStyle(cv).getPropertyValue('--hl').trim() || '#3d7dff'; this.run = 0; this.start(); this.follow(); }
  start() {
    this.build();
    this.mq = matchMedia('(prefers-reduced-motion: reduce)');
    this.kick = 0; this.kx = 0;
    // Moving the pointer turns the view a little; holding still lets it settle
    this.hero.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && e.movementX) this.kick = Math.max(-1, Math.min(1, this.kick + e.movementX * 0.0022)); });
    let raf = 0, seen = false;
    const loop = () => { raf = 0; this.frame(); if (seen && !this.mq.matches) raf = requestAnimationFrame(loop); };
    const go = () => { if (!raf) raf = requestAnimationFrame(loop); };
    // It plays once, and only draws while the hero is on screen
    new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; this.last = 0; if (seen) go(); else if (this.run < END) { this.run = END; go(); } }).observe(this.hero);
    addEventListener('resize', go); this.mq.addEventListener('change', go);
  }
  // Scrolling on: the point leaves the summit, runs down the far slope and off the right edge, taking its line with it
  follow() {
    if (this.mq.matches) return;
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), lim = (v) => Math.max(0, Math.min(1, v));
    svg.setAttribute('class', 'trail'); svg.setAttribute('aria-hidden', 'true');
    const line = svg.appendChild(document.createElementNS(NS, 'path')), dot = svg.appendChild(document.createElementNS(NS, 'path'));
    line.setAttribute('stroke', this.accent); dot.setAttribute('fill', this.accent); svg.style.visibility = 'hidden'; this.cv.after(svg);
    let P = [], S = [], key = '', head = 0, tail = 0, raf = 0;
    const build = () => {
      const W = this.cv.clientWidth, H = this.cv.clientHeight, [tx, ty] = this.tip, k = [W, H, Math.round(tx), Math.round(ty)].join(); if (k === key) return; key = k;
      const u = Math.min(1, H / 900), D = W - tx;
      const q = [[tx, ty], [tx + D * 0.2, ty + 34 * u], [tx + D * 0.5, ty + 150 * u], [tx + D * 0.78, ty + 300 * u], [W + 60, ty + 372 * u]];
      P = [];
      for (let i = 0; i < q.length - 1; i++) {
        const a = q[Math.max(0, i - 1)], b = q[i], c = q[i + 1], d = q[Math.min(q.length - 1, i + 2)], n = Math.max(6, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 6));
        // spacing-aware curve, so short loop steps next to long ones stay round
        const t1 = Math.max(1e-3, Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1]))), t2 = Math.sqrt(Math.hypot(c[0] - b[0], c[1] - b[1])), t3 = Math.max(1e-3, Math.sqrt(Math.hypot(d[0] - c[0], d[1] - c[1])));
        const m = (v) => [i ? t2 * ((b[v] - a[v]) / t1 - (c[v] - a[v]) / (t1 + t2) + (c[v] - b[v]) / t2) : c[v] - b[v], i < q.length - 2 ? t2 * ((c[v] - b[v]) / t2 - (d[v] - b[v]) / (t2 + t3) + (d[v] - c[v]) / t3) : c[v] - b[v]], mx = m(0), my = m(1);
        for (let s = i ? 1 : 0; s <= n; s++) { const t = s / n, t_2 = t * t, t_3 = t_2 * t, h1 = 2 * t_3 - 3 * t_2 + 1, h2 = t_3 - 2 * t_2 + t, h3 = 3 * t_2 - 2 * t_3, h4 = t_3 - t_2, g = this.grain, j = P.length ? 1.9 : 0, z = P.length; P.push([h1 * b[0] + h2 * mx[0] + h3 * c[0] + h4 * mx[1] + g[z % 2048] * j, h1 * b[1] + h2 * my[0] + h3 * c[1] + h4 * my[1] + g[(z + 700) % 2048] * j]); }
      }
      S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
      line.setAttribute('d', 'M' + P.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' '));
    };
    const step = () => {
      raf = 0; const H = this.cv.clientHeight, y = scrollY;
      this.rush = y > 24 && this.run < END;
      const ready = this.tip && this.run >= END, a = ready ? 1 - Math.pow(1 - lim((y - 24) / (H * 0.36)), 1.45) : 0, b = ready ? lim((y - H * 0.13) / (H * 0.36)) : 0;
      if (this.tip) build();
      const ease = (v, g) => Math.abs(g - v) < 0.0008 ? g : v + (g - v) * 0.16;
      head = ease(head, a); tail = Math.min(head, ease(tail, b));
      const on = ready && head > 0; this.away = on; svg.style.visibility = on && tail < 1 ? 'visible' : 'hidden';
      if (on) {
        const L = S[S.length - 1], h = L * head, e = L * tail; let i = 0, z = S.length - 1; while (i < z) { const m = (i + z) >> 1; S[m] < h ? i = m + 1 : z = m; }
        const p = P[i], r = this.tip[2] + (10 - this.tip[2]) * lim(head / 0.14);
        line.setAttribute('stroke-dasharray', Math.max(0, h - e).toFixed(1) + ' ' + (L * 2).toFixed(0)); line.setAttribute('stroke-dashoffset', (-e).toFixed(1));
        dot.setAttribute('d', 'M' + this.dotR.map((q, n) => (p[0] + Math.cos(n / 22 * 6.2832) * r * q).toFixed(1) + ' ' + (p[1] + Math.sin(n / 22 * 6.2832) * r * q).toFixed(1)).join('L') + 'Z');
      }
      if (head !== a || tail !== b || (!ready && y > 24 && y < H)) ask();
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(step); };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); ask();
  }
  // World: x to the right, y towards the viewer, h up. Contour data is [height, outline]
  build() {
    let seed = 41; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, T = Math.PI * 2;
    const C = [[12,[[334,185],[255,189],[223,188],[186,184],[154,178],[45,145],[20,140],[-5,138],[-48,141],[-138,162],[-186,169],[-292,173],[-324,171],[-350,168],[-382,160],[-409,149],[-435,134],[-467,110],[-487,90],[-497,75],[-504,55],[-503,35],[-496,15],[-485,-5],[-466,-30],[-446,-51],[-425,-69],[-403,-84],[-356,-106],[-281,-133],[-228,-147],[-122,-160],[-27,-182],[96,-197],[138,-200],[186,-199],[271,-191],[329,-182],[345,-178],[366,-169],[425,-136],[446,-126],[475,-120],[536,-116],[568,-111],[589,-101],[610,-86],[628,-65],[637,-45],[644,-15],[645,15],[643,40],[635,65],[621,90],[605,110],[584,128],[568,138],[488,163],[451,172],[414,179]]],[41,[[297,140],[249,144],[212,141],[180,133],[107,110],[70,100],[37,93],[11,91],[-16,92],[-42,96],[-138,124],[-180,131],[-239,132],[-308,127],[-334,121],[-356,114],[-377,103],[-394,90],[-409,75],[-420,60],[-426,45],[-426,25],[-422,10],[-410,-10],[-397,-25],[-378,-40],[-356,-54],[-329,-67],[-255,-97],[-228,-104],[-202,-109],[-101,-115],[-31,-125],[32,-136],[117,-158],[149,-162],[175,-163],[202,-161],[234,-156],[276,-147],[324,-131],[389,-95],[414,-85],[446,-80],[520,-80],[552,-77],[568,-73],[573,-70],[586,-60],[594,-50],[605,-30],[610,-10],[612,15],[610,35],[603,55],[595,70],[584,85],[568,99],[547,107],[515,117],[451,131],[414,135],[340,137]]],[69,[[281,111],[239,115],[202,112],[159,101],[53,68],[27,63],[5,61],[-21,64],[-48,69],[-127,98],[-165,107],[-202,111],[-249,108],[-308,97],[-329,90],[-350,79],[-366,68],[-378,55],[-385,40],[-387,25],[-385,15],[-377,0],[-364,-15],[-350,-26],[-328,-40],[-292,-58],[-260,-72],[-239,-79],[-218,-84],[-191,-88],[-90,-91],[5,-101],[52,-110],[127,-133],[165,-139],[186,-139],[212,-136],[265,-123],[308,-106],[376,-70],[403,-61],[441,-57],[520,-59],[552,-55],[568,-49],[576,-40],[583,-30],[589,-15],[592,5],[591,25],[588,40],[582,55],[573,68],[568,74],[552,82],[531,91],[504,98],[451,108],[414,109],[334,104]]],[98,[[234,95],[196,93],[154,83],[111,68],[37,34],[21,29],[5,28],[-16,31],[-37,37],[-122,76],[-154,87],[-191,93],[-234,91],[-284,80],[-308,71],[-324,63],[-334,55],[-345,43],[-351,30],[-351,20],[-348,10],[-342,0],[-333,-10],[-315,-25],[-292,-40],[-271,-51],[-228,-66],[-202,-71],[-175,-73],[-64,-70],[11,-72],[48,-81],[127,-113],[149,-118],[170,-120],[191,-120],[212,-117],[255,-106],[297,-88],[361,-52],[387,-42],[419,-38],[499,-42],[531,-39],[546,-35],[557,-29],[568,-21],[573,-10],[576,5],[576,20],[573,33],[568,46],[558,55],[547,63],[515,76],[478,85],[441,88],[414,86],[366,78],[340,77],[318,80],[260,92]]],[127,[[234,80],[202,80],[165,73],[127,59],[93,40],[65,15],[56,5],[47,-10],[45,-25],[48,-35],[54,-45],[82,-70],[101,-82],[122,-92],[138,-98],[159,-103],[196,-104],[234,-97],[271,-83],[304,-65],[361,-26],[382,-17],[409,-14],[478,-23],[510,-23],[523,-20],[536,-15],[548,-5],[553,5],[554,15],[552,25],[542,40],[520,54],[494,63],[467,67],[441,66],[419,62],[382,51],[361,48],[334,53],[265,75]]],[127,[[-175,75],[-202,78],[-234,75],[-265,68],[-292,56],[-307,45],[-317,30],[-318,15],[-312,0],[-294,-20],[-265,-38],[-234,-51],[-202,-58],[-165,-59],[-117,-54],[-74,-44],[-58,-38],[-45,-30],[-39,-20],[-41,-10],[-52,5],[-68,20],[-95,40],[-122,56],[-149,68]]],[156,[[244,66],[212,69],[175,64],[138,51],[111,34],[93,15],[86,5],[81,-10],[81,-25],[84,-35],[97,-55],[116,-70],[138,-82],[165,-89],[191,-91],[218,-87],[249,-78],[281,-62],[306,-45],[327,-25],[337,-10],[341,5],[339,15],[325,30],[302,45],[271,59]]],[156,[[-175,60],[-196,63],[-223,62],[-244,58],[-265,50],[-281,39],[-291,25],[-292,15],[-288,0],[-275,-15],[-260,-26],[-239,-36],[-212,-43],[-186,-46],[-159,-44],[-133,-39],[-112,-30],[-99,-20],[-94,-10],[-95,0],[-102,15],[-115,30],[-133,43],[-154,54]]],[156,[[478,40],[462,40],[446,33],[439,25],[439,20],[443,15],[450,10],[462,5],[483,1],[499,3],[506,5],[512,10],[515,15],[515,20],[508,30],[494,37]]],[184,[[239,55],[212,58],[180,54],[153,45],[127,30],[110,10],[103,-10],[103,-20],[105,-30],[110,-40],[117,-50],[133,-62],[154,-72],[175,-77],[196,-78],[223,-74],[244,-67],[269,-55],[289,-40],[303,-25],[310,-10],[311,5],[307,15],[294,30],[279,40],[260,49]]],[184,[[-175,45],[-191,49],[-212,49],[-234,46],[-248,40],[-261,30],[-267,20],[-268,10],[-264,0],[-256,-10],[-244,-19],[-228,-26],[-212,-30],[-180,-32],[-165,-30],[-149,-24],[-138,-18],[-131,-10],[-128,0],[-129,10],[-135,20],[-145,30],[-159,39]]],[213,[[228,45],[202,47],[180,43],[158,35],[136,20],[125,5],[122,-5],[121,-15],[124,-30],[130,-40],[138,-48],[149,-55],[165,-62],[180,-65],[202,-66],[223,-62],[244,-55],[262,-45],[274,-35],[283,-25],[289,-10],[290,0],[287,11],[280,20],[265,32],[249,40]]],[213,[[-186,31],[-202,33],[-212,33],[-224,30],[-234,25],[-241,15],[-241,5],[-238,0],[-225,-10],[-207,-16],[-186,-16],[-169,-10],[-160,0],[-160,10],[-170,23]]],[242,[[218,35],[196,35],[175,30],[159,22],[146,10],[140,0],[138,-15],[143,-30],[154,-41],[165,-48],[180,-53],[196,-54],[212,-53],[228,-49],[244,-41],[253,-35],[263,-25],[269,-15],[271,-5],[269,5],[265,12],[258,20],[244,28]]],[270,[[223,21],[207,23],[191,22],[175,15],[168,10],[160,0],[157,-10],[159,-20],[165,-28],[180,-38],[202,-41],[223,-36],[239,-27],[249,-15],[251,-5],[250,0],[244,10],[239,14]]],[299,[[218,1],[207,4],[202,4],[191,1],[186,-5],[185,-10],[186,-15],[196,-21],[212,-19],[219,-15],[222,-10],[222,-5]]]];
    const route = [[-30,215,0.4],[-25,209,0.6],[-20,203,0.9],[-15,197,1.3],[-10,191,1.7],[-5,186,2.3],[0,182,3.0],[5,178,3.6],[10,174,4.1],[15,172,4.6],[21,170,5.1],[26,168,5.5],[32,167,6.0],[38,166,6.5],[44,166,6.9],[50,165,7.4],[56,164,7.9],[62,163,8.5],[67,162,9.1],[72,161,9.7],[76,160,10.4],[79,157,11.4],[83,154,12.7],[85,149,14.4],[88,145,16.4],[91,140,18.6],[93,135,21.1],[96,131,23.6],[99,128,25.9],[102,126,27.9],[106,125,29.1],[111,124,30.3],[116,124,31.7],[122,124,33.1],[127,124,34.7],[134,123,36.3],[140,123,38.1],[146,123,40.0],[152,123,41.9],[157,122,43.9],[162,122,46.1],[168,120,49.1],[174,118,53.1],[180,116,57.9],[186,113,63.4],[191,110,69.4],[196,106,75.8],[200,103,82.2],[203,99,88.4],[205,96,94.3],[205,93,99.6],[203,90,105.0],[201,87,110.7],[197,84,116.5],[193,81,122.3],[189,78,128.0],[185,75,133.5],[182,72,139.1],[179,69,144.5],[178,67,150.0],[179,65,155.9],[181,63,162.6],[186,61,169.8],[192,59,176.9],[198,57,183.4],[205,56,189.2],[211,54,194.1],[216,52,198.4],[220,50,202.6],[222,48,207.3],[222,46,212.8],[220,44,218.8],[218,42,225.1],[215,40,231.4],[212,37,237.8],[208,35,244.1],[205,32,250.0],[203,30,256.0],[201,27,261.7],[200,24,267.6],[200,21,273.5],[200,18,279.2],[200,15,284.7],[200,12,289.6],[200,9,294.2],[200,5,298.2],[201,1,301.2],[201,-2,303.4],[201,-6,304.8],[202,-10,305.1]];
    const even = (p, n) => { const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const o = [], tot = L[L.length - 1]; let j = 1; for (let i = 0; i < n; i++) { const d = tot * i / (n - 1); while (j < L.length - 1 && L[j] < d) j++; const u = (d - L[j - 1]) / ((L[j] - L[j - 1]) || 1), a = p[j - 1], b = p[j]; o.push(a.map((v, k) => v + (b[k] - v) * u)); } return o; };
    const arc = (x, y, r, a, b) => { const p = []; for (let i = 0; i <= 30; i++) { const t = a + (b - a) * i / 30; p.push([x + Math.cos(t) * r, y + Math.sin(t) * r]); } return p; };
    const box = (w, h, r) => [].concat(arc(w - r, r - h, r, -T / 4, 0), arc(w - r, h - r, r, 0, T / 4), arc(r - w, h - r, r, T / 4, T / 2), arc(r - w, r - h, r, T / 2, T * 0.75), [[w - r, -h]]);
    // Interface parts, each a single line so it can unroll into a piece of contour
    const parts = [arc(0, 0, 1, 0, T), box(1, 1, 0.3), box(1.6, 0.62, 0.61), [[-0.7, -1.1], [-0.7, 0.9], [-0.15, 0.4], [0.75, 0.38], [-0.7, -1.1]]];
    const raw = Array.from({ length: 2048 }, () => R() - 0.5); this.grain = raw.map((v, i) => (v + raw[(i + 1) % 2048] + raw[(i + 2) % 2048] + raw[(i + 3) % 2048]) * 0.5);
    this.top = Math.max(...C.map((c) => c[0])); let id = 0, count = 0;
    this.rings = C.map(([h, p]) => {
      const shut = p.concat([p[0]]); let len = 0; for (let i = 1; i < shut.length; i++) len += Math.hypot(shut[i][0] - shut[i - 1][0], shut[i][1] - shut[i - 1][1]);
      const n = Math.max(18, Math.round(len / 4)), all = even(shut, n + 1), cuts = Math.max(1, Math.round(len / 400)), bits = [], lap = all.concat(all.slice(1, 3));
      for (let c = 0; c < cuts; c++) {
        const a = Math.round(n * c / cuts), b = Math.round(n * (c + 1) / cuts), end = lap.slice(a, b + 3), N = end.length, isPart = N > 20 && id++ % 3 < 2;
        // Scatter through the opening view: a loose grid across the frame, from right beside the viewer to far away
        const slot = count++, col = slot * 4 % 9, row = slot * 2 % 5, near = R(), d = isPart && slot % 13 === 4 ? 430 + near * 120 : 800 + near * 1300, f0 = 800;
        const sx = ((col + 0.15 + R() * 0.7) / 9 - 0.5) * 1700, sy = -330 + (row + 0.1 + R() * 0.8) / 5 * (isPart ? 500 : 560), X = sx * d / f0, V = sy * d / f0, q0 = 520 - d;
        const ce = Math.cos(0.5), se = Math.sin(0.5), ca = Math.cos(-0.95), sa = Math.sin(-0.95), det = -1.06 * ce * ce - se * se, Y = (-1.06 * ce * q0 - se * V) / det, Z = (ce * V - se * q0) / det;
        const pos = [X * ca + Y * sa, -X * sa + Y * ca, Z + 150];
        let shape, size;
        if (isPart) { size = 52 + R() * 62; shape = even(parts[id % parts.length], N).map((q) => [q[0] * size, q[1] * size]); }
        else { size = 110 + R() * 170; const bend = (R() - 0.5) * 1.6, w2 = (R() - 0.5) * 0.5; shape = end.map((q, i) => { const k = i / (N - 1) * 2 - 1; return [k * size, (bend * k * k + w2 * Math.sin(k * 5)) * size * 0.5]; }); }
        const ax = 0.95 + (R() - 0.5) * (isPart ? 1.5 : 2.4), ti = (R() - 0.5) * 1.1, ro = isPart ? (R() - 0.5) * 0.7 : R() * T;
        bits.push({ end, shape, pos, ax, ti, ro, sp: (R() - 0.5) * 0.5, d: R(), jit: end.map(() => [R() - 0.5, R() - 0.5]) });
      }
      return { h, bits, all };
    }).sort((a, b) => a.h - b.h);
    this.route = even(route, 84); this.top3 = route[route.length - 1]; this.rj = this.route.map(() => [R() - 0.5, R() - 0.5]);
    this.dotR = Array.from({ length: 22 }, () => 1 + (R() - 0.5) * 0.16);
// when the climbing point first reaches each height, as a share of the climb
    const reach = (h) => { const n = this.route.length; for (let i = 0; i < n; i++) if (this.route[i][2] >= h) return i / (n - 1); return 1; };
    this.rings.forEach((q) => { q.at = reach(q.h); });
  }
  frame() {
    const cv = this.cv; if (!cv) return;
    const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const now = performance.now(), dt = Math.min(0.1, (now - (this.last || now)) / 1000); this.last = now;
    const clamp = (v) => Math.max(0, Math.min(1, v)), io = (v) => { v = clamp(v); return v * v * v * (v * (v * 6 - 15) + 10); }, mix = (a, b, k) => a + (b - a) * k;
    // Timeline: a short drift, then gathering and climbing as one move
    const still = this.mq.matches, run = this.run += dt * (this.rush ? 3.5 : 1), calm = 1 - clamp(scrollY / 70); let t = run;
    if (still) t = 99;
    this.kick *= Math.exp(-dt * 1.3); this.kx += (this.kick - this.kx) * (1 - Math.exp(-dt * 7));
    const k = still ? 0 : this.kx * calm, cam = io((t - 0.3) / 3.6);
    // One clock for both: the point's climb (0 to 1) also decides when each contour locks in
    const C0 = 1.3, C1 = 4, ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); }, climb = ease((t - C0) / (C1 - C0));
    const when = (a) => { let lo = 0, hi = 1; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; ease(m) < a ? lo = m : hi = m; } return C0 + (C1 - C0) * lo; };
    const x = cv.getContext('2d'), acc = this.accent, narrow = W < 760, S = narrow ? W / 640 : Math.min(W / 1440, H / 860, 1.25);
    const idle = still ? 0 : Math.sin(run * 0.3) * 0.045 * calm;
    const az = mix(-0.95 + Math.min(run, 6) * 0.05, idle, cam) + k * 0.35, el = mix(0.5, 0.27, cam) + Math.sin(cam * Math.PI) * 0.3, dist = mix(520, 1700, cam), foc = mix(narrow ? 620 : 800, 1700, cam) * S;
    const floor = narrow ? 330 + 128 * S : 88 + 376 * S, ox = W * 0.5 - (narrow ? 200 * S * cam : 0), oy0 = mix(H * 0.4, floor, cam), th = mix(150, 0, cam);
    const ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el);
    let oy = oy0;
    // As the shape completes, the view pushes in on the summit and the slopes run off the frame
    const grow = io((t - 2.7) / 2.2), big = narrow ? 1.4 : 1.7; let zoom = 1, ax = 0, ay = 0;
    const to = (px, py, h) => { const X = px * ca - py * sa, Y = px * sa + py * ca, z = h - th, d = dist - (Y * ce + z * se), f = foc / Math.max(1, d); const u = ox + X * f, v = oy + (Y * se - z * ce * 1.06) * f; return [ax + (u - ax) * zoom, ay + (v - ay) * zoom, f * zoom, d]; };
    // raise the view while the foot of the route would sit behind the headline
    { const f0 = to(this.route[0][0], this.route[0][1], this.route[0][2])[1]; oy = oy0 - Math.max(0, f0 - floor - 66 * S) * io((t - 0.2) / 1.1); }
    { const s = to(this.top3[0], this.top3[1], this.top3[2]); ax = s[0]; ay = s[1]; zoom = 1 + (big - 1) * grow; }
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    // p: screen points [x, y, scale, depth]; drawn as rough-edged chalk, cut where it passes the viewer
    const chalk = (p0, j0, w, col, run1 = 6) => {
      // close to the viewer the points spread out, so add smooth in-between points with their own grain
      let p = p0, jit = j0, m = 1; const n0 = p0.length;
      for (let i = 0; i < n0 - 1; i += 3) if (p0[i][3] > 90 && p0[i + 1][3] > 90) m = Math.max(m, Math.min(9, Math.ceil(Math.hypot(p0[i + 1][0] - p0[i][0], p0[i + 1][1] - p0[i][1]) / 5)));
      if (m > 1) {
        p = []; jit = []; const G = this.grain, h0 = Math.floor((j0[0][0] + 0.5) * 2000);
        for (let i = 0; i < n0 - 1; i++) { const a = p0[Math.max(0, i - 1)], b = p0[i], c = p0[i + 1], d = p0[Math.min(n0 - 1, i + 2)];
          for (let q = 0; q < m; q++) { const u = q / m, u2 = u * u, u3 = u2 * u, f = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u3), g = h0 + i * 9 + Math.floor(q * 9 / m); p.push([f(0), f(1), b[2] + (c[2] - b[2]) * u, b[3] + (c[3] - b[3]) * u]); jit.push([G[g % 2048], G[(g * 7 + 311) % 2048]]); } }
        p.push(p0[n0 - 1]); jit.push(j0[n0 - 1]);
      }
      const n = p.length, L = new Array(n), M = new Array(n);
      for (let i = 0; i < n; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const ww = Math.min(13 * S + 3, w * p[i][2]), jg = Math.min(ww * 0.36, 4.2), u = ww * 0.5 + jit[i][0] * jg, v = ww * 0.5 + jit[i][1] * jg; L[i] = [p[i][0] - dy * u, p[i][1] + dx * u]; M[i] = [p[i][0] + dy * v, p[i][1] - dx * v]; }
      x.fillStyle = col;
      for (let i = 0; i < n - 1; i += run1) { const e = Math.min(n - 1, i + run1 + 1); let ok = true; for (let j = i; j <= e; j++) if (p[j][3] < 90) ok = false; if (!ok) continue; x.beginPath(); x.moveTo(L[i][0], L[i][1]); for (let j = i + 1; j <= e; j++) x.lineTo(L[j][0], L[j][1]); for (let j = e; j >= i; j--) x.lineTo(M[j][0], M[j][1]); x.closePath(); x.fill(); }
    };
    x.globalAlpha = 1;
    for (const r of this.rings) {
      const hk = r.h / this.top, tone = 58 + 192 * Math.pow(hk, 1.1), lock = r.lock ?? (r.lock = when(r.at)) ;
      const solid = io((t - lock + 0.35) / 0.6);
      if (solid > 0.01) { x.fillStyle = '#0b0b0b'; x.globalAlpha = solid; for (let q = 3; q >= 0; q--) { x.beginPath(); r.all.forEach((v, i) => { if (i % 2) return; const a = to(v[0], v[1], r.h - q * 5); i ? x.lineTo(a[0], a[1]) : x.moveTo(a[0], a[1]); }); x.closePath(); x.fill(); } x.globalAlpha = 1; }
      for (const b of r.bits) {
        const e = io((t - lock + 1.6 + b.d * 0.2) / 1.6), g = 1 - e, spin = still ? 0 : run * b.sp * g;
        const a1 = b.ax + spin, c1 = Math.cos(a1), s1 = Math.sin(a1), c2 = Math.cos(b.ti), s2 = Math.sin(b.ti), c3 = Math.cos(b.ro + spin * 0.4), s3 = Math.sin(b.ro + spin * 0.4), pts = new Array(b.end.length);
        for (let i = 0; i < pts.length; i++) {
          const v = b.end[i];
          if (g < 0.0005) { pts[i] = to(v[0], v[1], r.h); continue; }
          const q = b.shape[i], u = q[0] * c3 - q[1] * s3, w = q[0] * s3 + q[1] * c3, sx = b.pos[0] + u * c1 - w * s2 * s1, sy = b.pos[1] + u * s1 + w * s2 * c1, sh = b.pos[2] - w * c2;
          pts[i] = to(sx * g + v[0] * e, sy * g + v[1] * e, sh * g + r.h * e);
        }
        const mid = pts[pts.length >> 1], far = Math.round(mix(225, 70, clamp((mid[3] - 500) / 1900))), seen = mix(clamp((mid[3] - 90) / 260), 1, e), c = Math.round(11 + (mix(far, tone, e) - 11) * seen);
        chalk(pts, b.jit, mix(8.5, 2.4 + hk * 2.4, e), 'rgb(' + c + ',' + c + ',' + c + ')');
      }
    }
    x.globalAlpha = 1;
    // keep the headline readable while pieces drift behind it
    const text = cv.parentElement.querySelector('h1').parentElement.offsetTop;
    { const g = x.createLinearGradient(0, text - 130, 0, text + 50), a = Math.max(0.72 * (1 - cam), 0.94 * grow); g.addColorStop(0, 'rgba(11,11,11,0)'); g.addColorStop(1, 'rgba(11,11,11,' + a + ')'); x.fillStyle = g; x.fillRect(0, text - 130, W, H); }
    // The orange point: there from the start, it finds the foot of the mountain, then climbs
    const n = this.route.length, at = climb * (n - 1), i0 = Math.floor(at), land = io((t - 0.2) / 1.2);
    if (climb > 0.004) { const p = this.route.slice(0, i0 + 1).map((v) => to(v[0], v[1], v[2])); if (p.length > 1) {
      // the route fades out just above the headline once the view has moved in
      let ink = acc; if (grow > 0 && /^#[0-9a-f]{6}$/i.test(acc)) { const hex = Math.round(255 * (1 - clamp(grow * 2.5))).toString(16).padStart(2, '0'); ink = x.createLinearGradient(0, text - 95, 0, text + 12); ink.addColorStop(0, acc); ink.addColorStop(1, acc + hex); }
      chalk(p, this.rj, 7.5, ink, 9999); } }
    const a = this.route[i0], b = this.route[Math.min(n - 1, i0 + 1)], fr = at - i0, foot = [mix(a[0], b[0], fr), mix(a[1], b[1], fr), mix(a[2], b[2], fr)];
    const bob = still ? 0 : Math.sin(run * 1.6) * 12, s = to(mix(-60, foot[0], land), mix(-160, foot[1], land), mix(215 + bob, foot[2], land)), pop = Math.sin(clamp((t - 4) / 0.5) * Math.PI) * 0.35, rad = (mix(9, 11, land) + 0) * s[2] * (1 + pop);
    if (t >= END) this.tip = [s[0], s[1], rad];
    if (!this.away) { x.fillStyle = acc; x.beginPath(); this.dotR.forEach((q, i) => { const g = i / 22 * 6.2832; x.lineTo(s[0] + Math.cos(g) * rad * q, s[1] + Math.sin(g) * rad * q); }); x.closePath(); x.fill(); }
  }
}
const cv = document.querySelector('.peak'); if (cv) new Peak(cv);
})();
