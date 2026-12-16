// Texte : typographie française, petit balisage des énoncés, unités, lecture et vérification des réponses,
// calculs posés (réutilise le moteur de Calcul posé CM2 : pose/layout.js + pose/grid.js).
import { parseDec, fmt, eq, scaleTo, P10, norm } from '../pose/num.js';
import { layoutAdd, layoutSub, layoutMul, layoutDiv } from '../pose/layout.js';
import { gridHtml } from '../pose/grid.js';

export const NBSP = '\u00a0', NNBSP = '\u202f';
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const UNITS_RE = '(?:mm|cm|dm|m|km|mg|g|kg|t|ml|cl|dl|l|L|h|min|s|€|euros?|centimes?|ans?|°C|%)';
/** Typographie française : apostrophe courbe, espaces insécables (? ! : ; « »), milliers, nombre + unité. */
export function typo(s) {
  return String(s)
    .replace(/'/g, '’')
    .replace(/ ([?!:;»])/g, `${NBSP}$1`)
    .replace(/« /g, `«${NBSP}`)
    .replace(/(\d) (?=\d{3}(?!\d))/g, `$1${NNBSP}`)
    .replace(/(\d) (?=\d{3}(?!\d))/g, `$1${NNBSP}`)
    .replace(new RegExp(`(\\d) (?=${UNITS_RE}(?![\\wà-ÿ]))`, 'g'), `$1${NBSP}`)
    .replace(/ ([×÷=+−])/g, `${NBSP}$1`);
}
/** Balisage : [[donnée]] entourée, __question__ soulignée, **gras**, ==surligné==. Texte échappé puis typographié. */
export function md(s) {
  return typo(esc(s))
    .replace(/\[\[(.+?)\]\]/g, '<span class="code-d">$1</span>')
    .replace(/__(.+?)__/g, '<span class="code-q">$1</span>')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/==(.+?)==/g, '<mark>$1</mark>');
}
/** Énoncé non codé (élève) : on retire les codes. */
export const plain = (s) => md(String(s).replace(/\[\[(.+?)\]\]/g, '$1').replace(/__(.+?)__/g, '**$1**'));

// ───── Unités ─────
// facteur = nombre d'unités de base (entier) ; la base est la plus petite unité de la famille.
export const FAMILLES = {
  longueur: { mm: 1, cm: 10, dm: 100, m: 1000, km: 1000000 },
  masse: { g: 1, kg: 1000, t: 1000000 },
  contenance: { ml: 1, cl: 10, dl: 100, l: 1000 },
  monnaie: { centimes: 1, '€': 100 },
  duree: { s: 1, min: 60, h: 3600 },
};
const ALIAS = { euro: '€', euros: '€', L: 'l', centime: 'centimes' };
export const unitOf = (u) => ALIAS[u] || u;
export function familleOf(u) { u = unitOf(u); return Object.keys(FAMILLES).find((f) => u in FAMILLES[f]) || null; }

/** Lit un nombre saisi par l'élève (« 1 127 », « 3,50 », « 3.5 »). null si illisible. */
export function lireNombre(s) {
  try { return parseDec(String(s).trim().replace(/^\+/, '')); } catch { return null; }
}
/** Vrai si (v, u) et (attendu, ua) désignent la même grandeur (écritures équivalentes : 3,5 = 3,50 ; 2 m = 200 cm). */
export function memeGrandeur(v, u, att, ua) {
  u = unitOf(u || ''); ua = unitOf(ua || '');
  if (u === ua) return eq(v, att);
  const f = familleOf(ua);
  if (!f || familleOf(u) !== f) return false;
  const F = FAMILLES[f];
  const a = { m: v.m * BigInt(F[u]), s: v.s }, b = { m: att.m * BigInt(F[ua]), s: att.s };
  return eq(a, b);
}
export const N = (s) => parseDec(s);
export const fmtN = (x) => fmt(x);

// ───── Calcul posé (statique, pour les exemples et les corrections) ─────
const D = (s) => parseDec(s);
/** op : 'add' | 'sub' | 'mul' | 'div' ; a, b : chaînes. Renvoie le modèle de Calcul posé. */
export function layoutCalc(op, a, b, ...autres) {
  if (op === 'add') return layoutAdd([D(a), D(b), ...autres.map(D)]); // addition de plusieurs nombres : posée en une fois
  if (op === 'sub') return layoutSub(D(a), D(b), { method: 'cassage' });
  if (op === 'mul') return layoutMul(D(a), D(b));
  return layoutDiv(D(a), Number(D(b).m), { mode: op === 'divd' || D(a).s ? 'decimal' : 'reste' });
}
/** HTML d'un calcul posé complet (correction). cw : côté du carreau en px. */
export function poseHtml(op, a, b, { cw = 34, autres = [] } = {}) {
  const L = layoutCalc(op, a, b, ...autres);
  return `<div class="pose-box">${gridHtml(L, { mode: 'static' }).replace('style="--gw', `style="--cw:${cw}px;--gw`)}</div>`;
}

/** Résultat exact d'une opération (pour les tests et la vérification). */
export function calc(op, a, b, ...autres) {
  if (op === 'add' && autres.length) return [b, ...autres].reduce((acc, x) => calc('add', fmtPlain(acc), x), D(a));
  const A = D(a), B = D(b), s = Math.max(A.s, B.s);
  const x = scaleTo(A, s).m, y = scaleTo(B, s).m;
  if (op === 'add') return norm({ m: x + y, s });
  if (op === 'sub') return norm({ m: x - y, s });
  if (op === 'mul') return norm({ m: A.m * B.m, s: A.s + B.s });
  // division : quotient entier et reste (div, entiers) ; quotient décimal exact (divd ou dividende décimal)
  if (op === 'div' && !A.s && !B.s) return { q: norm({ m: A.m / B.m, s: 0 }), r: A.m % B.m };
  const num = A.m * P10(B.s + 4), den = B.m * P10(A.s);
  return norm({ m: num / den, s: 4 });
}
// écriture simple d'un décimal exact { m, s } (pour enchaîner les additions)
const fmtPlain = (x) => (typeof x === 'string' ? x : (() => { const neg = x.m < 0n, t = (neg ? -x.m : x.m).toString().padStart(x.s + 1, '0'); return (neg ? '-' : '') + (x.s ? `${t.slice(0, -x.s)},${t.slice(-x.s)}` : t); })());
export const SIGN = { add: '+', sub: '−', mul: '×', div: '÷', divd: '÷' };
/** Adresse d'une image de public/assets/img (dans l'aperçu en un seul fichier, l'image est incluse : globalThis.__IMG). */
export const imgSrc = (f) => globalThis.__IMG?.[f] || `assets/img/${f}`;
