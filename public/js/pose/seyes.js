// Verso des BEX : l'opération posée écrite en cursive bleue sur papier Seyès, UN CHIFFRE PAR CARREAU,
// colonnes et virgules alignées, retenues en petit, traits d'opération et potence au crayon. Tout est en SVG (mm).
// Zoom adaptatif : le cahier entier (carreaux, écriture, traits) est agrandi ×4 … ×1 ; on garde le plus grand zoom
// où toute la correction tient sur la page.
// Zone Seyès du verso : 277 × 184 mm (23 lignes de 8 mm), marges de la feuille réduites (6 mm en haut et en bas).
export const SEY = { w: 277, h: 184, big: 8, small: 2, marge: 24, margeMax: 32 };
export const ZOOMS = [4, 3.5, 3, 2.5, 2, 1.75, 1.5, 1.25, 1];
export const margeOf = (z) => Math.min(SEY.marge * z, SEY.margeMax);
const BLUE = '#1d3fa6', RED = '#c62828', PENCIL = '#4a4a4a', CARRY = '#1d3fa6';
const r3 = (v) => Math.round(v * 1000) / 1000;
// L'espace fine insécable (milliers) n'existe pas dans la police cursive : espace fine (le SVG ne coupe jamais une ligne).
const esc = (s) => String(s).replace(/\u202f/g, '\u00a0').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Tailles de l'écriture, en fraction de carreau (réglées sur la police Playwrite FR Moderne).
// Décalage de l'encre de chaque chiffre par rapport au centre de sa chasse (en em, police Playwrite FR Moderne) :
// on recentre le dessin du chiffre dans son carreau (le « 1 » est très décalé à gauche).
const INK = { 0: -0.001, 1: -0.098, 2: -0.014, 3: -0.022, 4: 0.006, 5: -0.004, 6: 0.015, 7: -0.004, 8: 0.001, 9: -0.015 };
export const FS = { digit: 0.56, small: 0.3, text: 0.5, title: 0.5 };

export function seyesLines(z) {
  const { w, h } = SEY, big = SEY.big * z, small = SEY.small * z, marge = margeOf(z), t = Math.min(z, 2.5);
  let l = '';
  for (let k = 1; k * small < h; k++) if (k % 4) l += `<line x1="0" y1="${r3(k * small)}" x2="${w}" y2="${r3(k * small)}" stroke="#c6cdea" stroke-width="${r3(0.12 * t)}"/>`;
  for (let x = marge + big; x < w; x += big) l += `<line x1="${r3(x)}" y1="0" x2="${r3(x)}" y2="${h}" stroke="#c6cdea" stroke-width="${r3(0.12 * t)}"/>`;
  for (let k = 1; k * big < h; k++) l += `<line x1="0" y1="${r3(k * big)}" x2="${w}" y2="${r3(k * big)}" stroke="#7d84c4" stroke-width="${r3(0.25 * t)}"/>`;
  l += `<line x1="${r3(marge)}" y1="0" x2="${r3(marge)}" y2="${h}" stroke="#d9403a" stroke-width="${r3(0.35 * t)}"/>`;
  return `<rect width="${w}" height="${h}" fill="#ffffff"/>${l}`;
}

/** Largeur approximative d'un texte cursif (en carreaux) ; remplacée par une vraie mesure dans le navigateur. */
let measure = (text, fsCar) => [...text].length * fsCar * 0.56;
export const setMeasure = (fn) => { measure = fn; };
export const mesure = (text, fsCar) => measure(text, fsCar);

/** Dessin d'une opération (modèle de layout.js) à partir du carreau (gx, gy) ; car = côté du carreau en mm. */
export function opSvg(L, gx, gy, car, z, x0) {
  const X = (c) => x0 + (gx + c) * car, Y = (r) => (gy + r) * car;
  const tw = r3(Math.max(0.3, 0.32 * Math.min(z, 2.5)));
  let s = '';
  const txt = (x, y, v, fs, col = BLUE, anchor = 'middle', cls = '') => `<text${cls ? ` class="${cls}" data-cx="${r3(x)}" data-by="${r3(y)}"` : ''} x="${r3(x)}" y="${r3(y)}" font-size="${r3(fs)}" fill="${col}" text-anchor="${anchor}">${esc(v)}</text>`;
  const struck = new Set(L.cells.filter((c) => c.role === 'cas' && c.v !== '').map((c) => c.id));
  for (const c of L.cells) {
    const v = c.v;
    if (c.barre) { s += `<line x1="${r3(X(c.c) + car * 0.2)}" y1="${r3(Y(c.r) + car * 0.92)}" x2="${r3(X(c.c) + car * 0.8)}" y2="${r3(Y(c.r) + car * 0.32)}" stroke="${PENCIL}" stroke-width="${tw}" stroke-linecap="round"/>`; continue; }
    if (v === '') continue;
    const yb = Y(c.r) + car; // ligne d'écriture : le bas du carreau
    switch (c.slot) {
      case 'main':
        s += txt(X(c.c) + car / 2 - (INK[v] || 0) * car * FS.digit, yb, v, car * FS.digit, BLUE, 'middle', /\d/.test(v) ? 'sd' : '');
        if (c.strikeIf !== undefined && struck.has(c.strikeIf)) s += `<line x1="${r3(X(c.c) + car * 0.22)}" y1="${r3(yb - car * 0.06)}" x2="${r3(X(c.c) + car * 0.78)}" y2="${r3(yb - car * 0.56)}" stroke="${BLUE}" stroke-width="${tw}" stroke-linecap="round"/>`;
        break;
      case 'top':
        // retenues de la somme : sous le trait, en petit dans le coin gauche du carreau (le trait est juste au-dessus)
        if (c.role === 'scarry') { s += txt(X(c.c) + car * 0.15, Y(c.r) + car * 0.6, v, car * FS.small * 0.9, CARRY); break; }
        s += txt(X(c.c) + car * (v.length > 1 ? 0.6 : 0.68), Y(c.r) + car * 0.4, v, car * FS.small, CARRY); break;
      case 'topL': s += txt(X(c.c) + car * 0.14, Y(c.r) + car * 0.62, v, car * FS.small, CARRY); break;
      case 'botL': s += txt(X(c.c) + car * 0.16, yb - car * 0.02, `+${v}`, car * FS.small * 0.9, CARRY); break;
      case 'comma': s += txt(X(c.c) + car, yb - car * 0.02, ',', car * FS.digit, BLUE); break;
      case 'mid': s += txt(X(c.c) + car / 2, yb - car * 0.22, v, car * FS.small * 1.15, CARRY); break;
      default: break;
    }
  }
  for (const l of L.lines) {
    if (l.t === 'h') { const y = Y(l.y) + car * 0.25; s += `<line x1="${r3(X(l.x0) + car * 0.1)}" y1="${r3(y)}" x2="${r3(X(l.x1) - (l.k === 'potence' ? 0 : car * 0.05))}" y2="${r3(y)}" stroke="${PENCIL}" stroke-width="${tw}" stroke-linecap="round"/>`; }
    else { s += `<line x1="${r3(X(l.x))}" y1="${r3(Y(l.y0) + car * 0.2)}" x2="${r3(X(l.x))}" y2="${r3(Y(l.y1) + car * 0.15)}" stroke="${PENCIL}" stroke-width="${tw}" stroke-linecap="round"/>`; }
  }
  return s;
}

/**
 * Place les opérations (blocs) et les lignes de texte sur le Seyès au zoom z.
 * items : [{ label: 'a)', L (opération posée), lines: ['9 456 = (1 350 × 7) + 6', …] }]
 * Renvoie null si ça ne tient pas, sinon { svgBody, rows, cols }.
 */
export function placeAt(items, title, z, { top = 1, gap = 1 } = {}) {
  const car = SEY.big * z, marge = margeOf(z), x0 = marge;
  const cols = Math.floor((SEY.w - marge - car * 0.3) / car), rows = Math.floor(SEY.h / car + 1e-9);
  // Titre : sur une ligne, ou coupé en deux lignes s'il est trop long pour la largeur de la page
  const tmax = cols - 0.4;
  let tl = [title];
  if (measure(title, FS.title) > tmax) {
    const w = title.split(' '); let best = null;
    for (let k = 1; k < w.length; k++) { const a = w.slice(0, k).join(' '), b = w.slice(k).join(' '); const m = Math.max(measure(a, FS.title), measure(b, FS.title)); if (!best || m < best.m) best = { m, l: [a, b] }; }
    if (!best || best.m > tmax) return null;
    tl = best.l;
  }
  top += tl.length - 1;
  // 1) les opérations, en bandes
  const blocks = items.filter((it) => it.L).map((it) => ({ it, w: 1 + it.L.W, h: it.L.H }));
  if (blocks.some((b) => b.w > cols)) return null;
  const bands = []; let cur = null;
  for (const b of blocks) {
    if (!cur || cur.w + 1 + b.w > cols) { cur = { w: -1, h: 0, items: [] }; bands.push(cur); }
    b.x = cur.w + 1; cur.w += 1 + b.w; cur.h = Math.max(cur.h, b.h); cur.items.push(b);
  }
  let y = top; bands.forEach((bd, k) => { bd.y = y; y += bd.h + (k < bands.length - 1 ? gap : 0); });
  // 2) les lignes écrites (résultat en ligne…) : à droite de la dernière bande si la place le permet, sinon en dessous
  const lines = items.flatMap((it) => (it.lines || []).map((t, k) => ({ t: (k === 0 && it.label && !/^[a-z]\) /.test(t) ? `${it.label} ` : '') + t, ind: k > 0 && it.label && !/^[a-z]\) /.test(t) })));
  const fsT = FS.text;
  const lw = lines.map((l) => measure(l.t, fsT) + (l.ind ? 1 : 0) + 0.6);
  let placedLines = [];
  const last = bands[bands.length - 1];
  const free = last ? cols - last.w - 1 : 0;
  if (lines.length && last && lines.length <= last.h && lw.every((w) => w <= free)) {
    placedLines = lines.map((l, k) => ({ ...l, gx: last.w + 2 + (l.ind ? 1 : 0), gy: last.y + k + (last.h > lines.length ? 1 : 0) }));
  } else if (lines.length) {
    if (lw.some((w) => w > cols)) return null;
    let yy = y + (bands.length ? 1 : 0);
    placedLines = lines.map((l) => ({ ...l, gx: l.ind ? 1 : 0, gy: yy++ }));
    y = yy;
  }
  const used = Math.max(y, ...placedLines.map((l) => l.gy + 1));
  if (used > rows) return null;
  // 3) dessin
  let body = `<g font-family="'Playwrite FR Moderne', cursive" font-weight="300">`;
  tl.forEach((t, k) => {
    const yb = (k + 1) * car, len = measure(t, FS.title) * car;
    body += `<text x="${r3(x0 + car * 0.2)}" y="${r3(yb - car * 0.04)}" font-size="${r3(car * FS.title)}" fill="${RED}">${esc(t)}</text>`;
    body += `<line x1="${r3(x0 + car * 0.2)}" y1="${r3(yb + car * 0.12)}" x2="${r3(x0 + car * 0.2 + len)}" y2="${r3(yb + car * 0.12)}" stroke="${RED}" stroke-width="${r3(0.3 * Math.min(z, 2.5))}"/>`;
  });
  for (const bd of bands) for (const b of bd.items) {
    if (b.it.label) body += `<text x="${r3(x0 + (b.x) * car + car * 0.5)}" y="${r3((bd.y + firstRow(b.it.L) + 1) * car - car * 0.04)}" font-size="${r3(car * FS.text)}" fill="${BLUE}" text-anchor="middle">${esc(b.it.label)}</text>`;
    body += opSvg(b.it.L, b.x + 1, bd.y, car, z, x0);
  }
  for (const l of placedLines) body += `<text x="${r3(x0 + l.gx * car + car * 0.2)}" y="${r3((l.gy + 1) * car - car * 0.04)}" font-size="${r3(car * fsT)}" fill="${BLUE}">${esc(l.t)}</text>`;
  body += '</g>';
  return { body, rows: used, cols, car };
}
export const firstRow = (L) => Math.min(...L.cells.filter((c) => c.slot === 'main' && c.given).map((c) => c.r));

/** Verso complet : le plus grand zoom qui tient. Renvoie { svg, z, over }. */
export function versoSvg(items, title) {
  // on préfère une ligne libre sous le titre et entre deux rangées d'opérations ; sinon on serre.
  const tries = [{ top: 2, gap: 1 }, { top: 1, gap: 1 }, { top: 1, gap: 0 }];
  for (const z of ZOOMS) {
    let p = null;
    for (const t of tries) { p = placeAt(items, title, z, t); if (p) break; }
    if (p) return { svg: `<svg class="bsvg" viewBox="0 0 ${SEY.w} ${SEY.h}" width="${SEY.w}mm" height="${SEY.h}mm" xmlns="http://www.w3.org/2000/svg">${seyesLines(z)}${p.body}</svg>`, z, over: false };
  }
  const p = placeAt(items, title, 1) || { body: '' };
  return { svg: `<svg class="bsvg" viewBox="0 0 ${SEY.w} ${SEY.h}" width="${SEY.w}mm" height="${SEY.h}mm">${seyesLines(1)}${p.body}</svg>`, z: 1, over: true };
}
