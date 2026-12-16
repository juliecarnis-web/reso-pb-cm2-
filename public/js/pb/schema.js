// Schémas de modélisation (SVG), dessinés comme dans les leçons et le document « SCHEMA » :
//  - pt  : partie-tout (barre du tout, accolade TOUT au-dessus, accolades PARTIE au-dessous) ;
//  - cmp : comparaison (deux barres partant du même point, écart à droite) ;
//  - tr  : transformation (état initial → transformation(s) → état final, dans l'ordre de l'histoire) ;
//  - pa  : partage ou groupement (le total au-dessus, les parts égales au-dessous, le reste s'il y en a un) ;
//  - pro : tableau de proportionnalité (deux grandeurs, des situations, flèches du coefficient) ;
//  - gd  : gestion de données (document → informations utiles → valeur recherchée) ;
//  - prob : probabilités (situation → événements → probabilités → comparaison et analyse), document SCHEMA ;
//  - alg : problèmes algébriques (les lettres → expression algébrique → remplacement → x), d'après l'exemple guidé de la leçon 06.
// L'INCONNUE PEUT ÊTRE N'IMPORTE QUEL ÉLÉMENT : le tout ou une partie ; l'écart ou une des deux quantités ;
// l'état initial, une transformation ou l'état final ; le total, la valeur d'une part, le nombre de parts ou le reste ;
// une case du tableau. Chaque élément a son drapeau « unknown » (hachures jaunes et « ? »).
// Chaque élément porte un numéro d'étape : schemaSvg(S, { upto }) ne dessine que les étapes ≤ upto (exemple guidé),
// { anim: true } les fait apparaître l'une après l'autre (corrections).
// blankSchema(S) : le même schéma avec des cases lettrées A, B, C… à compléter (S'entraîner, En classe).

import { COULEURS } from './graph.js';

const Y = '#e8a317', YI = '#7a4f00', INK = '#141414';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NB = (s) => esc(s).replace(/ /g, ' ');

/** Nombre de pas de dessin d'un schéma. */
export const schemaSteps = (S) => ({ pt: 4, cmp: 4, tr: 4, pa: 4, pro: 4, gd: 3, prob: 4, alg: 4 }[S.t] || 1);

function canvas(w, h, body, { title = 'Schéma', anim = false } = {}) {
  const defs = `<defs><pattern id="hach" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#fff"/><line x1="0" y1="0" x2="0" y2="12" stroke="${Y}" stroke-width="4"/></pattern></defs>`;
  return `<svg class="schema${anim ? ' anim' : ''}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}" xmlns="http://www.w3.org/2000/svg" font-family="Andika, sans-serif">${defs}${body}</svg>`;
}
const g = (s, inner, upto) => (upto != null && s > upto ? '' : `<g class="sk" style="--d:${s - 1}">${inner}</g>`);
function brace(x0, x1, y, up, color = Y) {
  const m = (x0 + x1) / 2, h = up ? -14 : 14, r = Math.min(12, (x1 - x0) / 4);
  return `<path d="M${x0} ${y} q0 ${h} ${r} ${h} L${m - r} ${y + h} q${r} 0 ${r} ${h} q0 ${-h} ${r} ${-h} L${x1 - r} ${y + h} q${r} 0 ${r} ${-h}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`;
}
function vbrace(x, y0, y1, color = Y) {
  const m = (y0 + y1) / 2, w = 14, r = Math.min(10, (y1 - y0) / 4);
  return `<path d="M${x} ${y0} q${w} 0 ${w} ${r} L${x + w} ${m - r} q0 ${r} ${w} ${r} q${-w} 0 ${-w} ${r} L${x + w} ${y1 - r} q0 ${r} ${-w} ${r}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`;
}
const label = (x, y, t, { size = 22, color = YI, bold = true, anchor = 'middle' } = {}) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="${bold ? 700 : 400}" fill="${color}">${NB(t)}</text>`;
/** Étiquette « bulle » : texte dans un cadre, hachuré si c'est l'inconnue (le tout cherché, l'écart cherché…). */
function pill(x, y, t, unknown, { size = 22 } = {}) {
  const w = Math.max(60, String(t).length * size * 0.56 + 24), h = size + 14;
  return `<rect x="${x - w / 2}" y="${y - h + 8}" width="${w}" height="${h}" rx="10" fill="${unknown ? 'url(#hach)' : '#fff'}" stroke="${unknown ? Y : INK}" stroke-width="${unknown ? 3 : 2}"${unknown ? ' stroke-dasharray="8 5"' : ''}/>`
    + `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${INK}" paint-order="stroke" stroke="#fff" stroke-width="5">${NB(t)}</text>`;
}
function box(x, y, w, h, lines, unknown, { dashed = false } = {}) {
  const fill = unknown ? 'url(#hach)' : '#fff', stroke = unknown ? Y : INK;
  let ls = (Array.isArray(lines) ? lines : [lines]).filter((t) => t !== '' && t != null);
  const taille = (L) => ((w - 10) / Math.max(...L.map((t) => String(t).length), 1)) * 1.6; // 1.6 : la cursive du cahier est plus large qu'Andika
  let coupe = false;
  // une seule ligne trop longue pour la case : elle passe sur deux lignes (coupée à l'espace le plus proche du milieu)
  if (ls.length === 1 && taille(ls) < 18 && h >= 44 && / /.test(ls[0])) {
    const t = String(ls[0]), m = t.length / 2, sp = [...t.matchAll(/ /g)].map((x) => x.index).sort((a, b) => Math.abs(a - m) - Math.abs(b - m))[0];
    ls = [t.slice(0, sp), t.slice(sp + 1)]; coupe = true;
  }
  const fs = Math.max(15, Math.min(24, taille(ls), coupe ? (h - 6) / 2.3 : 99));
  const y0 = y + h / 2 - (ls.length - 1) * fs * 0.6 + fs * 0.35;
  const txt = ls.map((t, k) => `<text x="${x + w / 2}" y="${y0 + k * fs * 1.2}" text-anchor="middle" font-size="${fs}" font-weight="${k === ls.length - 1 || coupe ? 700 : 400}" fill="${INK}" paint-order="stroke" stroke="${unknown ? '#fff' : 'none'}" stroke-width="5">${NB(t)}</text>`).join('');
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${unknown ? 3 : 2.5}"${dashed || unknown ? ' stroke-dasharray="9 6"' : ''} rx="2"/>${txt}`;
}
function widths(vals, W, min = 0.2) {
  const known = vals.filter((v) => v != null && v > 0);
  const avg = known.length ? known.reduce((a, b) => a + b, 0) / known.length : 1;
  const v = vals.map((x) => (x != null && x > 0 ? x : avg));
  const tot = v.reduce((a, b) => a + b, 0);
  let w = v.map((x) => Math.max(min, x / tot));
  const s = w.reduce((a, b) => a + b, 0); w = w.map((x) => (x / s) * W);
  return w;
}
const shown = (o) => (o.txt === '' || o.txt == null ? (o.unknown ? '?' : '') : o.txt);

// ───── Partie-tout ─────  S = { t:'pt', tout:{ txt, unknown, cap }, parts:[{ label, val, txt, unknown, cap }] }
function pt(S, upto) {
  const X = 30, W = 740, y = 92, h = 86;
  const ws = widths(S.parts.map((p) => p.val), W);
  let x = X; const pieces = [], hidden = [], under = [];
  S.parts.forEach((p, k) => {
    const w = ws[k];
    (p.unknown ? hidden : pieces).push(box(x, y, w, h, [p.label, shown(p)], p.unknown));
    if (p.unknown) pieces.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`);
    under.push(brace(x + 4, x + w - 4, y + h + 10, false) + label(x + w / 2, y + h + 50, p.cap || 'PARTIE'));
    x += w;
  });
  const tt = `${S.tout.cap || 'TOUT'}${shown(S.tout) ? ' : ' + shown(S.tout) : ''}`;
  let body = g(1, `<rect x="${X}" y="${y}" width="${W}" height="${h}" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`, upto);
  body += g(2, pieces.join(''), upto);
  body += g(3, brace(X, X + W, y - 10, true) + (S.tout.unknown ? '' : label(X + W / 2, y - 34, tt)) + under.join(''), upto);
  body += g(4, hidden.join('') + (S.tout.unknown ? pill(X + W / 2, y - 32, tt, true) : ''), upto);
  return canvas(800, 244, body, { title: S.title || 'Schéma partie-tout' });
}

// ───── Comparaison ─────  S = { t:'cmp', a:{ label, val, txt, unknown }, b:{…}, ecart:{ txt, unknown } }
function cmp(S, upto) {
  const X = 190, W = 520, h = 62, ya = 30, yb = 120;
  const top = S.a.val >= S.b.val ? S.a : S.b, bot = S.a.val >= S.b.val ? S.b : S.a;
  const wb = Math.max(0.25, Math.min(0.85, bot.val / (top.val || 1))) * W;
  let body = `<line x1="${X}" y1="${ya - 14}" x2="${X}" y2="${yb + h + 14}" stroke="${INK}" stroke-width="3"/>`;
  body += g(top.unknown ? 4 : 1, label(X - 14, ya + h / 2 + 8, top.label, { anchor: 'end', color: INK }) + box(X, ya, W, h, [shown(top)], top.unknown), upto);
  body += g(bot.unknown ? 4 : 2, label(X - 14, yb + h / 2 + 8, bot.label, { anchor: 'end', color: INK }) + box(X, yb, wb, h, [shown(bot)], bot.unknown), upto);
  body += g(3, `<line x1="${X + W}" y1="${ya + h}" x2="${X + W}" y2="${yb + h}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="5 5"/>` + box(X + wb, yb, W - wb, h, [''], !!S.ecart.unknown, { dashed: true }), upto);
  body += g(S.ecart.unknown ? 4 : 3, vbrace(X + W + 6, yb, yb + h) + label(X + W + 30, yb + h / 2 - 4, 'ÉCART', { anchor: 'start', size: 20 }) + label(X + W + 30, yb + h / 2 + 22, shown(S.ecart) || '', { anchor: 'start', size: 22, color: INK }), upto);
  return canvas(880, 205, body, { title: S.title || 'Schéma de comparaison' });
}

// ───── Transformation ─────  S = { t:'tr', etats:[{ txt, cap, unknown }], transfos:[{ txt, cap, unknown }] }
function tr(S, upto) {
  const n = S.etats.length, bw = n > 2 ? 150 : 190, gap = n > 2 ? (800 - 30 - n * bw) / (n - 1) : 800 - 60 - 2 * bw, y = 70, h = 84;
  let body = '';
  const xs = S.etats.map((_, k) => 30 + k * (bw + gap));
  S.etats.forEach((e, k) => {
    const st = k === 0 ? 1 : k === n - 1 ? 3 : 2;
    body += g(e.unknown ? 4 : st, box(xs[k], y, bw, h, [shown(e)], !!e.unknown, { dashed: !!e.inter }) + label(xs[k] + bw / 2, y + h + 34, e.cap ?? (k === 0 ? 'ÉTAT INITIAL' : k === n - 1 ? 'ÉTAT FINAL' : ''), { size: 19 }), upto);
  });
  S.transfos.forEach((t, k) => {
    const x0 = xs[k] + bw + 8, x1 = xs[k + 1] - 8, ym = y + h / 2;
    const arrow = `<path d="M${x0} ${ym} L${x1 - 18} ${ym}" stroke="${Y}" stroke-width="12"/><path d="M${x1 - 22} ${ym - 18} L${x1} ${ym} L${x1 - 22} ${ym + 18} z" fill="${Y}"/>`;
    const lab = t.unknown ? pill((x0 + x1) / 2, ym - 24, shown(t), true, { size: 20 }) : label((x0 + x1) / 2, ym - 26, shown(t), { size: 22, color: INK });
    body += g(t.unknown ? 4 : 2, arrow + lab + label((x0 + x1) / 2, ym + 42, t.cap || 'TRANSFORMATION', { size: 16 }), upto);
  });
  return canvas(800, 210, body, { title: S.title || 'Schéma de transformation' });
}

// ───── Partage / groupement ─────
// S = { t:'pa', total:{ txt, unknown }, n, nTxt, nUnknown, part:{ txt, unknown }, reste:{ txt, unknown } | null, groupe }
function pa(S, upto) {
  const X = 30, W = 740;
  const ell = S.n > 6 || S.nUnknown || S.ellForce;
  const n = ell ? Math.max(S.n || 0, 7) : S.n;
  const shownN = ell ? 4 : n;
  const hasR = !!S.reste;
  const slots = shownN + (ell ? 1 : 0) + (hasR ? 1 : 0);
  const gap = 12, pw = (W - gap * (slots - 1)) / slots;
  const word = S.groupe ? 'GROUPE' : 'PART';
  let body = g(S.total.unknown ? 4 : 1, box(X, 52, W, 64, [shown(S.total)], !!S.total.unknown) + brace(X, X + W, 42, true) + label(X + W / 2, 22, 'TOTAL'), upto);
  if (S.total.unknown) body = g(1, `<rect x="${X}" y="52" width="${W}" height="64" fill="#fff" stroke="${INK}" stroke-width="2.5"/>` + brace(X, X + W, 42, true) + label(X + W / 2, 22, 'TOTAL'), upto) + body;
  let x = X, parts = '', unk = '';
  for (let k = 0; k < shownN; k++) {
    if (ell && k === 3) { parts += `<text x="${x + pw / 2}" y="186" text-anchor="middle" font-size="40" fill="${Y}">…</text>`; x += pw + gap; }
    const num = ell && k === 3 ? (S.nUnknown ? 'N' : n) : k + 1;
    const b = box(x, 160, pw, 50, [shown(S.part)], !!S.part.unknown);
    if (S.part.unknown) { parts += box(x, 160, pw, 50, [''], false); unk += b; } else parts += b;
    parts += brace(x + 3, x + pw - 3, 150, true) + label(x + pw / 2, 238, `${word} ${num}`, { size: Math.min(18, pw / 5) });
    x += pw + gap;
  }
  const nb = S.nTxt ?? (S.nUnknown ? '?' : String(S.n));
  const nbTxt = `${nb} ${S.groupe ? 'GROUPES' : 'PARTS ÉGALES'}`;
  const xEnd = x - gap;
  body += g(2, parts + brace(X, xEnd, 252, false) + (S.nUnknown ? '' : label((X + xEnd) / 2, 292, nbTxt)), upto);
  if (hasR) body += g(3, box(x, 160, pw, 50, ['reste', shown(S.reste)], !!S.reste.unknown, { dashed: true }) + label(x + pw / 2, 238, 'RESTE', { size: 18 }), upto);
  body += g(4, unk + (S.nUnknown ? pill((X + xEnd) / 2, 296, nbTxt, true, { size: 20 }) : ''), upto);
  return canvas(800, 312, body, { title: S.title || 'Schéma de partage' });
}

// ───── Proportionnalité ─────
// S = { t:'pro', rows:['Euros (€)', 'Yens (¥)'], cols:[[{ txt }, { txt }], …], fleches:[{ de, a, txt }] }
function pro(S, upto) {
  const nC = S.cols.length, hw = 220, cw = Math.min(170, (800 - 40 - hw) / nC), X = 20, y0 = 80, rh = 64;
  let body = g(1, S.rows.map((r, i) => `<rect x="${X}" y="${y0 + i * rh}" width="${hw}" height="${rh}" fill="#fdf1d6" stroke="${INK}" stroke-width="2"/>${label(X + hw / 2, y0 + i * rh + rh / 2 + 8, r, { color: INK, size: 21 })}`).join(''), upto);
  let known = '', unk = '';
  S.cols.forEach((col, j) => col.forEach((c, i) => {
    const b = box(X + hw + j * cw, y0 + i * rh, cw, rh, [shown(c)], !!c.unknown);
    if (c.unknown) { known += box(X + hw + j * cw, y0 + i * rh, cw, rh, [''], false); unk += b; } else known += b;
  }));
  body += g(2, known, upto);
  const arr = (S.fleches || []).map((f) => {
    const xa = X + hw + f.de * cw + cw / 2, xb = X + hw + f.a * cw + cw / 2, yy = y0 - 8, mid = (xa + xb) / 2;
    const dir = xb > xa ? 1 : -1;
    return `<path d="M${xa} ${yy} Q${mid} ${yy - 60} ${xb - dir * 6} ${yy - 4}" fill="none" stroke="${Y}" stroke-width="3.5"/><path d="M${xb - dir * 16} ${yy - 14} L${xb - dir * 2} ${yy - 2} L${xb - dir * 18} ${yy + 2} z" fill="${Y}"/>${label(mid, yy - 38, f.txt, { size: 20, color: '#c62828' })}`;
  }).join('');
  body += g(3, arr, upto);
  body += g(4, unk, upto);
  return canvas(800, y0 + S.rows.length * rh + 14, body, { title: S.title || 'Tableau de proportionnalité' });
}

// ───── Gestion de données ─────  S = { t:'gd', doc, infos:[txt], valeur:{ txt, unknown } }
function gd(S, upto) {
  if (S.ligne) return gdLigne(S, upto);
  const X = 120, W = 560;
  let y = 10, body = '';
  body += g(1, label(400, y + 20, 'DONNÉES', { size: 19 }) + box(X, y + 30, W, 52, [S.doc || 'Tableau – Graphique – Diagramme']), upto);
  y += 96;
  const infos = S.infos.map((t, k) => box(X + 40, y + 30 + k * 58, W - 80, 46, [t], false)).join('');
  body += g(2, `<path d="M400 ${y - 12} L400 ${y + 4}" stroke="${Y}" stroke-width="4"/>` + label(400, y + 20, 'INFORMATIONS UTILES', { size: 19 }) + infos, upto);
  y += 40 + S.infos.length * 58;
  body += g(3, `<path d="M400 ${y - 6} L400 ${y + 8}" stroke="${Y}" stroke-width="4"/>` + label(400, y + 30, 'VALEUR RECHERCHÉE', { size: 19 }) + box(X, y + 40, W, 52, [shown(S.valeur)], S.valeur.unknown !== false), upto);
  return canvas(800, y + 104, body, { title: S.title || 'Schéma de gestion de données' });
}

// ───── Probabilités ─────
// S = { t:'prob', situation:{ titre?, pions?:[{ c, n }], roue?:[c…], cartes?:[c…], txt? }, evenements:[{ txt, proba }], comparaison:{ txt, unknown } }
// Comme le document SCHEMA : SITUATION (l'urne ou l'expérience) → ÉVÉNEMENTS → probabilité de chacun → COMPARAISON ET ANALYSE.
const fleche = (x, y0, y1) => `<path d="M${x} ${y0} L${x} ${y1 - 8}" stroke="${Y}" stroke-width="4"/><path d="M${x - 8} ${y1 - 12} L${x} ${y1} L${x + 8} ${y1 - 12} z" fill="${Y}"/>`;
function dessinSituation(st, X, y, W, h) {
  let out = `<rect x="${X}" y="${y}" width="${W}" height="${h}" fill="#fff" stroke="${INK}" stroke-width="2.5" rx="8"/>`;
  const col = (c) => COULEURS[c]?.c || { noir: '#222', blanc: '#fff' }[c] || c;
  const tx = st.txt ? String(st.txt) : '';
  const zoneH = tx ? h - 40 : h, cy = y + zoneH / 2 + (st.titre ? 10 : 0);
  if (st.titre) out += label(X + 14, y + 28, st.titre, { size: 22, color: INK, anchor: 'start' });
  if (st.roue) {
    const n = st.roue.length, R = Math.min(zoneH / 2 - 18, 56), cx = X + W / 2;
    out += st.roue.map((c, k) => { const a0 = (k / n) * 2 * Math.PI - Math.PI / 2, a1 = ((k + 1) / n) * 2 * Math.PI - Math.PI / 2; return `<path d="M${cx} ${cy} L${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)} A${R} ${R} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)} z" fill="${col(c)}" stroke="#fff" stroke-width="2"/>`; }).join('');
    out += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${INK}" stroke-width="2"/><path d="M${cx - 8} ${cy - R - 14} h16 l-8 14 z" fill="${INK}"/>`;
  } else if (st.pions || st.cartes) {
    const L = st.cartes ? st.cartes : st.pions.flatMap((p) => Array(p.n).fill(p.c));
    const r = L.length > 18 ? 11 : 14, pas = 2 * r + 6, x0 = X + (st.titre ? 90 : 20), usable = W - (x0 - X) - 20;
    const parLigne = Math.max(1, Math.floor(usable / pas)), lignes = Math.ceil(L.length / parLigne);
    const yStart = cy - ((lignes - 1) * pas) / 2;
    out += L.map((c, k) => {
      const i = Math.floor(k / parLigne), j = k % parLigne, nl = Math.min(parLigne, L.length - i * parLigne);
      const xx = X + (st.titre ? 90 : 0) + (usable + 40 - nl * pas) / 2 + j * pas + pas / 2 - (st.titre ? 0 : 10), yy = yStart + i * pas;
      return st.cartes ? `<rect x="${xx - r * 0.75}" y="${yy - r}" width="${r * 1.5}" height="${r * 2}" rx="3" fill="${col(c)}" stroke="${INK}" stroke-width="1.5"/>`
        : `<circle cx="${xx}" cy="${yy}" r="${r}" fill="${col(c)}" stroke="${INK}" stroke-width="1.5"/>`;
    }).join('');
  }
  if (tx) out += box(X + 10, y + h - (st.roue || st.pions || st.cartes ? 42 : h - 10) + (st.titre && !(st.roue || st.pions || st.cartes) ? 16 : 0), W - 20, (st.roue || st.pions || st.cartes ? 34 : h - 20) - (st.titre && !(st.roue || st.pions || st.cartes) ? 16 : 0), W < 400 ? tx.split(/, /).map((t, k, a) => t + (k < a.length - 1 ? ',' : '')) : [tx], false).replace(/<rect[^>]*\/>/, '');
  return out;
}
function prob(S, upto) {
  if (S.ligne) return probLigne(S, upto);
  const X = 40, W = 720, E = S.evenements, n = E.length, gap = 14, w = (W - (n - 1) * gap) / n;
  const sit = S.situation, hS = sit.pions || sit.roue || sit.cartes ? (sit.txt ? 170 : 140) : 90;
  let y = 8, body = '';
  body += g(1, label(400, y + 22, 'SITUATION', { size: 22 }) + dessinSituation(sit, X, y + 34, W, hS), upto);
  y += 34 + hS + 6;
  body += g(2, fleche(400, y, y + 26) + label(400, y + 56, 'ÉVÉNEMENTS', { size: 22 }) + E.map((e, k) => box(X + k * (w + gap), y + 68, w, 58, [e.txt], false)).join(''), upto);
  y += 68 + 58;
  body += g(3, E.map((e, k) => fleche(X + k * (w + gap) + w / 2, y + 4, y + 32) + box(X + k * (w + gap), y + 34, w, 54, [].concat(e.proba).join(' '), false)).join(''), upto);
  y += 34 + 54 + 8;
  body += g(4, fleche(400, y, y + 26) + label(400, y + 56, 'COMPARAISON ET ANALYSE', { size: 22 }) + box(X, y + 68, W, 64, [shown(S.comparaison)], S.comparaison.unknown !== false), upto);
  return canvas(800, y + 68 + 64 + 8, body, { title: S.title || 'Schéma de probabilités' });
}

// Variante en bande (plusieurs situations a, b, c l'une sous l'autre) : SITUATION → ÉVÉNEMENTS (et probabilités) → COMPARAISON.
function probLigne(S, upto) {
  const E = S.evenements, n = E.length, H = 176, top = 42;
  const sx = 8, sw = 230, ex = 290, ew = 300, gap = 8, w = (ew - (n - 1) * gap) / n, cx = 650, cw = 142;
  let body = '';
  body += g(1, label(sx + sw / 2, 24, 'SITUATION', { size: 20 }) + dessinSituation({ ...S.situation, txt: S.situation.roue ? '' : S.situation.txt }, sx, top, sw, H - top - 4), upto);
  const hfl = (x0, x1, y) => `<path d="M${x0} ${y} L${x1 - 8} ${y}" stroke="${Y}" stroke-width="4"/><path d="M${x1 - 12} ${y - 8} L${x1} ${y} L${x1 - 12} ${y + 8} z" fill="${Y}"/>`;
  body += g(2, hfl(sx + sw + 6, ex - 6, top + 60) + label(ex + ew / 2, 24, 'ÉVÉNEMENTS', { size: 20 }) + E.map((e, k) => box(ex + k * (w + gap), top, w, 52, [e.court || e.txt], false)).join(''), upto);
  body += g(3, E.map((e, k) => fleche(ex + k * (w + gap) + w / 2, top + 56, top + 76) + box(ex + k * (w + gap), top + 78, w, 50, [].concat(e.proba), false)).join(''), upto);
  const comp = shown(S.comparaison) === 'équiprobables' ? ['équi-', 'probables'] : shown(S.comparaison).split(/ (?=[>=] )/);
  body += g(4, hfl(ex + ew + 6, cx - 6, top + 60) + label(cx + cw / 2, 14, 'COMPARAISON', { size: 18 }) + label(cx + cw / 2, 36, 'ET ANALYSE', { size: 18 }) + box(cx, top, cw, H - top - 4, comp, S.comparaison.unknown !== false), upto);
  return canvas(800, H + 4, body, { title: S.title || 'Schéma de probabilités' });
}

// ───── Problèmes algébriques ─────
// S = { t:'alg', lettres:[{ l, v, sens }], expression, remplacement, x:{ txt, unknown } }
// Les trois étapes de la leçon (choisir, remplacer, calculer) : LES LETTRES → EXPRESSION ALGÉBRIQUE → REMPLACEMENT → x.
function alg(S, upto) {
  if (S.ligne) return algLigne(S, upto);
  const X = 60, W = 680;
  let y = 8, body = '';
  body += g(1, label(400, y + 22, 'LES LETTRES', { size: 22 }) + S.lettres.map((L, k) => box(X, y + 36 + k * 56, W, 46, [`${L.l} = ${L.v} : ${L.sens}`], false)).join(''), upto);
  y += 36 + S.lettres.length * 56;
  body += g(2, fleche(400, y, y + 26) + label(400, y + 56, `${S.numeros ? 'a. ' : ''}EXPRESSION ALGÉBRIQUE`, { size: 22 }) + box(X + 150, y + 68, W - 300, 54, [S.expression], false), upto);
  y += 68 + 54 + 6;
  body += g(3, fleche(400, y, y + 26) + label(400, y + 56, `${S.numeros ? 'b. ' : ''}REMPLACEMENT`, { size: 22 }) + box(X + 150, y + 68, W - 300, 54, [S.remplacement], false), upto);
  y += 68 + 54 + 6;
  body += g(4, fleche(400, y, y + 26) + label(400, y + 56, `${S.numeros ? 'c. ' : ''}CALCUL : x, CE QUE JE CHERCHE`, { size: 22 }) + box(X + 150, y + 68, W - 300, 54, [shown(S.x)], S.x.unknown !== false), upto);
  return canvas(800, y + 68 + 54 + 8, body, { title: S.title || 'Schéma du problème algébrique' });
}

// Variantes en largeur (TNI, cahier) : moins hautes, les légendes restent grandes.
const hfleche = (x0, x1, y) => `<path d="M${x0} ${y} L${x1 - 8} ${y}" stroke="${Y}" stroke-width="4"/><path d="M${x1 - 12} ${y - 8} L${x1} ${y} L${x1 - 12} ${y + 8} z" fill="${Y}"/>`;
const motsEn = (t, n) => { const m = String(t).split(' '), L = []; let cur = ''; for (const x of m) { if (cur && (cur + ' ' + x).length > n) { L.push(cur); cur = x; } else cur = cur ? `${cur} ${x}` : x; } if (cur) L.push(cur); return L; };
function gdLigne(S, upto) {
  const top = 34, n = S.infos.length, bh = 58, gap = 8, H = Math.max(n * (bh + gap) - gap, 120);
  const dx = 6, dw = 170, ix = 216, iw = 380, vx = 642, vw = 152;
  let body = g(1, label(dx + dw / 2, 22, 'DONNÉES', { size: 20 }) + box(dx, top, dw, H, motsEn(S.doc || 'Tableau – Graphique – Diagramme', 13), false), upto);
  body += g(2, hfleche(dx + dw + 4, ix - 4, top + H / 2) + label(ix + iw / 2, 22, 'INFORMATIONS UTILES', { size: 20 }) + S.infos.map((t, k) => box(ix, top + k * (bh + gap), iw, bh, [t], false)).join(''), upto);
  body += g(3, hfleche(ix + iw + 4, vx - 4, top + H / 2) + label(vx + vw / 2, 22, 'VALEUR CHERCHÉE', { size: 18 }) + box(vx, top, vw, H, shown(S.valeur).split(/ · /).flatMap((t) => motsEn(t, 12)), S.valeur.unknown !== false), upto);
  return canvas(800, top + H + 6, body, { title: S.title || 'Schéma de gestion de données' });
}
function algLigne(S, upto) {
  const top = 34, n = S.lettres.length, bh = 50, gap = 8;
  let body = g(1, label(400, 22, 'LES LETTRES', { size: 20 }) + S.lettres.map((L, k) => box(60, top + k * (bh + gap), 680, bh, [`${L.l} = ${L.v} : ${L.sens}`], false)).join(''), upto);
  const y = top + n * (bh + gap) + 34, w = 220, xs = [10, 290, 570];
  body += g(2, fleche(400, y - 34, y - 6) + label(xs[0] + w / 2, y + 16, `${S.numeros ? 'a. ' : ''}EXPRESSION`, { size: 18 }) + box(xs[0], y + 26, w, 56, [S.expression], false), upto);
  body += g(3, hfleche(xs[0] + w + 6, xs[1] - 6, y + 54) + label(xs[1] + w / 2, y + 16, `${S.numeros ? 'b. ' : ''}REMPLACEMENT`, { size: 18 }) + box(xs[1], y + 26, w, 56, [S.remplacement], false), upto);
  body += g(4, hfleche(xs[1] + w + 6, xs[2] - 6, y + 54) + label(xs[2] + w / 2, y + 16, `${S.numeros ? 'c. ' : ''}CALCUL DE x`, { size: 18 }) + box(xs[2], y + 26, w, 56, [shown(S.x)], S.x.unknown !== false), upto);
  return canvas(800, y + 26 + 56 + 6, body, { title: S.title || 'Schéma du problème algébrique' });
}

const DRAW = { pt, cmp, tr, pa, pro, gd, prob, alg };
/** SVG du schéma. upto : dernière étape dessinée (null = tout). anim : apparition progressive. */
export function schemaSvg(S, { upto = null, anim = false } = {}) {
  return DRAW[S.t](S, upto, anim).replace('class="schema"', anim ? 'class="schema anim"' : 'class="schema"');
}

/** Où se trouve l'inconnue ? (texte pour l'élève) */
export function inconnueDe(S) {
  if (S.t === 'pt') return S.tout.unknown ? 'le tout' : 'une partie';
  if (S.t === 'cmp') return S.ecart.unknown ? 'l’écart' : 'une des deux quantités';
  if (S.t === 'tr') { const k = S.etats.findIndex((e) => e.unknown); return k === 0 ? 'l’état initial' : k > 0 ? 'l’état final' : 'la transformation'; }
  if (S.t === 'pa') return S.total.unknown ? 'le total' : S.nUnknown ? 'le nombre de parts' : S.part.unknown ? 'la valeur d’une part' : 'le reste';
  if (S.t === 'pro') return 'une valeur manquante du tableau';
  if (S.t === 'prob') return 'la comparaison : je classe les événements';
  if (S.t === 'alg') return 'x, le résultat que je cherche';
  return 'la valeur recherchée';
}

// ───── Cases à compléter ─────
const LET = 'ABCDEFGHIJ';
/**
 * Liste des cases d'un schéma : [{ nom, attendu, get, set }] (attendu = texte, « ? » pour l'inconnue).
 * Les cases « inter » (état intermédiaire non demandé) et vides ne sont pas proposées.
 */
export function slotsOf(S) {
  const L = [];
  const add = (nom, o, key = 'txt') => { if (!o || o.inter || o[key] === '' || o[key] == null) return; L.push({ nom, attendu: o.unknown ? '?' : String(o[key]), o, key }); };
  if (S.t === 'pt') { add('Le tout', S.tout); S.parts.forEach((p) => add(`Partie : ${p.label}`, p)); }
  else if (S.t === 'cmp') { add(S.a.label, S.a); add(S.b.label, S.b); add('L’écart', S.ecart); }
  else if (S.t === 'tr') {
    S.etats.forEach((e, k) => add(k === 0 ? 'État initial' : k === S.etats.length - 1 ? 'État final' : `État intermédiaire`, e));
    S.transfos.forEach((t, k) => add(S.transfos.length > 1 ? `Transformation ${k + 1} (${t.cap || ''})` : 'Transformation', t));
  } else if (S.t === 'pa') {
    add('Le total', S.total); add(S.groupe ? 'Valeur d’un groupe' : 'Valeur d’une part', S.part);
    L.push({ nom: S.groupe ? 'Nombre de groupes' : 'Nombre de parts', attendu: S.nUnknown ? '?' : String(S.nTxt ?? S.n), o: S, key: 'nTxt', isN: true });
    if (S.reste) add('Le reste', S.reste);
  } else if (S.t === 'pro') S.cols.forEach((col, j) => col.forEach((c, i) => add(`${S.rows[i]}, colonne ${j + 1}`, c)));
  return L.map((s, k) => ({ ...s, lettre: LET[k] }));
}
/** Copie du schéma où chaque case porte sa lettre (aucune hachure : c'est à l'élève de placer l'inconnue). */
export function blankSchema(S, valeurs = {}) {
  const C = JSON.parse(JSON.stringify(S));
  const slots = slotsOf(C);
  for (const s of slots) {
    const v = valeurs[s.lettre];
    if (s.isN) { C.nTxt = v ? `${s.lettre} = ${v}` : s.lettre; C.nUnknown = false; continue; }
    s.o[s.key] = v ? `${s.lettre} : ${v}` : s.lettre; s.o.unknown = v === '?';
  }
  if (C.t === 'pa') { C.ellForce = C.ellForce || S.nUnknown; C.nUnknown = false; }
  return C;
}
