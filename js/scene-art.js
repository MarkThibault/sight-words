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
  };

  // The scene as a CSS background, or null for one not drawn yet (its set has `decor` instead).
  return (id, W, H) => {
    if (!Object.hasOwn(ART, id) || !W || !H) return null;
    const shapes = ART[id](W, H, 3 + Math.min(W, H) / 160).replace(/\d+\.\d{3,}/g, (n) => Number(n).toFixed(2));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${shapes}</svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  };
})();
