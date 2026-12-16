// Verso des BEX : la correction telle que l'élève l'écrit dans son cahier, sur papier Seyès, en cursive bleue :
//   1. le titre en rouge souligné : « Problèmes : {titre de la leçon} ({n°}) » ;
//   2. le schéma (dessiné à la règle, légendes en cursive) ;
//   3. le ou les calculs posés, un chiffre par carreau (pose/seyes.js, même rendu que Calcul posé CM2) ;
//   4. la phrase réponse.
// Tout est en SVG (mm), calé sur les carreaux. Zoom adaptatif ×4 … ×1 (jamais en dessous) : on garde le plus grand zoom
// où tout tient sur la page ; sinon, le verso est signalé (« proposer un texte plus court »).
import { SEY, ZOOMS, margeOf, FS, seyesLines, opSvg, mesure } from '../pose/seyes.js';
import { schemaSvg } from './schema.js';
import { layoutCalc, N } from './texte.js';
import { phraseRep } from './probleme.js';

const BLUE = '#1d3fa6', RED = '#c62828';
const r3 = (v) => Math.round(v * 1000) / 1000;
const esc = (s) => String(s).replace(/ /g, ' ').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const texte = (html) => String(html).replace(/<[^>]+>/g, '').replace(/\*\*|__|\[\[|\]\]/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();
const POSE = 0.2; // l'écriture est posée sur la ligne : 0,2 mm au-dessus, quel que soit le zoom (écart ≤ 0,3 mm)
const SCH_FS = 23; // taille des légendes du schéma (unités du viewBox) : écrites à la taille de l'écriture (0,5 carreau)

/** Coupe une phrase en lignes qui tiennent dans « largeur » carreaux. */
function couper(t, largeur, fs = FS.text) {
  // jamais de coupure dans un nombre (1 400), ni entre un nombre et son unité (1 h 56 min, 860 kg)
  t = t.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0').replace(/(\d) (?=(h|min|s|kg|g|mg|t|km|m|cm|mm|l|cl|ml|€|%)(\s|$|[.,;:!?)]))/g, '$1\u00a0').replace(/\b(h) (?=\d)/g, '$1\u00a0');
  const mots = t.split(' '), out = []; let cur = '';
  for (const m of mots) { const essai = cur ? `${cur} ${m}` : m; if (cur && mesure(essai, fs) > largeur) { out.push(cur); cur = m; } else cur = essai; }
  if (cur) out.push(cur);
  return out.some((l) => mesure(l, fs) > largeur) ? null : out;
}

/** Ce que l'élève écrit : { schema, calculs (layouts), lignes (texte en ligne), phrase }. */
export function cahierDe(P) {
  // Au cahier, pas de « bande » de retenues à droite de la multiplication (aide de l'appli) : seule l'opération est écrite.
  const calculs = (P.calculs || []).map((c) => {
    const L = layoutCalc(c[0], c[1], c[2], ...c.slice(3));
    if (!L.cells.some((x) => x.role === 'strip')) return L;
    const W = Math.max(...L.cells.filter((x) => x.role !== 'strip' && x.v !== '').map((x) => x.c)) + 1;
    return { ...L, W: Math.min(L.W, W), cells: L.cells.filter((x) => x.role !== 'strip') };
  });
  const lignes = P.cahier?.lignes ? P.cahier.lignes.map(texte) : [];
  const avant = P.cahier?.avant ? P.cahier.avant.map(texte) : []; // lignes écrites AVANT les calculs posés (algèbre : expression, substitution)
  const phrase = P.cahier && 'phrase' in P.cahier ? texte(P.cahier.phrase) : P.phrase ? texte(phraseRep(P)) : texte(P.corr?.at(-1)?.[1]?.[0] || '');
  return { schema: P.schemas || P.schema, calculs, lignes, phrase, avant };
}

function placer(C, titre, z, { top, gap, aDroite, sk = 1 }) {
  const car = SEY.big * z, marge = margeOf(z), x0 = marge;
  const cols = Math.floor((SEY.w - marge - car * 0.3) / car), rows = Math.floor(SEY.h / car + 1e-9);
  // titre (1 ou 2 lignes)
  const tl = couper(titre, cols - 0.4, FS.title); if (!tl || tl.length > 2) return null;
  let y = tl.length - 1 + top;
  let body = `<g font-family="'Playwrite FR Moderne', cursive" font-weight="300">`;
  tl.forEach((t, k) => {
    const yb = (k + 1) * car, len = mesure(t, FS.title) * car;
    body += `<text class="bl" x="${r3(x0 + car * 0.2)}" y="${r3(yb - POSE)}" font-size="${r3(car * FS.title)}" fill="${RED}">${esc(t)}</text>`;
    body += `<line x1="${r3(x0 + car * 0.2)}" y1="${r3(yb + car * 0.12)}" x2="${r3(x0 + car * 0.2 + len)}" y2="${r3(yb + car * 0.12)}" stroke="${RED}" stroke-width="${r3(0.3 * Math.min(z, 2.5))}"/>`;
  });
  body += '</g>';
  // lignes écrites avant les calculs (algèbre : a. l'expression, b. la substitution)
  const AV = [];
  for (const t of C.avant || []) { const c = couper(t, cols - 1); if (!c) return null; AV.push(...c); }
  const avPlaced = AV.map((t, k) => ({ t, gy: y + k }));
  if (AV.length) y += AV.length + (C.calculs.length ? gap : 0);
  // schéma : légendes à la taille de l'écriture, plus petit seulement s'il ne tient pas en largeur
  let sch = null;
  if (C.schema) {
    // un schéma, ou plusieurs côte à côte (probabilités : un schéma par situation a, b, c)
    const items = (Array.isArray(C.schema) ? C.schema : [C.schema]).map((S) => {
      const svg = schemaSvg(S, { anim: false });
      const [, , vw, vh] = (svg.match(/viewBox="([^"]+)"/)?.[1] || '0 0 800 240').split(/\s+/).map(Number);
      return { svg, vw, vh, w: vw * FS.text / SCH_FS };
    });
    if (items.length > 1 && items.every((it, k) => [].concat(C.schema)[k].ligne)) {
      // schémas en bandes (probabilités a, b, c) : l'un sous l'autre, toute la largeur (sk : réduction si besoin)
      let gy = y;
      for (const it of items) { it.w = Math.min(it.w, cols - 1) * (sk || 1); it.h = Math.ceil((it.w * it.vh) / it.vw - 1e-6); it.gx = 1; it.gy = gy; gy += it.h; }
      sch = { items, w: Math.max(...items.map((it) => it.w)), h: gy - y, gx: 1, gy: y, pile: true };
    } else {
      const esp = items.length > 1 ? 1 : 0, dispo = cols - 1 - esp * (items.length - 1), tot = items.reduce((a, it) => a + it.w, 0);
      const k = tot > dispo ? dispo / tot : 1;
      if (items.length > 1 && k < 0.5) return null; // plusieurs schémas : légendes au moins à la moitié de l'écriture, sinon zoom plus petit
      let gx = 1;
      for (const it of items) { it.w *= k; it.h = (it.w * it.vh) / it.vw; it.gx = gx; it.gy = y; gx += it.w + esp; }
      const h = Math.ceil(Math.max(...items.map((it) => it.h)) - 1e-6);
      for (const it of items) it.h = h;
      sch = { items, w: gx - 1 - esp, h, gx: 1, gy: y };
    }
  }
  // calculs posés, en bandes, à droite du schéma (s'il y a la place) ou en dessous
  const blocks = C.calculs.map((L) => ({ L, w: 1 + L.W, h: L.H }));
  let zx = 0, zy = y, zw = cols;
  if (sch) {
    if (aDroite) { zx = Math.ceil(sch.gx + sch.w) + 1; zw = cols - zx; }
    else { zy = y + sch.h + gap; }
  }
  if (blocks.some((b) => b.w > zw)) return null;
  const bands = []; let cur = null;
  for (const b of blocks) { if (!cur || cur.w + 1 + b.w > zw) { cur = { w: -1, h: 0, items: [] }; bands.push(cur); } b.x = cur.w + 1; cur.w += 1 + b.w; cur.h = Math.max(cur.h, b.h); cur.items.push(b); }
  let yy = zy; bands.forEach((bd, k) => { bd.y = yy; yy += bd.h + (k < bands.length - 1 ? gap : 0); });
  let fin = Math.max(sch ? sch.gy + sch.h : y, bands.length ? yy : 0);
  if (aDroite && sch && bands.length && yy > sch.gy + sch.h + 2) return null; // à droite : seulement si ça ne dépasse pas trop
  // lignes écrites (calculs en ligne…) et phrase réponse, en dessous
  const L = [];
  for (const t of C.lignes) { const c = couper(t, cols - 1); if (!c) return null; L.push(...c); }
  const ph = C.phrase ? couper(C.phrase, cols - 1) : [];
  if (!ph) return null;
  let ly = fin + (bands.length || sch ? gap : 0);
  const placed = [...avPlaced, ...[...L, ...ph].map((t, k) => ({ t, gy: ly + k + (k >= L.length && L.length ? gap : 0) }))];
  const used = placed.length ? Math.max(placed.at(-1).gy + 1, fin) : fin;
  if (used > rows) return null;
  // dessin
  if (sch) for (const it of sch.items) body += it.svg.replace('<svg class="schema"', `<svg class="schema bschema" x="${r3(x0 + it.gx * car)}" y="${r3(it.gy * car + car * 0.15)}" width="${r3(it.w * car)}" height="${r3(it.h * car - car * 0.3)}" preserveAspectRatio="xMidYMin meet"`);
  for (const bd of bands) for (const b of bd.items) body += opSvg(b.L, zx + b.x + 1, bd.y, car, z, x0);
  body += `<g font-family="'Playwrite FR Moderne', cursive" font-weight="300">`;
  for (const l of placed) body += `<text class="bl" x="${r3(x0 + car * 1.2)}" y="${r3((l.gy + 1) * car - POSE)}" font-size="${r3(car * FS.text)}" fill="${BLUE}">${esc(l.t)}</text>`;
  body += '</g>';
  return { body, used, rows };
}

/** Verso complet au plus grand zoom qui tient : { svg, z, over }. */
export function versoProbleme(P, titre) {
  const C = cahierDe(P);
  const essais = [];
  for (const sk of [1, 0.85, 0.7, 0.6]) for (const top of [2, 1]) for (const gap of [1, 0]) for (const aDroite of [false, true]) essais.push({ top, gap, aDroite, sk });
  for (const z of ZOOMS) {
    for (const e of essais) {
      const p = placer(C, titre, z, e);
      if (p) return { svg: `<svg class="bsvg" viewBox="0 0 ${SEY.w} ${SEY.h}" width="${SEY.w}mm" height="${SEY.h}mm" xmlns="http://www.w3.org/2000/svg">${seyesLines(z)}${p.body}</svg>`, z, over: false };
    }
  }
  const p = placer(C, titre, 1, { top: 1, gap: 0, aDroite: true }) || placer(C, titre, 1, { top: 1, gap: 0, aDroite: false }) || { body: '' };
  return { svg: `<svg class="bsvg" viewBox="0 0 ${SEY.w} ${SEY.h}" width="${SEY.w}mm" height="${SEY.h}mm">${seyesLines(1)}${p.body}</svg>`, z: 1, over: true };
}
export { N };
