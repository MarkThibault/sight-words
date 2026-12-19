'use strict';

// The pictures behind the stickers, drawn in code for whatever shape the screen is: the sky and ground stretch, and the
// things in them keep their shape, so a phone gets a real picture too. Colors stay pastel, so the cream panel and
// the sticker tags stay easy to read. Nothing here looks like a sticker from a set (STICKER_SETS in config.js).
// A scene is a function of the picture's width, height and drawing unit `u` (everything but the sky and ground is
// sized in units, so it's a little bigger on a tablet) that returns SVG shapes. `sceneArt` is the only way in.
const sceneArt = (() => {
  const P = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
  const C = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
  const R = (x, y, w, h, fill, r = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
  const L = (d, stroke, w, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  const at = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
  const grad = (id, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; // the same scatter every time

  // Pieces shared by scenes, drawn around 0,0 in units
  const sun = () => C(0, 0, 13, '#fff3bf') + C(0, 0, 9, '#ffe066') +
    Array.from({ length: 10 }, (_, i) => `<rect x="-1" y="-18" width="2" height="4.5" rx="1" fill="#ffe066" transform="rotate(${i * 36})"/>`).join('');
  const cloud = () => C(-8, 0, 5, '#fff') + C(0, -3.5, 7, '#fff') + C(8, -0.5, 5.5, '#fff') + R(-13, -1, 26.5, 6, '#fff', 3);
  const tree = (leaf = '#a9d99a', dark = '#93cb85') => R(-1.6, -9, 3.2, 10, '#c9a27e', 1) + C(0, -17, 9, leaf) + C(-5.5, -12, 6, leaf) + C(5.5, -12, 6, dark);
  const hill = (W, H, y, amp, color, phase = 0) => {
    let d = `M0 ${H}V${y + Math.sin(phase) * amp}`;
    for (let i = 0; i <= 24; i++) d += `L${(W * i) / 24} ${y + Math.sin((i / 24) * Math.PI * 2 + phase) * amp}`;
    return P(`${d}V${H}Z`, color);
  };
  const waveLine = (x, y, n, u, color, w) => L(`M${x} ${y}${`q${2 * u} ${-1.6 * u} ${4 * u} 0`.repeat(n)}`, color, w);

  const pine = (leaf, snow) => R(-1.4, -4, 2.8, 5, '#bf9c7c') + [[-3, 10, 11], [-10, 8, 10], [-17, 5.6, 9]].map(([y, w, h]) => P(`M${-w} ${y}L0 ${y - h}L${w} ${y}Z`, leaf) +
    (snow ? P(`M${-w * 0.42} ${y - h * 0.58}L0 ${y - h}L${w * 0.42} ${y - h * 0.58}Q0 ${y - h * 0.4} ${-w * 0.42} ${y - h * 0.58}Z`, snow) : '')).join('');
  const twinkle = () => P('M0 -5L1.2 -1.2L5 0L1.2 1.2L0 5L-1.2 1.2L-5 0L-1.2 -1.2Z', '#fff');

  const ART = {
    beach(W, H, u) {
      const sea = H * 0.44, shore = H * 0.6;
      const n = Math.max(3, Math.round(W / (34 * u)));
      const foam = `M0 ${H}V${shore}${`q${W / n / 4} ${-4 * u} ${W / n / 2} 0t${W / n / 2} 0`.repeat(n)}V${H}Z`;
      let o = grad('s', [[0, '#bfe6ff'], [1, '#eef9ff']]) + grad('w', [[0, '#8fd3e8'], [1, '#b9e8ee']]) + grad('g', [[0, '#fdeec4'], [1, '#f6dda2']]);
      o += R(0, 0, W, H, `url(#s)`) + at(W * 0.8, H * 0.17, u, sun()) + at(W * 0.22, H * 0.2, u * 1.1, cloud()) + at(W * 0.55, H * 0.3, u * 0.75, cloud());
      o += P(`M${W * 0.5} ${sea}q${10 * u} ${-11 * u} ${20 * u} ${-5 * u}q${8 * u} ${-5 * u} ${15 * u} ${5 * u}Z`, '#b5dcc0'); // an island far away
      o += R(0, sea, W, H - sea, `url(#w)`);
      for (let i = 0; i < 9; i++) o += waveLine(((i * 0.37 + 0.05) % 0.95) * W, sea + (shore - sea) * (0.18 + (i % 3) * 0.27), 2, u, '#e4f7fb', 0.8 * u);
      o += at(0, -2.6 * u, 1, P(foam, '#fff')) + P(foam, '#e9d9a8') + at(0, 1.4 * u, 1, P(foam, `url(#g)`));
      for (let i = 0; i < 26; i++) o += C(rnd(i, 1) * W, shore + (H - shore) * (0.2 + rnd(i, 2) * 0.78), 0.45 * u, '#e6c98a');
      // towel and umbrella
      const umbrella = P('M-13 4L9 4L15 11L-9 11Z', '#ffb3b3') + P('M-9.5 4L-5.5 4L1 11L-3 11Z M-1.5 4L2.5 4L9 11L5 11Z', '#fff') + L('M0 6L-4 -27', '#d8a978', 1.5) +
        P('M-22 -20C-19 -36 9 -42 16 -27Z', '#ff9f9f') + P('M-14.5 -21.5C-13 -33 -8 -35 -4.5 -34C-6 -31 -6 -27 -6.5 -23.2Z M1.5 -24.6C1 -30 -1 -33 -4.5 -34C3 -35 8 -32 9 -26Z', '#fff5d6');
      o += at(W * 0.25, H * 0.8, u * 1.15, umbrella);
      const cs = '#eccb86', cd = '#dcb66c';
      const castle = R(-12, -9, 24, 10, cs, 1) + R(-14, -15, 7, 16, cs, 1) + R(7, -15, 7, 16, cs, 1) + R(-5, -18, 10, 12, cs, 1) +
        [-14, -11.2, -8.4, 7, 9.8, 12.6].map((x) => R(x, -17, 1.6, 2.6, cs)).join('') + P('M-3 1V-4A3 3 0 0 1 3 -4V1Z', cd) +
        L('M0 -18V-26', '#c9a27e', 0.9) + P('M0.3 -26L7 -23.5L0.3 -21Z', '#8ecae6') + R(-12, -11, 1.8, 3, cd, 0.9) + R(10.2, -11, 1.8, 3, cd, 0.9);
      o += at(W * 0.76, H * 0.78, u * 1.15, castle);
      return o + at(W * 0.57, H * 0.9, u, P('M-4.5 -7H4.5L3.4 1H-3.4Z', '#8ecae6') + L('M-4 -7C-4 -13 4 -13 4 -7', '#74b5d4', 1));
    },
    farm(W, H, u) {
      const h = H * 0.46, f = H * 0.72;
      let o = grad('s', [[0, '#c4e6ff'], [1, '#fdf8e4']]) + R(0, 0, W, H, `url(#s)`);
      o += at(W * 0.17, H * 0.21, u, sun()) + at(W * 0.52, H * 0.17, u, cloud()) + at(W * 0.85, H * 0.27, u * 0.8, cloud());
      o += hill(W, H, h, 4 * u, '#c5e8b7', 0.6) + at(W * 0.12, h + 5 * u, u * 0.7, tree()) + at(W * 0.26, h + 6 * u, u * 0.55, tree());
      o += hill(W, H, h + 10 * u, 3 * u, '#b0dd9d', 3.4);
      const barn = R(17, -31, 11, 32, '#dfe4ea', 1) + P('M17 -31A5.5 6 0 0 1 28 -31Z', '#c3ccd6') + L('M17 -22H28M17 -13H28', '#c9d1da', 0.8) +
        R(-17, -19, 34, 20, '#f2968c') + P('M-20 -18L-13 -31L0 -38L13 -31L20 -18Z', '#f2968c') + L('M-20 -18L-13 -31L0 -38L13 -31L20 -18', '#fff', 2) +
        R(-7, -13, 14, 14, '#fff') + R(-5.8, -11.8, 11.6, 12.8, '#e3776c') + L('M-5.8 -11.8L5.8 1M5.8 -11.8L-5.8 1', '#fff', 1.4) + R(-3.5, -28, 7, 6, '#fff', 0.6) + R(-2.3, -26.8, 4.6, 3.6, '#c9685e');
      o += at(W * 0.63, h + 18 * u, u * 1.15, barn);
      // a ploughed field in front, its rows running to the horizon
      o += hill(W, H, f, 2 * u, '#9fd48a', 1.2);
      for (let i = -6; i < 12; i++) {
        const top = W * 0.32 + i * 4 * u, x = W * 0.3 + i * 15 * u;
        o += P(`M${top} ${f + 7 * u}h${1.8 * u}L${x + 8 * u} ${H}h${-8 * u}Z`, '#e9d3a4');
      }
      o += R(0, f - 5 * u, W, 1.5 * u, '#fff') + R(0, f - u, W, 1.5 * u, '#fff');
      for (let x = 4 * u; x < W; x += 13 * u) o += P(`M${x} ${f + 3.5 * u}V${f - 7 * u}l${1.3 * u} ${-1.6 * u}l${1.3 * u} ${1.6 * u}V${f + 3.5 * u}Z`, '#fff');
      return o + at(W * 0.82, H * 0.87, u, R(-11, -12, 17, 14, '#f3d583', 3) + C(5, -5, 7, '#f8e2a0') + C(5, -5, 4, 'none', 'stroke="#dfb95a" stroke-width="0.9"') + C(5, -5, 1.5, '#dfb95a'));
    },
    sea(W, H, u) {
      let o = grad('s', [[0, '#d6f6f7'], [0.6, '#a6e0e8'], [1, '#8fd0de']]) + grad('r', [[0, '#ffffff'], [1, '#ffffff00']]) + R(0, 0, W, H, `url(#s)`);
      [0.08, 0.34, 0.62, 0.86].forEach((x, i) => { o += P(`M${W * x} 0h${9 * u}l${(i - 2) * 9 * u + 12 * u} ${H * 0.62}h${-20 * u}Z`, `url(#r)`, 'opacity="0.42"'); });
      o += hill(W, H, H * 0.6, 6 * u, '#93d3dd', 0.4) + hill(W, H, H * 0.69, 5 * u, '#7fc6d3', 2.6) + hill(W, H, H * 0.8, 2.4 * u, '#f4e3b5', 1);
      const weed = (x, y, n, c) => { for (let i = 0; i < n; i++) { const tall = (24 + ((i * 7) % 13)) * u; o += L(`M${x + i * 4.2 * u} ${y}c${-5 * u} ${-tall * 0.3} ${5 * u} ${-tall * 0.5} 0 ${-tall}`, c, 2.4 * u); } };
      weed(W * 0.05, H * 0.86, 4, '#8fd3a0'); weed(W * 0.83, H * 0.85, 4, '#9edbab');
      const coral = (c) => L('M0 0V-13M0 -5C-7 -6 -8 -10 -8 -16M0 -8C7 -9 8 -13 8 -19M-8 -10C-12 -11 -13 -13 -13 -17M8 -13C12 -14 13 -16 13 -20M0 -13C-2 -16 -2 -19 -2 -23M0 -13C2 -16 3 -19 3 -21', c, 3.2);
      o += at(W * 0.36, H * 0.84, u, coral('#ffb3c1')) + at(W * 0.75, H * 0.92, u * 0.9, coral('#ffc9a3'));
      o += P(`M${W * 0.42} ${H * 0.84}q${4 * u} ${-13 * u} ${13 * u} ${-9 * u}q${9 * u} 0 ${10 * u} ${9 * u}Z`, '#a9bfc9');
      o += at(W * 0.56, H * 0.89, u * 1.1, P('M-10 -8C-10 -16 10 -16 10 -8Z', '#d9a774') + R(-8, -11, 16, 4, '#ffe066', 2) + [-5, 0, 5].map((x) => C(x, -10, 2.2, '#ffec99')).join('') + R(-10, -8, 20, 10, '#cf9a66', 1) + R(-10, -5.6, 20, 1.5, '#f3cf7a') + R(-1.8, -7, 3.6, 4.4, '#f3cf7a', 0.8));
      o += at(W * 0.2, H * 0.91, u * 0.8, `<g transform="rotate(12)">${P('M0 -7L2 -2.2L7 -2.2L3 1L4.5 6L0 3L-4.5 6L-3 1L-7 -2.2L-2 -2.2Z', '#ffc078', 'stroke="#ffc078" stroke-width="2.4" stroke-linejoin="round"')}</g>`);
      for (let i = 0; i < 16; i++) o += C(rnd(i, 3) * W, H * (0.08 + rnd(i, 4) * 0.6), (1.1 + (i % 4) * 0.6) * u, '#ffffff55', `stroke="#fff" stroke-width="${0.45 * u}"`);
      return o;
    },
    space(W, H, u) {
      let o = grad('s', [[0, '#c9c3f5'], [0.6, '#dcd6fb'], [1, '#f3dff5']]) + R(0, 0, W, H, `url(#s)`);
      for (let i = 0; i < 46; i++) o += C(rnd(i, 5) * W, rnd(i, 6) * H * 0.74, (0.3 + (i % 3) * 0.25) * u, '#fff');
      const star = P('M0 -5L1.2 -1.2L5 0L1.2 1.2L0 5L-1.2 1.2L-5 0L-1.2 -1.2Z', '#fff');
      [[0.3, 0.17, 1], [0.62, 0.4, 0.8], [0.12, 0.5, 0.9], [0.9, 0.5, 1]].forEach(([x, y, s]) => { o += at(W * x, H * y, u * s, star); });
      o += `<clipPath id="p"><circle r="17"/></clipPath>` + at(W * 0.78, H * 0.23, u, `<g transform="rotate(-18)"><g clip-path="url(#p)">${C(0, 0, 17, '#ffcf9f')}${R(-17, -10, 34, 5, '#ffdfbd')}${R(-17, -1, 34, 4, '#f8b98a')}${R(-17, 8, 34, 4, '#ffdfbd')}</g></g>`);
      o += `<clipPath id="e"><circle r="10"/></clipPath>` + at(W * 0.18, H * 0.31, u, `<g clip-path="url(#e)">${C(0, 0, 10, '#9fd4f5')}${P('M-9 -4C-6 -10 0 -8 -1 -4C-2 -1 -5 2 -8 1Z M1 1C5 -2 10 1 8 5C6 9 2 8 1 5Z', '#a9dfae')}</g>`);
      o += L(`M${W * 0.5} ${H * 0.14}l${-15 * u} ${6 * u}`, '#ffffffaa', 2.4 * u) + C(W * 0.5, H * 0.14, 2 * u, '#fff');
      o += hill(W, H, H * 0.68, 4 * u, '#c6b8ec', 2.2) + hill(W, H, H * 0.76, 3 * u, '#d6caf3', 0.2);
      [[0.12, 0.85, 9], [0.45, 0.92, 12], [0.55, 0.82, 6], [0.9, 0.9, 8]].forEach(([x, y, r]) => { o += `<ellipse cx="${W * x}" cy="${H * y}" rx="${r * u}" ry="${r * 0.36 * u}" fill="#bfaee6"/><ellipse cx="${W * x}" cy="${H * y + 0.8 * u}" rx="${r * 0.82 * u}" ry="${r * 0.25 * u}" fill="#cbbcec"/>`; });
      o += at(W * 0.76, H * 0.8, u * 1.1, P('M-14 0A14 14 0 0 1 14 0Z', '#fff') + P('M-10 -3A10 10 0 0 1 -1 -10.5V-3Z M10 -3A10 10 0 0 0 1 -10.5V-3Z', '#bfe3fb') + R(-16, -1, 32, 3.4, '#b4c2f5', 1.5) + L('M0 -14V-20', '#b4c2f5', 1.2) + C(0, -21, 1.8, '#ffb3c1'));
      return o + at(W * 0.3, H * 0.83, u, L('M0 0V-20', '#fff', 1.3) + P('M0.6 -20C5 -23 8 -17 13 -20V-11C8 -8 5 -14 0.6 -11Z', '#ffb3c1'));
    },
    town(W, H, u) {
      const g = H * 0.72;
      let o = grad('s', [[0, '#c9e7ff'], [1, '#fff4e0']]) + R(0, 0, W, H, `url(#s)`);
      o += at(W * 0.82, H * 0.17, u, sun()) + at(W * 0.25, H * 0.18, u, cloud()) + at(W * 0.56, H * 0.26, u * 0.75, cloud());
      for (let x = -4 * u, i = 0; x < W; i++) { // tall buildings far away
        const w = (11 + (i * 5) % 8) * u, h = (40 + (i * 17) % 26) * u;
        o += R(x, g - h, w, h, i % 2 ? '#cfdcf0' : '#dbe5f5', u);
        for (let y = g - h + 4 * u; y < g - 30 * u; y += 5 * u) for (let k = 0; k < 2; k++) o += R(x + w * (0.2 + k * 0.4), y, w * 0.2, 2.4 * u, '#eef4fc');
        x += w + 1.5 * u;
      }
      const walls = ['#ffc9c0', '#ffe8a3', '#bfe3d0', '#d8ccf5', '#ffd8b0'], roofs = ['#e88f86', '#e0b95e', '#86c2a4', '#a996dd', '#e6a66b'];
      for (let x = 2 * u, i = 0; x < W; i++) { // a row of houses and shops
        const w = 22, h = 22 + (i * 7) % 11, k = i % 5, shop = i % 2;
        let b = R(0, -h, w, h, walls[k]) + (shop ? R(-1, -h - 2, w + 2, 3, roofs[k], 1) : P(`M-2 ${-h}L${w / 2} ${-h - 10}L${w + 2} ${-h}Z`, roofs[k]));
        b += [3, 13].map((wx) => R(wx, -h + 4, 6, 6, '#fff', 0.8) + R(wx + 0.9, -h + 4.9, 4.2, 4.2, '#cfe9fb', 0.4)).join('');
        if (shop) {
          b += R(2, -9, 11, 8, '#fff', 0.6) + R(3, -8, 9, 6, '#cfe9fb') + R(15, -10, 5, 10, roofs[k], 0.6);
          for (let a = 0; a < 6; a++) b += P(`M${1 + a * 2.1} -12h2.1v3a1.05 1.05 0 0 1 -2.1 0Z`, a % 2 ? '#fff' : roofs[k]);
        } else b += P('M8 0V-8A3 3 0 0 1 14 -8V0Z', roofs[k]) + C(12.6, -4.5, 0.6, '#fff');
        o += at(x, g, u, b);
        x += (w + (shop ? 9 : 1.5)) * u;
        if (shop) o += at(x - 5.2 * u, g, u * 0.62, tree());
      }
      o += R(0, g, W, 5 * u, '#e9e4dc') + R(0, g + 5 * u, W, H, '#c3c9d3'); // pavement and road
      const mid = (g + 5 * u + H) / 2 - 1.5 * u;
      for (let x = 0; x < W; x += 16 * u) if (x < W * 0.2 - 10 * u || x > W * 0.2 + 20 * u) o += R(x, mid, 9 * u, 1.8 * u, '#fff', 0.9 * u);
      for (let y = g + 7 * u; y < H; y += 5.6 * u) o += R(W * 0.2, y, 17 * u, 3 * u, '#fff', 0.6 * u);
      return o + at(W * 0.13, g + 5 * u, u, R(-0.9, -26, 1.8, 26, '#8d99a8', 0.8) + R(-3.5, -38, 7, 16, '#98a4b3', 2) + C(0, -34.5, 1.9, '#ff9c94') + C(0, -30, 1.9, '#ffe08a') + C(0, -25.5, 1.9, '#8fd9a0'));
    },
    jungle(W, H, u) {
      const g = H * 0.7;
      let o = grad('s', [[0, '#d9f3dc'], [1, '#f2fbe6']]) + grad('w', [[0, '#c9ecf5'], [1, '#a9dcec']]) + R(0, 0, W, H, 'url(#s)');
      o += hill(W, H, H * 0.36, 5 * u, '#c9ebc6', 1.4) + hill(W, H, H * 0.45, 5 * u, '#b7e2b2', 4);
      // a waterfall down a cliff, into a pool
      const fx = W * 0.56;
      o += P(`M${fx - 17 * u} ${g}V${H * 0.36}q${2 * u} ${-7 * u} ${10 * u} ${-7 * u}h${14 * u}q${8 * u} 0 ${10 * u} ${7 * u}V${g}Z`, '#cfc7b4');
      o += R(fx - 7 * u, H * 0.36 - 5 * u, 14 * u, g - H * 0.36 + 6 * u, 'url(#w)', 2 * u);
      for (let i = 0; i < 4; i++) o += L(`M${fx + (-4.5 + i * 3) * u} ${H * 0.36 + (i % 2) * 8 * u}V${g - (4 + (i % 3) * 5) * u}`, '#eefaff', 0.9 * u);
      const bigTree = (leaf, dark) => P('M-3 1C-1 -10 -2 -20 -3 -32H3C2 -20 1 -10 4 1Z', '#c2a07c') + C(-9, -33, 9, dark) + C(9, -33, 9, dark) + C(0, -39, 11, leaf) + C(-7, -31, 6, leaf) + C(8, -30, 5, leaf);
      o += at(W * 0.13, g + 2 * u, u * 1.15, bigTree('#a0d69a', '#8bc887')) + at(W * 0.9, g + 3 * u, u * 1.3, bigTree('#a9dc9c', '#93cf8d'));
      o += hill(W, H, g, 2.5 * u, '#a5d99b', 0.5);
      o += `<ellipse cx="${fx}" cy="${g + 8 * u}" rx="${24 * u}" ry="${6 * u}" fill="#a9dcec"/>` + waveLine(fx - 13 * u, g + 7 * u, 3, u, '#eefaff', 0.8 * u) + waveLine(fx - 2 * u, g + 10 * u, 3, u, '#eefaff', 0.8 * u);
      // vines hanging from the top
      [0.3, 0.42, 0.72].forEach((x, i) => {
        const long = H * (0.14 + (i % 2) * 0.08);
        o += L(`M${W * x} 0q${3 * u} ${long / 2} 0 ${long}`, '#8cc98a', 1.1 * u);
        for (let k = 1; k < 5; k++) o += at(W * x + (k % 2 ? 2 : 0.5) * u, (long * k) / 4.4, u, `<ellipse cx="${k % 2 ? 2 : -2}" cy="0" rx="2.6" ry="1.3" fill="#a0d69a" transform="rotate(${k % 2 ? 25 : -25})"/>`);
      });
      // big leaves and flowers in front
      const fern = (c) => [-58, -30, 0, 30, 58].map((r) => `<g transform="rotate(${r})">${P('M0 0C-5 -7 -4 -15 0 -21C4 -15 5 -7 0 0Z', c)}${L('M0 -1V-17', '#ffffff66', 0.6)}</g>`).join('');
      const flower = (c) => [0, 72, 144, 216, 288].map((r) => `<ellipse cx="0" cy="-3.4" rx="2.3" ry="3.4" fill="${c}" transform="rotate(${r})"/>`).join('') + C(0, 0, 1.8, '#ffe066');
      o += at(W * 0.07, H * 0.97, u * 1.2, fern('#8fcf8c')) + at(W * 0.95, H * 0.98, u * 1.3, fern('#84c684')) + at(W * 0.48, H * 1.01, u, fern('#95d392'));
      return o + at(W * 0.24, H * 0.9, u, flower('#bcc8f7')) + at(W * 0.76, H * 0.88, u, flower('#ffc6a1')) + at(W * 0.34, H * 0.96, u * 0.8, flower('#d9c2f5'));
    },
    garden(W, H, u) {
      const g = H * 0.55;
      let o = grad('s', [[0, '#c9e8ff'], [1, '#fdf6ee']]) + R(0, 0, W, H, 'url(#s)');
      o += at(W * 0.84, H * 0.16, u, sun()) + at(W * 0.2, H * 0.18, u, cloud()) + at(W * 0.52, H * 0.28, u * 0.75, cloud());
      o += hill(W, H, g - 5 * u, 3 * u, '#c5e8b7', 1) + at(W * 0.1, g, u * 0.95, tree()) + at(W * 0.93, g + u, u * 0.85, tree('#b5dfa5', '#a0d192'));
      // a little glass greenhouse
      const glass = R(-15, -17, 30, 18, '#e2f4fb', 0.5) + P('M-17 -17L0 -28L17 -17Z', '#d2edf8') + L('M-15 1V-17M-5 1V-17M5 1V-17M15 1V-17M-15 -8H15M-17 -17L0 -28L17 -17ZM0 -28V-17', '#fff', 1.4) + R(-4.3, -11, 8.6, 12, '#b9dfee') + C(2.6, -5, 0.7, '#fff');
      o += at(W * 0.6, g + 4 * u, u * 1.1, glass) + hill(W, H, g + 3 * u, 1.4 * u, '#b0dd9d', 0.2);
      // a winding path, with flower beds in rows
      o += P(`M${W * 0.6 - 4 * u} ${g + 4 * u}h${8 * u}C${W * 0.6 + 6 * u} ${H * 0.72} ${W * 0.36} ${H * 0.78} ${W * 0.52} ${H}H${W * 0.52 - 24 * u}C${W * 0.22} ${H * 0.78} ${W * 0.6 - 10 * u} ${H * 0.7} ${W * 0.6 - 4 * u} ${g + 4 * u}Z`, '#f3e2bd');
      const tulip = (c) => L('M0 0V-9', '#8cc98a', 1) + P('M0 -1C-4 -2 -4 -6 -4 -7C-1 -6 0 -4 0 -1ZM0 -1C4 -2 4 -5 4 -6C1 -5 0 -3 0 -1Z', '#9bd496') + P('M-3 -14.5L-1.5 -12.5L0 -15L1.5 -12.5L3 -14.5C3.6 -10 2 -8.4 0 -8.4C-2 -8.4 -3.6 -10 -3 -14.5Z', c);
      const colors = ['#ff9fb0', '#ffc78f', '#d5b8f2', '#ffe08a', '#ffb7d5'];
      [[0.72, 0.8], [0.84, 1]].forEach(([y, s], row) => {
        for (let x = 4 * u, i = row; x < W; x += 8.5 * u * s, i++) {
          const bend = W * (row ? 0.43 : 0.5), gap = (row ? 21 : 15) * u;
          if (Math.abs(x - bend + gap * 0.25) > gap) o += at(x, H * y + (i % 2) * 1.6 * u, u * s, tulip(colors[i % 5]));
        }
      });
      // a watering can
      const can = L('M8 -10C15 -12 15 -2 8 -3', '#7fb7d6', 1.6) + P('M-8 -12H8V1H-8Z', '#93c9e6') + P('M-8 -3L-17 -11L-15.5 -12.6L-8 -8Z', '#93c9e6') + P('M-19 -10.5L-14.5 -15L-13.5 -13.5L-17.8 -9.2Z', '#7fb7d6') + L('M-5 -12C-5 -17 5 -17 5 -12', '#7fb7d6', 1.6) + R(-8, -7, 16, 1.8, '#b5dcf0');
      return o + at(W * 0.8, H * 0.96, u, can);
    },
    party(W, H, u) {
      const f = H * 0.74;
      let o = R(0, 0, W, H, '#fdf1fa');
      for (let x = 0, i = 0; x < W; x += 9 * u, i++) if (i % 2) o += R(x, 0, 9 * u, f, '#f9e6f5');
      // two strings of flags
      const flags = (y, sag, start) => {
        const c = ['#ffadad', '#ffe08a', '#a8dcb5', '#a5cdf5', '#d3b8f0'], n = Math.max(6, Math.round(W / (13 * u)));
        const yAt = (t) => y + sag * 4 * t * (1 - t);
        let s = '';
        for (let i = 0; i < n; i++) {
          const a = (i + 0.12) / n, b = (i + 0.88) / n, m = (a + b) / 2;
          s += P(`M${W * a} ${yAt(a)}L${W * b} ${yAt(b)}L${W * m} ${yAt(m) + 10 * u}Z`, c[(i + start) % 5]);
        }
        return L(`M0 ${y}Q${W / 2} ${y + sag * 2} ${W} ${y}`, '#c9b3cf', 0.8 * u) + s;
      };
      o += flags(H * 0.13, 9 * u, 0) + flags(H * 0.27, 7 * u, 2);
      // curly streamers from the top
      [[0.1, '#ffc0cb'], [0.9, '#a5cdf5'], [0.5, '#ffe08a']].forEach(([x, c], i) => { o += L(`M${W * x} 0${`q${4 * u} ${2.5 * u} 0 ${5 * u}t0 ${5 * u}`.repeat(3 - (i === 2))}`, c, 1.6 * u); });
      for (let i = 0; i < 34; i++) o += `<rect x="${-1.1 * u}" y="${-0.6 * u}" width="${2.2 * u}" height="${1.2 * u}" rx="${0.3 * u}" fill="${['#ffadad', '#ffe08a', '#a8dcb5', '#a5cdf5', '#d3b8f0'][i % 5]}" transform="translate(${rnd(i, 7) * W} ${H * 0.2 + rnd(i, 8) * H * 0.5}) rotate(${rnd(i, 9) * 180})"/>`;
      // the floor, a rug and a pile of presents
      o += R(0, f, W, H - f, '#f3dcc0') + R(0, f - 2 * u, W, 2.6 * u, '#fff');
      for (let y = f + 7 * u; y < H; y += 8 * u) o += R(0, y, W, 0.6 * u, '#e8cba8');
      o += `<ellipse cx="${W / 2}" cy="${(f + H) / 2 + 2 * u}" rx="${Math.min(W * 0.45, 62 * u)}" ry="${9 * u}" fill="#cfe3fa"/><ellipse cx="${W / 2}" cy="${(f + H) / 2 + 2 * u}" rx="${Math.min(W * 0.38, 53 * u)}" ry="${6.6 * u}" fill="#e2eefc"/>`;
      const gift = (w, h, c, r) => R(-w / 2, -h, w, h, c, 1) + R(-w / 2 - 1, -h, w + 2, h * 0.24, c, 0.8) + R(-w / 2 - 1, -h + h * 0.24, w + 2, 0.8, '#00000012') + R(-1.6, -h, 3.2, h, r) +
        P(`M0 ${-h}C-8 ${-h - 8} -10 ${-h - 1} 0 ${-h}ZM0 ${-h}C8 ${-h - 8} 10 ${-h - 1} 0 ${-h}Z`, r) + C(0, -h - 0.4, 1.4, r);
      o += at(W * 0.16, f + 8 * u, u * 1.1, gift(20, 17, '#a5cdf5', '#fff')) + at(W * 0.29, f + 12 * u, u, gift(15, 12, '#ffb3b3', '#fff0c2')) + at(W * 0.83, f + 8 * u, u * 1.15, gift(17, 22, '#cdb5ef', '#ffe08a')) + at(W * 0.7, f + 13 * u, u, gift(16, 11, '#a8dcb5', '#fff'));
      const hat = P('M-7 0L0 -18L7 0Z', '#ffd27a') + P('M-5 -5L3.8 -8L2.6 -11L-3.6 -9ZM-6.6 -1L5.6 -4.4L6.6 -1.6L4 0H-7Z', '#ff9fb0') + C(0, -18.5, 2.4, '#a5cdf5');
      return o + at(W * 0.5, (f + H) / 2 + 3 * u, u, hat);
    },
    snow(W, H, u) {
      const g = H * 0.62;
      let o = grad('s', [[0, '#cfe3fb'], [1, '#eff6ff']]) + R(0, 0, W, H, 'url(#s)');
      o += at(W * 0.25, H * 0.15, u, cloud()) + at(W * 0.7, H * 0.22, u * 0.85, cloud());
      const peak = (x, w, h, c) => { const y = g + 6 * u; return P(`M${x - w} ${y}L${x} ${y - h}L${x + w} ${y}Z`, c) + P(`M${x} ${y - h}L${x - w * 0.3} ${y - h * 0.7}l${w * 0.13} ${h * 0.05}l${w * 0.1} ${-h * 0.06}l${w * 0.1} ${h * 0.09}l${w * 0.12} ${-h * 0.08}L${x + w * 0.3} ${y - h * 0.7}Z`, '#fff'); };
      o += peak(W * 0.2, 40 * u, 48 * u, '#bccfe8') + peak(W * 0.82, 44 * u, 52 * u, '#b5c9e5') + peak(W * 0.52, 34 * u, 36 * u, '#c8d8ee');
      o += hill(W, H, g, 3 * u, '#e6effb', 0.3);
      [[0.06, 8, 1], [0.19, 5, 0.8], [0.93, 8, 1.1], [0.79, 5, 0.75]].forEach(([x, y, s]) => { o += at(W * x, g + y * u, u * s, pine('#9ccdb4', '#fff')); });
      // a cabin with a warm window
      const cabin = R(7, -27, 5, 10, '#c98f7d') + R(6.3, -28.5, 6.4, 2.6, '#fff', 1) + R(-14, -14, 28, 15, '#d9a98a') + L('M-14 -9.5H14M-14 -5H14', '#c9967a', 0.7) + P('M-18 -13L0 -26L18 -13L15.5 -10.5L0 -21L-15.5 -10.5Z', '#fff') + P('M-14 -11.5L0 -21L14 -11.5V-10H-14Z', '#d9a98a') + R(-10, -10, 7, 6.4, '#ffe9a8', 0.8) + L('M-6.5 -10V-3.6M-10 -6.8H-3', '#fff', 0.9) + R(3, -10, 7, 11, '#b77c69', 0.8) + C(8.4, -4.5, 0.6, '#ffe9a8');
      o += at(W * 0.6, g + 9 * u, u * 1.1, cabin);
      o += hill(W, H, H * 0.76, 2.6 * u, '#f7fbff', 2.4) + hill(W, H, H * 0.88, 2 * u, '#eaf2fc', 5);
      const snowman = C(0, -7, 8, '#fff', 'stroke="#d5e2f3" stroke-width="0.8"') + C(0, -19, 5.8, '#fff', 'stroke="#d5e2f3" stroke-width="0.8"') + L('M-7.5 -10L-15 -16M-13 -14.4L-15.5 -13M7.5 -10L15 -15M13 -13.6L15.4 -12', '#b08d6f', 1) + R(-5.5, -25.4, 11, 1.8, '#7d8fae', 0.8) + R(-3.6, -32, 7.2, 7, '#7d8fae', 0.8) + R(-3.6, -27.4, 7.2, 1.6, '#ffadad') + C(-2, -20, 0.75, '#55617a') + C(2, -20, 0.75, '#55617a') + P('M0 -18.8L6 -17.6L0 -17Z', '#ffb06b') + [-11, -7.5, -4].map((y) => C(0, y, 0.85, '#7d8fae')).join('');
      o += at(W * 0.25, H * 0.88, u * 1.15, snowman);
      const flake = (x, y, r) => [0, 60, 120].map((a) => `<rect x="${x - 0.35 * u}" y="${y - r}" width="${0.7 * u}" height="${2 * r}" rx="${0.35 * u}" fill="#fff" transform="rotate(${a} ${x} ${y})"/>`).join('');
      for (let i = 0; i < 30; i++) o += i % 4 ? C(rnd(i, 10) * W, rnd(i, 11) * H * 0.8, (0.6 + (i % 3) * 0.35) * u, '#fff') : flake(rnd(i, 10) * W, rnd(i, 11) * H * 0.6, 2.6 * u);
      return o;
    },
    pond(W, H, u) {
      const g = H * 0.42;
      let o = grad('s', [[0, '#c9e9fb'], [1, '#f6fbea']]) + grad('w', [[0, '#b4e3e6'], [1, '#8fcfdb']]) + R(0, 0, W, H, 'url(#s)');
      o += at(W * 0.82, H * 0.14, u, sun()) + at(W * 0.22, H * 0.15, u, cloud()) + at(W * 0.55, H * 0.22, u * 0.7, cloud());
      o += hill(W, H, g - 8 * u, 3 * u, '#cdebc0', 2) + [0.07, 0.2, 0.9].map((x, i) => at(W * x, g - (i === 1 ? 2 : 0) * u, u * (1.05 - i * 0.12), tree())).join('') + hill(W, H, g, 2 * u, '#b4df9f', 0.3);
      // the water, with a bank all round the far side
      o += P(`M0 ${H}V${g + 14 * u}C${W * 0.2} ${g + 4 * u} ${W * 0.75} ${g + 3 * u} ${W} ${g + 12 * u}V${H}Z`, '#e7d9ae') + P(`M0 ${H}V${g + 17 * u}C${W * 0.2} ${g + 7 * u} ${W * 0.75} ${g + 6 * u} ${W} ${g + 15 * u}V${H}Z`, 'url(#w)');
      for (let i = 0; i < 9; i++) o += waveLine((0.04 + rnd(i, 12) * 0.82) * W, g + 20 * u + (H - g - 26 * u) * ((i + 0.5) / 9), 2, u, '#d9f3f5', 0.8 * u);
      // a little jetty
      const jx = W * 0.6;
      o += [-8, 8].map((x) => R(jx + x * u - u, g + 8 * u, 2 * u, 25 * u, '#b98f6c', 0.6 * u)).join('') + P(`M${jx - 7 * u} ${g + 5 * u}h${14 * u}l${4 * u} ${20 * u}h${-22 * u}Z`, '#dcb58e');
      for (let i = 1; i < 6; i++) { const y = g + (5 + i * 3.5) * u, w = 7 + i * 0.7; o += R(jx - w * u, y, 2 * w * u, 0.6 * u, '#c69c75'); }
      const pad = (c, flower) => `<ellipse rx="9" ry="3.6" fill="${c}"/>` + P('M0 0L9.5 -1.6L8.6 2Z', '#9ad6de') + (flower ? [-50, -25, 0, 25, 50].map((r) => `<ellipse cx="-2" cy="-4" rx="1.5" ry="3.6" fill="${Math.abs(r) === 50 ? '#ffc2d4' : '#ffdbe6'}" transform="rotate(${r} -2 -1)"/>`).join('') + C(-2, -2, 1.1, '#ffe08a') : '');
      [[0.2, 0.7, 1.1, 1], [0.42, 0.78, 0.9, 0], [0.82, 0.74, 1, 0], [0.7, 0.88, 1.25, 1], [0.12, 0.9, 1, 0], [0.4, 0.95, 1.1, 0]].forEach(([x, y, s, f], i) => { o += at(W * x, H * y, u * s, pad(i % 2 ? '#9bd49a' : '#8ccb93', f)); });
      // bulrushes at the edges
      const rushes = (n) => Array.from({ length: n }, (_, i) => { const x = i * 4 - n * 2, h = 24 + ((i * 7) % 11); return L(`M${x} 0Q${x + 1} ${-h / 2} ${x + (i % 2 ? 2 : -1)} ${-h}`, '#93c98a', 1.2) + (i % 2 ? '' : R(x - 2.4, -h - 5, 2.9, 8, '#c39a76', 1.4)); }).join('') + P('M-9 0C-12 -8 -12 -14 -15 -19C-8 -14 -6 -8 -5 0ZM8 0C10 -8 12 -13 15 -17C13 -10 13 -5 12 0Z', '#a7d79c');
      return o + at(W * 0.04 + 4 * u, H * 0.81, u, rushes(5)) + at(W * 0.97 - 5 * u, H * 1.0, u * 1.2, rushes(5));
    },
    camp(W, H, u) {
      const g = H * 0.58;
      let o = grad('s', [[0, '#c5cff5'], [0.6, '#e6dcf8'], [1, '#fde9df']]) + R(0, 0, W, H, 'url(#s)');
      for (let i = 0; i < 34; i++) o += C(rnd(i, 13) * W, rnd(i, 14) * H * 0.42, (0.35 + (i % 3) * 0.25) * u, '#fff');
      o += at(W * 0.8, H * 0.15, u, C(0, 0, 10, '#fff8db') + C(-3, -2, 2, '#f6ecc2') + C(3.4, 3, 1.5, '#f6ecc2') + C(3, -4.5, 1.1, '#f6ecc2')) + at(W * 0.3, H * 0.14, u, twinkle()) + at(W * 0.55, H * 0.26, u * 0.8, twinkle());
      o += hill(W, H, g - 14 * u, 6 * u, '#cbd0ee', 2.6) + hill(W, H, g - 5 * u, 4 * u, '#b9d3d3', 0.4);
      for (let x = 3 * u, i = 0; x < W + 8 * u; x += (11 + (i * 5) % 5) * u, i++) o += at(x, g + 2 * u, u * (0.85 + ((i * 3) % 4) * 0.1), pine(i % 2 ? '#a3cfb4' : '#93c4a8'));
      o += hill(W, H, g, 2 * u, '#b5dba4', 1);
      o += at(W * 0.06, H * 0.8, u * 1.5, pine('#86bb9b')) + at(W * 0.95, H * 0.77, u * 1.4, pine('#8dc0a1'));
      // a lake, then the fire with logs to sit on
      o += `<ellipse cx="${W * 0.64}" cy="${g + 9 * u}" rx="${Math.min(W * 0.26, 36 * u)}" ry="${5 * u}" fill="#b4dcec"/>` + waveLine(W * 0.6, g + 8 * u, 2, u, '#e3f5fb', 0.7 * u) + waveLine(W * 0.68, g + 11 * u, 2, u, '#e3f5fb', 0.7 * u);
      const log = (w) => R(-w / 2, -5, w, 6, '#c79f7d', 3) + `<ellipse cx="${w / 2 - 1.8}" cy="-2" rx="1.9" ry="3" fill="#ecd2b4"/><ellipse cx="${w / 2 - 1.8}" cy="-2" rx="0.9" ry="1.6" fill="none" stroke="#c79f7d" stroke-width="0.5"/>`;
      const fire = C(0, -7, 20, '#ffe9a8', 'opacity="0.28"') + C(0, -7, 14, '#ffe9a8', 'opacity="0.45"') + P('M-7 -1C-11 -9 -4 -12 -4 -19C1 -16 2 -12 3 -10C4 -12 4 -13 4.4 -14C9 -9 9 -4 6 -1Z', '#ffb27a') + P('M-3.6 -1C-6 -6 -1 -8 -1 -12C3 -8 5 -5 3 -1Z', '#ffe08a') + L('M-9 1L8 -3M-8 -3L9 1', '#b98d6a', 2.8) + [-11, -6, 0, 6, 11].map((x) => C(x, 2.4, 2.3, '#c5c9d4')).join('');
      o += at(W * 0.46, H * 0.83, u * 1.15, fire) + at(W * 0.22, H * 0.88, u * 1.1, log(24)) + at(W * 0.74, H * 0.89, u * 1.1, log(22));
      const sign = R(-1.2, -14, 2.4, 15, '#c09773', 0.6) + P('M-10 -20H7L11 -16.5L7 -13H-10Z', '#dcb58e') + L('M-6.5 -16.5H4', '#b98d6a', 1.1);
      return o + at(W * 0.83, H * 0.75, u, sign);
    },
    music(W, H, u) {
      const f = H * 0.7;
      let o = grad('s', [[0, '#e3d8fa'], [1, '#f8e6f6']]) + grad('b', [[0, '#fffbe0'], [1, '#fffbe000']]) + grad('c', [[0, '#f59fae'], [1, '#f7b4bf']]) + R(0, 0, W, H, 'url(#s)');
      // spotlights
      [[0.28, 0.4], [0.72, 0.6], [0.5, 0.5]].forEach(([x, to]) => { o += P(`M${W * x - 2 * u} ${6 * u}h${4 * u}L${W * to + 22 * u} ${f + 8 * u}h${-44 * u}Z`, 'url(#b)', 'opacity="0.75"'); });
      // notes floating up
      const note = (c) => `<ellipse cx="-2" cy="0" rx="2.7" ry="2" fill="${c}" transform="rotate(-18 -2 0)"/>` + L('M0.3 -0.6V-11C3 -10 5 -8 4.4 -5', c, 1.2);
      const pair = (c) => [-5, 4].map((x) => `<ellipse cx="${x}" cy="0" rx="2.6" ry="2" fill="${c}" transform="rotate(-18 ${x} 0)"/>`).join('') + L('M-2.8 -0.6V-10L6.2 -12V-0.6', c, 1.2) + L('M-2.8 -10L6.2 -12', c, 2.4);
      [[0.3, 0.25, 1, '#a9c4f5', 0], [0.5, 0.16, 1.1, '#c3a8ee', 1], [0.68, 0.3, 1, '#f7b0c8', 0], [0.4, 0.42, 0.9, '#9bd6bb', 1], [0.62, 0.48, 0.9, '#ffcb8a', 0]].forEach(([x, y, s, c, two]) => { o += at(W * x, H * y + 10 * u, u * s * 0.9, two ? pair(c) : note(c)); });
      // the stage
      o += R(0, f, W, H - f, '#eac9a2') + R(0, f, W, 2.4 * u, '#f7e0c3');
      for (let y = f + 8 * u, gap = 6 * u; y < H; y += gap, gap *= 1.2) o += R(0, y, W, 0.6 * u, '#d9b387');
      const bulbs = Math.round(W / (13 * u));
      for (let i = 0; i < bulbs; i++) { const x = (W * (i + 0.5)) / bulbs; o += C(x, H - 4 * u, 4.2 * u, '#fff3bf', 'opacity="0.6"') + C(x, H - 4 * u, 2 * u, '#ffe066'); }
      // curtains at the sides and along the top
      const cw = Math.min(W * 0.2, 30 * u);
      const curtain = (m) => `<g transform="${m}">${P(`M0 0H${cw}C${cw * 1.02} ${f * 0.35} ${cw * 0.8} ${f * 0.5} ${cw * 0.5} ${f * 0.62}C${cw * 0.75} ${f * 0.75} ${cw * 0.75} ${f * 0.9} ${cw * 0.72} ${f + 5 * u}H0Z`, 'url(#c)')}${[0.25, 0.5, 0.75].map((k) => L(`M${cw * k} 0C${cw * k} ${f * 0.35} ${cw * k * 0.8} ${f * 0.5} ${cw * k * 0.55} ${f * 0.6}`, '#e98a9b', 0.8 * u)).join('')}${R(0, f * 0.6, cw * 0.56, 3.4 * u, '#ffe08a', 1.5 * u)}</g>`;
      o += curtain('') + curtain(`translate(${W} 0) scale(-1 1)`);
      const n = Math.max(4, Math.round(W / (26 * u))), sw = W / n;
      o += P(`M0 0H${W}V${7 * u}${`q${-sw / 2} ${12 * u} ${-sw} 0`.repeat(n)}Z`, '#f59fae') + L(`M${W} ${7 * u}${`q${-sw / 2} ${12 * u} ${-sw} 0`.repeat(n)}`, '#ffe08a', 1.2 * u);
      const speaker = R(-9, -27, 18, 28, '#8f93b8', 2) + C(0, -19.5, 4, '#c6c9e2') + C(0, -19.5, 1.7, '#8f93b8') + C(0, -8, 6.5, '#c6c9e2') + C(0, -8, 3, '#8f93b8');
      o += at(W * 0.19, f + 9 * u, u, speaker) + at(W * 0.81, f + 9 * u, u, speaker);
      const mic = L('M0 0V-27', '#9a9fbd', 1.3) + `<ellipse rx="7" ry="1.9" fill="#9a9fbd"/>` + R(-1.6, -34, 3.2, 8, '#7f84a8', 1) + C(0, -35.5, 3.5, '#c6c9e2') + L('M-3 -36.5H3M-2.6 -34.5H2.6', '#9a9fbd', 0.5);
      return o + at(W * 0.5, f + 12 * u, u * 1.1, mic);
    },
    castle(W, H, u) {
      const g = H * 0.66;
      let o = grad('s', [[0, '#e3d4fa'], [0.6, '#fbe0ef'], [1, '#fff1e3']]) + R(0, 0, W, H, 'url(#s)');
      const bow = Math.min(W * 0.62, H * 0.6);
      ['#ffc2c8', '#ffdcae', '#fff3b5', '#c9ecc7', '#c3dffa', '#dccbf7'].forEach((c, i) => { o += C(W * 0.5, g + 4 * u, bow - i * 3.2 * u, 'none', `stroke="${c}" stroke-width="${3.3 * u}" opacity="0.8"`); });
      o += at(W * 0.16, H * 0.2, u, cloud()) + at(W * 0.85, H * 0.15, u, cloud()) + [[0.35, 0.12, 0.9], [0.66, 0.2, 0.8], [0.08, 0.4, 0.8], [0.92, 0.36, 1]].map(([x, y, s]) => at(W * x, H * y, u * s, twinkle())).join('');
      o += hill(W, H, g - 8 * u, 5 * u, '#d4ecc9', 3.2) + hill(W, H, g, 2.5 * u, '#bfe3ae', 0.8);
      const wall = '#f6eefb', shade = '#e4d6f2', roofs = ['#f5a9c0', '#b7a4ea'];
      const tower = (x, w, h, r) => R(x - w / 2, -h, w, h + 1, wall, 0.6) + R(x + w * 0.22, -h, w * 0.28, h + 1, shade) + P(`M${x - w / 2 - 1.8} ${-h}L${x} ${-h - w * 1.35}L${x + w / 2 + 1.8} ${-h}Z`, r) +
        L(`M${x} ${-h - w * 1.35}v-5`, '#c9b3cf', 0.7) + P(`M${x + 0.3} ${-h - w * 1.35 - 5}l5 1.7l-5 1.7Z`, '#ffd27a') + P(`M${x - 1.6} ${-h + 10}v-4a1.6 1.6 0 0 1 3.2 0v4Z`, '#a9c8ee');
      const battlement = (x, w, y) => Array.from({ length: Math.round(w / 4) }, (_, i) => R(x + i * 4, y - 2.4, 2.4, 3, wall)).join('');
      const castle = tower(-13, 9, 37, roofs[1]) + tower(13, 9, 37, roofs[1]) + tower(0, 12, 46, roofs[0]) + R(-22, -22, 44, 23, wall) + battlement(-21.2, 44, -22) + R(-22, -19.4, 44, 1, shade) + tower(-24, 10, 27, roofs[0]) + tower(24, 10, 27, roofs[0]) +
        P('M-6 1V-9A6 6 0 0 1 6 -9V1Z', '#cfa98b') + L('M0 -14.6V1M-6 -7H6', '#b98f73', 0.7) + [-13, 13].map((x) => P(`M${x - 1.8} -7v-5a1.8 1.8 0 0 1 3.6 0v5Z`, '#a9c8ee')).join('');
      const cs = Math.min(1.15, W / (u * 66), g / (u * 72)); // the whole castle always fits
      o += at(W * 0.5, g + 3 * u, u * cs, castle);
      o += P(`M${W * 0.5 - 6 * u} ${g + 4 * u}h${12 * u}C${W * 0.5 + 10 * u} ${H * 0.82} ${W * 0.5 + 20 * u} ${H * 0.88} ${W * 0.5 + 22 * u} ${H}h${-44 * u}C${W * 0.5 - 20 * u} ${H * 0.88} ${W * 0.5 - 10 * u} ${H * 0.82} ${W * 0.5 - 6 * u} ${g + 4 * u}Z`, '#f5e6c8');
      const bush = C(-6, -3, 5, '#a9d99a') + C(0, -5, 6.5, '#a9d99a') + C(6, -3, 5, '#93cb85') + R(-10, -3.5, 20, 4.5, '#a9d99a', 2) + [[-5, -4], [1, -7], [5, -2], [-1, -2]].map(([x, y], i) => C(x, y, 1.2, i % 2 ? '#fff' : '#ffb7d0')).join('');
      [[0.12, 0.8, 1.1], [0.88, 0.8, 1.1], [0.2, 0.93, 1.25], [0.82, 0.94, 1.25]].forEach(([x, y, s]) => { o += at(W * x, H * y, u * s, bush); });
      return o;
    },
    breakfast(W, H, u) {
      const t = H * 0.6;
      let o = R(0, 0, W, H, '#fdf3dc');
      for (let x = 6 * u; x < W; x += 12 * u) for (let y = 6 * u; y < t; y += 12 * u) o += C(x + ((Math.round(y / u / 12) % 2) * 6) * u, y, 0.9 * u, '#f6e3b8');
      // a sunny window with curtains
      const ww = Math.min(W * 0.62, 84 * u), wh = t * 0.56, wx = (W - ww) / 2, wy = H * 0.11;
      o += grad('s', [[0, '#bfe3ff'], [1, '#eef9ff']]) + `<clipPath id="v"><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}"/></clipPath>` + R(wx - 2.5 * u, wy - 2.5 * u, ww + 5 * u, wh + 5 * u, '#fff', 2 * u) +
        `<g clip-path="url(#v)">${R(wx, wy, ww, wh, 'url(#s)')}${at(wx + ww * 0.72, wy + wh * 0.4, u * 0.8, sun())}${at(wx + ww * 0.3, wy + wh * 0.35, u * 0.7, cloud())}${P(`M${wx} ${wy + wh}V${wy + wh * 0.8}Q${wx + ww * 0.3} ${wy + wh * 0.62} ${wx + ww * 0.55} ${wy + wh * 0.84}T${wx + ww} ${wy + wh * 0.76}V${wy + wh}Z`, '#b9e2a8')}</g>` +
        R(wx + ww / 2 - 0.9 * u, wy, 1.8 * u, wh, '#fff') + R(wx - 5 * u, wy + wh + 1.5 * u, ww + 10 * u, 3 * u, '#fff', 1.2 * u);
      const drape = (m) => `<g transform="${m}">${P(`M0 0H${ww * 0.3}C${ww * 0.26} ${wh * 0.4} ${ww * 0.16} ${wh * 0.6} ${3 * u} ${wh * 0.66}V${wh + 3 * u}H${-4 * u}V0Z`, '#ffc1b5')}${L(`M${ww * 0.2} ${u}C${ww * 0.17} ${wh * 0.35} ${ww * 0.1} ${wh * 0.5} ${2 * u} ${wh * 0.6}`, '#f5a99b', 0.7 * u)}</g>`;
      o += drape(`translate(${wx} ${wy - 3 * u})`) + drape(`translate(${wx + ww} ${wy - 3 * u}) scale(-1 1)`) + R(wx - 7 * u, wy - 4.5 * u, ww + 14 * u, 2 * u, '#d9b48f', u);
      // the table, with a checked cloth
      o += R(0, t, W, H - t, '#fff');
      const q = 9 * u;
      for (let x = 0, i = 0; x < W; x += q, i++) if (i % 2) o += R(x, t, q, H - t, '#ffb9b9', 0, 'opacity="0.45"');
      for (let y = t, i = 0; y < H; y += q, i++) if (i % 2) o += R(0, y, W, q, '#ffb9b9', 0, 'opacity="0.45"');
      o += R(0, t - 1.2 * u, W, 2.4 * u, '#f7a8a8');
      const teapot = L('M10 -14C18 -16 18 -5 10 -5', '#8fc3dd', 2) + P('M-9 -8C-15 -8 -13 -15 -18 -16L-16 -18.4C-11 -17 -11 -13 -8 -13Z', '#a7d5ea') + `<ellipse cy="-9" rx="11.5" ry="10" fill="#a7d5ea"/>` + R(-6, -1.4, 12, 2.4, '#8fc3dd', 1) + P('M-6 -18A6 4.4 0 0 1 6 -18Z', '#8fc3dd') + C(0, -23, 1.6, '#ffe08a') + [-5, 0, 5].map((x) => C(x, -9, 1.5, '#fff')).join('');
      const cup = `<ellipse rx="8.5" ry="2.2" fill="#f5e0b8"/>` + L('M5 -7C10 -8 10 -2 5 -3', '#ffcf87', 1.4) + P('M-6 -9H6C6 -2 4 0 0 0C-4 0 -6 -2 -6 -9Z', '#ffdc9c') + L('M-2 -12C-4 -14 0 -16 -2 -18M2.4 -12C0.4 -14 4.4 -16 2.4 -18', '#ffffffcc', 1);
      const toast = `<ellipse rx="14" ry="4.6" fill="#dfeefa"/><ellipse rx="10" ry="3" fill="#f3f9fe"/>` + P('M-8 -1V-9C-11 -10 -10 -15 -5 -15H5C10 -15 11 -10 8 -9V-1Z', '#e3b27c') + P('M-6.2 -2.4V-9.6C-8.4 -10.6 -7.6 -13.4 -4.6 -13.4H4.6C7.6 -13.4 8.4 -10.6 6.2 -9.6V-2.4Z', '#f9e0b6') + P('M-4 -4C-5 -9 -3 -12 0 -11C4 -12 5 -9 4 -6C3 -3 -2 -3 -4 -4Z', '#f59bb0');
      const jam = R(-5.5, -12, 11, 13, '#f59bb0', 2) + R(-6, -15.4, 12, 4, '#fff0c2', 1) + R(-4, -9, 8, 6, '#fff', 0.8) + C(0, -6, 1.7, '#f59bb0');
      const vase = P('M-3.6 -11H3.6C3 -7 6 -5 5 1H-5C-6 -5 -3 -7 -3.6 -11Z', '#cdb9f0') + L('M0 -11V-19M-1 -11L-5 -17M1 -11L5 -18', '#9bcf93', 0.9) + [[0, -21, '#ffe08a'], [-6, -18.6, '#fff'], [6, -19.6, '#fff']].map(([x, y, c]) => [0, 72, 144, 216, 288].map((r) => C(x + 2 * Math.sin(r * 0.01745), y + 2 * Math.cos(r * 0.01745), 1.6, c)).join('') + C(x, y, 1.2, '#ffb86b')).join('');
      o += at(W * 0.22, H * 0.76, u * 1.15, teapot) + at(W * 0.5, H * 0.7, u, vase) + at(W * 0.8, H * 0.73, u * 1.05, jam) + at(W * 0.7, H * 0.89, u * 1.2, toast);
      return o + at(W * 0.3, H * 0.91, u * 1.15, cup);
    },
    sports(W, H, u) {
      const g = H * 0.56;
      let o = grad('s', [[0, '#bfe3ff'], [1, '#eff9ff']]) + R(0, 0, W, H, 'url(#s)');
      o += at(W * 0.15, H * 0.15, u, cloud()) + at(W * 0.84, H * 0.2, u * 0.85, cloud());
      // the stands, full of little round fans
      const s = g - 26 * u;
      o += P(`M0 ${s}Q${W / 2} ${s - 10 * u} ${W} ${s}V${g}H0Z`, '#d5dcee');
      const fans = ['#ffc1b5', '#ffe08a', '#b5dcf5', '#c5e8b7', '#dcc8f5', '#fff'];
      for (let row = 0; row < 4; row++) {
        for (let x = (row % 2 ? 2.5 : 5) * u, i = row; x < W; x += 5.4 * u, i++) {
          const y = s + (row * 5.6 + 2) * u - 5 * u * 4 * (x / W) * (1 - x / W) * (1 - row / 4);
          o += C(x, y, 1.9 * u, fans[(i * 7 + row * 2) % 6]);
        }
      }
      o += R(0, g - 4 * u, W, 5 * u, '#9fc3ee');
      for (let x = 4 * u, i = 0; x < W; x += 16 * u, i++) o += R(x, g - 2.7 * u, 9 * u, 2.2 * u, i % 2 ? '#fff' : '#ffe08a', u);
      // floodlights
      const lights = L('M0 0V-38', '#aab4c8', 1.6) + R(-8, -46, 16, 9, '#bcc5d8', 1) + [[-4.6, -43.6], [0, -43.6], [4.6, -43.6], [-4.6, -39.6], [0, -39.6], [4.6, -39.6]].map(([x, y]) => C(x, y, 1.6, '#fff6c9')).join('');
      const tall = Math.min(1, g / (u * 49)); // sideways phones are short
      o += at(W * 0.07, g, u * tall, lights) + at(W * 0.93, g, u * tall, lights);
      const board = L('M-10 0V-10M10 0V-10', '#aab4c8', 1.6) + R(-18, -27, 36, 19, '#7f9cc9', 2) + R(-16.4, -25.4, 32.8, 15.8, '#93afd9', 1.4) + P('M0 -23L1.6 -19.4L5.4 -19L2.6 -16.4L3.4 -12.6L0 -14.6L-3.4 -12.6L-2.6 -16.4L-5.4 -19L-1.6 -19.4Z', '#ffe08a') + [-11, 11].map((x) => R(x - 3, -21.6, 6, 8, '#fff', 1)).join('');
      o += at(W * 0.5, s - u, Math.min(u, (s - u) / 29), board);
      // the field: stripes, lines and a goal
      const fan = 10;
      for (let i = 0; i < fan; i++) { const a = (i / fan - 0.5), b = ((i + 1) / fan - 0.5); o += P(`M${W * (0.5 + a)} ${g}H${W * (0.5 + b) + 1}L${W * (0.5 + b * 2.2) + 1} ${H}H${W * (0.5 + a * 2.2)}Z`, i % 2 ? '#b4e0a0' : '#a5d791'); }
      o += L(`M0 ${g + 5 * u}H${W}`, '#fff', 1.1 * u) + `<ellipse cx="${W / 2}" cy="${H * 0.92}" rx="${Math.min(W * 0.36, 44 * u)}" ry="${13 * u}" fill="none" stroke="#fff" stroke-width="${1.2 * u}"/>` + L(`M0 ${H * 0.92}H${W}`, '#fff', 1.2 * u) + C(W / 2, H * 0.92, 1.8 * u, '#fff');
      let net = '';
      for (let x = -16; x <= 16; x += 4) net += `M${x} -17V0`;
      for (let y = -14; y < 0; y += 3.6) net += `M-18 ${y}H18`;
      o += at(W * 0.5, g + 9 * u, u * 1.05, R(-18, -18, 36, 18, '#ffffff55') + L(net, '#ffffffcc', 0.4) + L('M-18.5 0V-18.5H18.5V0', '#fff', 1.7));
      const flag = L('M0 0V-17', '#fff', 1.2) + P('M0.5 -17L9 -13.6L0.5 -10.4Z', '#ffa59b');
      return o + at(W * 0.08, H * 0.8, u, flag) + at(W * 0.92, H * 0.8, u, flag);
    },
    sky(W, H, u) {
      let o = grad('s', [[0, '#a9d6fb'], [0.6, '#d3ecff'], [1, '#fdf3e6']]) + R(0, 0, W, H, 'url(#s)');
      const bow = Math.max(W * 0.5, 52 * u);
      ['#ffc2c8', '#ffdcae', '#fff3b5', '#c9ecc7', '#c3dffa', '#dccbf7'].forEach((c, i) => { o += C(W * 0.62, H * 0.86, bow - i * 3.4 * u, 'none', `stroke="${c}" stroke-width="${3.5 * u}" opacity="0.75"`); });
      o += at(W * 0.16, H * 0.2, u * 1.1, sun());
      // hot air balloons, striped, with a basket
      const balloon = (a, b) => L('M-6 8L-3 17M6 8L3 17', '#c9a27e', 0.7) + R(-4, 16, 8, 6, '#d3a77e', 1.2) + R(-4.6, 15.6, 9.2, 1.8, '#b98d6a', 0.9) + P('M0 -17C11 -17 16 -9 14 -2C12 4 8 6 6.5 10H-6.5C-8 6 -12 4 -14 -2C-16 -9 -11 -17 0 -17Z', a) +
        P('M0 -17C-6 -13 -7 -6 -6 0C-5 5 -3.4 7 -3 10H-6.5C-8 6 -12 4 -14 -2C-13.6 -9 -9 -15 0 -17ZM0 -17C6 -13 7 -6 6 0C5 5 3.4 7 3 10H0.1V-17Z', b, 'opacity="0.85"') + R(-6.8, 9, 13.6, 1.8, '#fff', 0.9);
      o += at(W * 0.7, H * 0.36, u * 1.3, balloon('#ffb3b3', '#fff0c9')) + at(W * 0.3, H * 0.52, u * 0.9, balloon('#b9a9ee', '#e5dcfb')) + at(W * 0.9, H * 0.18, u * 0.6, balloon('#a3dcc0', '#e6f8ee'));
      [[0.42, 0.13, 1], [0.9, 0.55, 0.9], [0.1, 0.42, 0.8], [0.52, 0.68, 1]].forEach(([x, y, s]) => { o += at(W * x, H * y, u * s, cloud()); });
      // a sea of clouds along the bottom
      const bank = (y, c, size, k) => { let s = ''; const n = Math.ceil(W / (size * 1.25 * u)) + 1; for (let i = 0; i < n; i++) s += C(i * size * 1.25 * u, y + rnd(i, k) * 4 * u, size * (0.85 + rnd(i, k + 1) * 0.35) * u, c); return s + R(0, y, W, H, c); };
      return o + bank(H * 0.86, '#eaf5ff', 13, 20) + bank(H * 0.93, '#ffffff', 11, 22);
    },
    desert(W, H, u) {
      const g = H * 0.56;
      let o = grad('s', [[0, '#bfe3f7'], [0.7, '#fdebcf'], [1, '#fddcb8']]) + R(0, 0, W, H, 'url(#s)');
      o += at(W * 0.78, H * 0.17, u * 1.15, sun()) + at(W * 0.2, H * 0.16, u * 0.85, cloud());
      // flat-topped rocks, striped
      const mesa = (w, h, c, d) => { const p = `M${-w} 2L${-w * 0.72} ${-h * 0.5}L${-w * 0.62} ${-h}H${w * 0.55}L${w * 0.7} ${-h * 0.45}L${w} 2Z`; return P(p, c) + P(`M${-w * 0.66} ${-h * 0.8}H${w * 0.6}L${w * 0.64} ${-h * 0.62}H${-w * 0.7}ZM${-w * 0.78} ${-h * 0.4}H${w * 0.72}L${w * 0.8} ${-h * 0.24}H${-w * 0.86}Z`, d); };
      o += at(W * 0.2, g, u, mesa(26, 27, '#efb08f', '#e79f7d')) + at(W * 0.56, g, u, mesa(15, 16, '#f3bd9d', '#ecae8b')) + at(W * 0.9, g, u, mesa(19, 22, '#f0b596', '#e9a683'));
      // a stone arch, then dunes in front
      o += hill(W, H, g, 3 * u, '#f8d9a4', 1.5);
      o += at(W * 0.66, g + 11 * u, u * 1.05, P('M-20 1C-21 -12 -16 -23 0 -23C16 -23 21 -12 20 1H10C11 -8 8 -13 0 -13C-8 -13 -11 -8 -10 1Z', '#eeaf8e') + L('M-17 -8C-15 -16 -9 -19 0 -19C9 -19 15 -16 17 -8', '#e59d7c', 1.1));
      const dune = (y, c, d, k) => P(`M0 ${y + 5 * u}C${W * 0.15 * k} ${y - 8 * u} ${W * 0.35 * k} ${y - 8 * u} ${W * 0.5 * k} ${y + 4 * u}S${W * 0.9} ${y + 12 * u} ${W} ${y - 3 * u}V${H}H0Z`, c) + P(`M${W * 0.28 * k} ${y - 5 * u}C${W * 0.36 * k} ${y - 5 * u} ${W * 0.42 * k} ${y - 2 * u} ${W * 0.5 * k} ${y + 4 * u}S${W * 0.62} ${y + 11 * u} ${W * 0.72} ${y + 8 * u}C${W * 0.5} ${y + 22 * u} ${W * 0.4 * k} ${y + 8 * u} ${W * 0.28 * k} ${y - 5 * u}Z`, d);
      o += dune(H * 0.72, '#fbe3b4', '#f5d397', 1) + dune(H * 0.87, '#fdebc6', '#f8ddaa', 0.8);
      for (let i = 0; i < 5; i++) o += L(`M${W * (0.55 + (i % 2) * 0.12)} ${H * 0.8 + i * 4.4 * u}q${4 * u} ${-2 * u} ${8 * u} 0t${8 * u} 0`, '#f0cf93', 0.7 * u);
      const tumble = C(0, -6, 6, '#dcb585') + [0, 45, 90, 135].map((r) => `<ellipse cy="-6" rx="6" ry="2.6" fill="none" stroke="#c39a69" stroke-width="0.8" transform="rotate(${r} 0 -6)"/>`).join('') + L('M-10 -2H-16M-10 -8H-19', '#e9c78f', 0.9);
      const stones = P('M-9 1C-10 -6 -4 -9 1 -6C6 -9 11 -4 10 1Z', '#e0b295') + P('M4 1C4 -3 9 -5 13 1Z', '#d4a285');
      const grass = L('M0 0C-1 -5 -4 -8 -6 -10M0 0C0 -6 0 -9 0 -13M0 0C1 -5 4 -7 6 -9', '#c2cf94', 1.2);
      return o + at(W * 0.78, H * 0.91, u * 1.1, tumble) + at(W * 0.17, H * 0.86, u * 1.15, stones) + at(W * 0.31, H * 0.95, u, grass) + at(W * 0.92, H * 0.77, u * 0.9, grass);
    },
    fair(W, H, u) {
      const g = H * 0.68;
      let o = grad('s', [[0, '#ffe3ec'], [0.6, '#fff3d9'], [1, '#fffbe9']]) + R(0, 0, W, H, 'url(#s)');
      o += at(W * 0.18, H * 0.24, u, cloud()) + at(W * 0.84, H * 0.3, u * 0.85, cloud());
      // strings of lights from the top corners
      const lights = (y, sag, k) => { const n = Math.max(6, Math.round(W / (12 * u))); let s = L(`M0 ${y}Q${W / 2} ${y + sag * 2} ${W} ${y}`, '#d9b7c4', 0.7 * u); for (let i = 1; i < n; i++) { const t = i / n; s += C(W * t, y + sag * 4 * t * (1 - t) + 1.8 * u, 1.9 * u, ['#ffadad', '#ffe08a', '#a8dcb5', '#a5cdf5'][(i + k) % 4]); } return s; };
      o += lights(H * 0.06, 6 * u, 0) + lights(H * 0.14, 5 * u, 2);
      o += hill(W, H, g - 7 * u, 3 * u, '#d7edc3', 2.2);
      const stripes = (pts, top, n, a, b) => { let s = ''; for (let i = 0; i < n; i++) { const [l, r] = pts, x1 = l + ((r - l) * i) / n, x2 = l + ((r - l) * (i + 1)) / n; s += P(`M0 ${top}L${x1} -21L${x2} -21Z`, i % 2 ? a : b); } return s; };
      const walls = (l, r, n, a, b) => Array.from({ length: n }, (_, i) => R(l + ((r - l) * i) / n, -21, (r - l) / n + 0.2, 22, i % 2 ? a : b)).join('');
      const scallops = (l, r, n, a, b) => Array.from({ length: n }, (_, i) => { const w = (r - l) / n; return P(`M${l + i * w} -22h${w}v3a${w / 2} ${w / 2} 0 0 1 ${-w} 0Z`, i % 2 ? a : b); }).join('');
      const tent = (a, b) => walls(-24, 24, 9, b, a) + stripes([-28, 28], -46, 9, b, a) + scallops(-28, 28, 14, '#ffe08a', '#fff') + P('M-7 1C-7 -8 -4 -14 0 -18C4 -14 7 -8 7 1Z', '#b98aa6') + P('M0 -18C-5 -13 -8 -6 -11 1H-5C-4 -6 -2 -12 0 -18ZM0 -18C5 -13 8 -6 11 1H5C4 -6 2 -12 0 -18Z', '#fff5d6') + L('M0 -46V-55', '#c9a27e', 1) + P('M0.4 -55L9 -52L0.4 -49Z', '#a5cdf5');
      const big = Math.min(1.25, W / (u * 74), g / (u * 60));
      o += at(W * 0.14, g - 2 * u, u * 0.62, tent('#b9dbf7', '#fff')) + at(W * 0.89, g - 2 * u, u * 0.66, tent('#cdb9f2', '#fff')) + hill(W, H, g, 1.6 * u, '#c2e5ad', 0.4) + at(W * 0.5, g + 4 * u, u * big, tent('#ffa9a9', '#fff'));
      o += P(`M${W * 0.5 - 8 * u} ${g + 5 * u}h${16 * u}L${W * 0.5 + 30 * u} ${H}h${-60 * u}Z`, '#f7e5bf');
      for (let i = 0; i < 16; i++) o += C(rnd(i, 31) * W, g + (H - g) * (0.35 + rnd(i, 32) * 0.6), 0.8 * u, i % 2 ? '#fff' : '#ffe08a');
      // a ticket booth and two pinwheels
      const booth = R(-9, -16, 18, 17, '#a5cdf5', 1) + R(-6.5, -14, 13, 8, '#e9f5fe', 0.8) + R(-10, -6.4, 20, 2, '#fff', 0.8) + [0, 1, 2, 3, 4].map((i) => P(`M${-11 + i * 4.4} -21h4.4v4a2.2 2.2 0 0 1 -4.4 0Z`, i % 2 ? '#fff' : '#ffc78f')).join('') + R(-11.4, -23, 22.8, 2.6, '#ffc78f', 1) + P('M0 -4L0.9 -2.2L2.8 -2L1.4 -0.8L1.8 1L0 0L-1.8 1L-1.4 -0.8L-2.8 -2L-0.9 -2.2Z', '#ffe08a');
      const windmill = L('M0 0V-18', '#fff', 1.4) + [0, 90, 180, 270].map((r, i) => `<path d="M0 -18C-1 -24 4 -28 8 -26C7 -22 4 -19 0 -18Z" fill="${['#ffadad', '#ffe08a', '#a8dcb5', '#a5cdf5'][i]}" transform="rotate(${r} 0 -18)"/>`).join('') + C(0, -18, 1.4, '#fff');
      o += at(W * 0.84, H * 0.87, u * 1.15, booth) + at(W * 0.13, H * 0.9, u * 1.1, windmill) + at(W * 0.24, H * 0.94, u * 0.9, windmill);
      return o;
    },
    picnic(W, H, u) {
      const g = H * 0.5;
      let o = grad('s', [[0, '#bfe4ff'], [1, '#f4fbee']]) + R(0, 0, W, H, 'url(#s)');
      o += at(W * 0.82, H * 0.15, u, sun()) + at(W * 0.46, H * 0.14, u, cloud()) + at(W * 0.64, H * 0.28, u * 0.7, cloud());
      o += hill(W, H, g - 7 * u, 4 * u, '#cfecc1', 2.8) + at(W * 0.6, g - 3 * u, u * 0.6, tree('#b5dfa5', '#a0d192')) + at(W * 0.7, g - 2 * u, u * 0.5, tree('#b5dfa5', '#a0d192')) + at(W * 0.93, g, u * 0.8, tree()) + hill(W, H, g, 3 * u, '#bbe3a8', 0.5) + hill(W, H, H * 0.7, 2 * u, '#aadb96', 3.6);
      // a big shady tree, a rope swing on its branch
      const shade = P('M-5 2C-3 -10 -4 -24 -4 -34H5C5 -24 4 -10 8 2Z', '#c19c79') + L('M3 -27C10 -31 18 -32 24 -33', '#c19c79', 3) + L('M16 -32V-9M23 -33V-9', '#dcc3a0', 0.8) + R(14, -9.6, 11, 2, '#d3a77e', 0.8) +
        C(-14, -37, 12, '#93cf86') + C(14, -41, 13, '#93cf86') + C(0, -49, 15, '#a5d998') + C(-10, -44, 10, '#a5d998') + C(22, -36, 8, '#a5d998') + C(5, -38, 9, '#a5d998') + [[-14, -40], [4, -52], [16, -44], [-3, -41], [-8, -51]].map(([x, y]) => C(x, y, 1.8, '#ffadad')).join('');
      o += at(W * 0.18, H * 0.72, u * 1.15, shade);
      // the blanket, checked, lying on the grass
      const bw = Math.min(W * 0.36, 40 * u), by = H * 0.83, cx = W * 0.58;
      const corner = (s, t) => `${cx + (s - 0.5) * 2 * bw * (0.78 + t * 0.3) } ${by - 8 * u + t * 22 * u}`;
      const cell = (a, b, c, d) => `M${corner(a, c)}L${corner(b, c)}L${corner(b, d)}L${corner(a, d)}Z`;
      o += P(cell(0, 1, 0, 1), '#fff');
      for (let i = 0; i < 8; i += 2) o += P(cell(i / 7, (i + 1) / 7, 0, 1), '#ffb0b0', 'opacity="0.55"');
      for (let i = 0; i < 5; i += 2) o += P(cell(0, 1, i / 5, (i + 1) / 5), '#ffb0b0', 'opacity="0.55"');
      const basket = L('M-11 -11C-10 -26 10 -26 11 -11', '#c08f64', 2) + P('M-14 -11H14L11.5 2H-11.5Z', '#dcae80') + L('M-12.9 -6.6H12.9M-12.2 -2.4H12.2', '#c8976a', 0.9) + [-8, -3, 2, 7].map((x) => L(`M${x + 0.5} -11L${x * 0.86 + 0.5} 2`, '#c8976a', 0.7)).join('') + P('M-14.6 -13H14.6V-10H8L4.6 -5L1 -10H-14.6Z', '#fff') + R(-14.6, -13, 29.2, 1.4, '#ffb0b0', 0.6);
      const apple = C(-1.4, -3.4, 3.4, '#ff9f9a') + C(1.4, -3.4, 3.4, '#ff9f9a') + L('M0 -6.4C0 -8 0.6 -9 1.4 -9.6', '#b98d6a', 0.8) + P('M1 -8C3 -10 5 -9.6 5.6 -8.6C4.2 -7.2 2.4 -7 1 -8Z', '#a5d998');
      const jug = P('M-5 -15H5L6 1H-6Z', '#fff3b5') + P('M-5 -15H5L5.2 -12H-5.2Z', '#fff') + L('M5.4 -11C11 -11 11 -3 6 -3', '#ffe9a0', 1.4) + C(-1, -5, 2.2, '#ffe08a');
      o += at(cx - bw * 0.28, by + 2 * u, u * 1.1, basket) + at(cx + bw * 0.52, by + 1 * u, u, jug) + at(cx + bw * 0.26, by + 8 * u, u, apple) + at(cx + bw * 0.1, by + 6 * u, u * 0.9, apple);
      const daisy = [0, 72, 144, 216, 288].map((r) => `<ellipse cy="-1.9" rx="1.1" ry="1.9" fill="#fff" transform="rotate(${r})"/>`).join('') + C(0, 0, 1, '#ffd766');
      [[0.06, 0.86], [0.14, 0.95], [0.93, 0.74], [0.95, 0.93], [0.38, 0.73], [0.8, 0.69], [0.24, 0.81]].forEach(([x, y]) => { o += at(W * x, H * y, u, daisy); });
      return o;
    },
    night(W, H, u) {
      const g = H * 0.68;
      let o = grad('s', [[0, '#b3bff0'], [0.55, '#d3cbf6'], [1, '#f7dfee']]) + R(0, 0, W, H, 'url(#s)');
      for (let i = 0; i < 52; i++) o += C(rnd(i, 41) * W, rnd(i, 42) * H * 0.58, (0.35 + (i % 3) * 0.28) * u, '#fff');
      o += at(W * 0.24, H * 0.2, u * 1.25, C(0, 0, 14, '#fffbe4', 'opacity="0.35"') + C(0, 0, 10.5, '#fff8db') + C(-3.4, -2, 2.2, '#f6ecc2') + C(3.6, 3.4, 1.6, '#f6ecc2') + C(3, -4.8, 1.2, '#f6ecc2') + C(-2, 5, 1.1, '#f6ecc2'));
      [[0.5, 0.13, 1.1], [0.72, 0.27, 0.9], [0.9, 0.12, 1], [0.1, 0.44, 0.8], [0.45, 0.4, 0.8]].forEach(([x, y, s]) => { o += at(W * x, H * y, u * s, twinkle()); });
      // a pattern of joined stars, like a star map
      const cx = W * 0.66, cy = H * 0.36, pts = [[-14, 5], [-6, 0], [2, 3], [9, -4], [18, -3], [15, 6]];
      o += L(pts.map(([x, y], i) => `${i ? 'L' : 'M'}${cx + x * u} ${cy + y * u}`).join(''), '#ffffff99', 0.5 * u) + pts.map(([x, y]) => C(cx + x * u, cy + y * u, 1.3 * u, '#fff')).join('');
      o += `<g opacity="0.75">${at(W * 0.86, H * 0.45, u, cloud())}${at(W * 0.2, H * 0.5, u * 0.8, cloud())}</g>`;
      o += hill(W, H, g - 12 * u, 6 * u, '#bfc0ea', 0.6) + hill(W, H, g - 4 * u, 4 * u, '#aebfe0', 3);
      // houses with their lights on, and trees between them
      const house = (wall, roof) => R(5, -31, 4, 9, roof) + R(-11, -19, 22, 20, wall) + P('M-14 -18L0 -31L14 -18Z', roof) + [[-8, -15], [2, -15], [-8, -7]].map(([x, y]) => R(x, y, 6, 5.4, '#ffeeb0', 0.8) + L(`M${x + 3} ${y}v5.4M${x} ${y + 2.7}h6`, '#fff', 0.6)).join('') + P('M2 1V-5A3 3 0 0 1 8 -5V1Z', roof) + C(0, -23, 2, '#ffeeb0');
      o += hill(W, H, g, 2.4 * u, '#9fcdb8', 1);
      const colors = [['#d9cdf3', '#a493d6'], ['#f5cfdc', '#d693b0'], ['#cbdcf5', '#8ea9da']];
      const n = Math.max(3, Math.round(W / (38 * u)));
      for (let i = 0; i < n; i++) { const x = (W * (i + 0.5)) / n; o += at(x + W / n / 2, g + 3 * u, u, pine('#7fb59f')) + at(x, g + 5 * u, u, house(...colors[i % 3])); }
      o += hill(W, H, H * 0.79, 2 * u, '#aed8c0', 4);
      o += P(`M0 ${H * 0.9}C${W * 0.3} ${H * 0.84} ${W * 0.6} ${H * 0.96} ${W} ${H * 0.87}V${H * 0.87 + 9 * u}C${W * 0.6} ${H * 0.96 + 9 * u} ${W * 0.3} ${H * 0.84 + 9 * u} 0 ${H * 0.9 + 9 * u}Z`, '#e6dcef');
      return o + at(W * 0.05, H * 0.88, u * 1.3, pine('#8cc2a9')) + at(W * 0.95, H * 0.86, u * 1.3, pine('#8cc2a9'));
    },
  };

  // The scene as a CSS background. null for an unknown scene, or a space with no size (it isn't showing).
  return (id, W, H) => {
    if (!Object.hasOwn(ART, id) || !W || !H) return null;
    const shapes = ART[id](W, H, 3 + Math.min(W, H) / 160).replace(/\d+\.\d{3,}/g, (n) => Number(n).toFixed(2));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${shapes}</svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  };
})();
