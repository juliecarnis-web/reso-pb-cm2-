// Mise en page d'une opération posée : un chiffre par carreau, colonnes et virgules alignées.
// Le même modèle sert à l'écran interactif (élève), à la correction au TNI et au verso des BEX (cursive sur Seyès).
//
// Modèle renvoyé :
//   { op, W (colonnes), H (lignes), cells[], lines[], order[] (ids à saisir, dans l'ordre du calcul), steps[], answer, meta }
//   cellule : { id, r, c, slot, v (attendu, '' = case qui doit rester vide), given (déjà écrit), input, opt (vide accepté),
//               grey (zéro utile), role, hint, max (nb de caractères), strikeIf (id de la case qui fait barrer ce chiffre) }
//   slot : 'main' (chiffre du carreau), 'top' (petit, en haut du carreau : retenue, cassage), 'topL' (petit, dans l'intervalle
//          à gauche, en haut : « 1 » de l'écart constant), 'botL' (« +1 » en bas à gauche), 'comma' (virgule sur le trait
//          vertical à droite du carreau), 'mid' (petit, centré : retenues de la multiplication, à droite du calcul).
//   ligne : { t: 'h', y, x0, x1, k } (trait d'opération sous la ligne y-1) ou { t: 'v', x, y0, y1, k: 'potence' }
import { P10, digitsOf, fmt, norm, scaleTo, intPart } from './num.js';

const RANG_ENT = ['unités', 'dizaines', 'centaines', 'unités de mille', 'dizaines de mille', 'centaines de mille', 'unités de millions', 'dizaines de millions', 'centaines de millions', 'unités de milliards', 'dizaines de milliards', 'centaines de milliards'];
const RANG_DEC = ['dixièmes', 'centièmes', 'millièmes', 'dix-millièmes', 'cent-millièmes', 'millionièmes'];
export const rang = (p) => (p >= 0 ? RANG_ENT[p] : RANG_DEC[-p - 1]);

function builder(op) {
  const L = { op, cells: [], lines: [], order: [], steps: [], W: 0, H: 0 };
  L.put = (o) => { const cell = { id: L.cells.length, slot: 'main', v: '', given: false, input: false, opt: false, max: 1, ...o }; L.cells.push(cell); L.W = Math.max(L.W, cell.c + 1); L.H = Math.max(L.H, cell.r + 1); return cell; };
  L.giv = (r, c, v, o = {}) => L.put({ r, c, v, given: true, ...o });
  L.inp = (r, c, v, o = {}) => L.put({ r, c, v, input: true, ...o });
  L.step = (cells, say) => { const ids = cells.filter(Boolean).map((x) => x.id); L.steps.push({ ids, say }); ids.forEach((id) => { if (L.cells[id].input && !L.order.includes(id)) L.order.push(id); }); };
  return L;
}
const finish = (L) => {
  for (const c of L.cells) if (c.input && !L.order.includes(c.id)) L.order.push(c.id); // filet de sécurité
  delete L.put; delete L.giv; delete L.inp; delete L.step; return L; };

// ───────────────────────── Addition (2 ou 3 termes) ─────────────────────────
export function layoutAdd(terms, opts = {}) {
  const L = builder('add');
  const S = Math.max(...terms.map((t) => t.s));
  const al = terms.map((t) => scaleTo(t, S).m);
  const sum = al.reduce((a, b) => a + b, 0n);
  const tInt = Math.max(...terms.map((t) => intPart(t).toString().length));
  const sumDig = digitsOf({ m: sum, s: S });
  const I = Math.max(tInt, sumDig.length - S) + (sumDig.length - S > tInt ? 0 : 1); // une colonne de plus pour une éventuelle retenue finale
  const col = (p) => 1 + (I - 1 - p);
  const lastC = col(-S);
  const k = terms.length;
  // Termes
  const zc = []; // zéros utiles (et virgule d'un entier) : l'élève peut les écrire, ou les traiter de tête
  terms.forEach((t, ti) => {
    const d = digitsOf(t), ip = d.length - t.s;
    for (let j = 0; j < d.length; j++) L.giv(ti, col(ip - 1 - j), d[j], { role: 'term' });
    if (S > 0 && t.s === 0) zc.push(L.inp(ti, col(0), ',', { slot: 'comma', opt: true, role: 'zcomma', hint: { t: 'zero' } }));
    else if (S > 0) L.giv(ti, col(0), ',', { slot: 'comma', role: 'comma' });
    for (let p = -t.s - 1; p >= -S; p--) zc.push(L.inp(ti, col(p), '0', { opt: true, role: 'zero', hint: { t: 'zero' } }));
  });
  if (zc.length) L.step(zc, 'Je complète avec des zéros utiles pour avoir autant de chiffres après la virgule (je peux aussi les compter de tête).');
  L.giv(k - 1, 0, '+', { role: 'sign' });
  L.lines.push({ t: 'h', y: k, x0: 0, x1: lastC + 1, k: 'bar' });
  // Retenues et résultat, de droite à gauche
  const res = [], car = {};
  let carry = 0n;
  const colDigits = (p) => al.map((m) => (m / P10(p + S)) % 10n);
  const comma = S > 0 ? L.inp(k, col(0), ',', { slot: 'comma', role: 'comma', hint: { t: 'comma-add' } }) : null;
  if (comma) L.step([comma], 'Je place la virgule du résultat sous les autres virgules.');
  for (let p = -S; p <= I - 1; p++) {
    const ds = colDigits(p);
    const tot = ds.reduce((a, b) => a + b, 0n) + carry;
    const isLast = p === I - 1;
    const digit = tot % 10n, out = tot / 10n;
    const leading = isLast && tot === 0n;
    const rc = L.inp(k, col(p), leading ? '' : String(digit), { role: 'res', hint: { t: 'add', p, ds: ds.map(String), carry: String(carry), tot: String(tot) } });
    res.push(rc);
    let cc = null;
    if (p + 1 <= I - 1 && p + 1 < tInt) { // retenue au-dessus de la colonne suivante (s'il y a des chiffres à additionner)
      cc = L.inp(0, col(p + 1), out ? String(out) : '', { slot: 'top', role: 'carry', opt: !opts.carriesRequired && !out, hint: { t: 'carry', p: p + 1, tot: String(tot) } });
      car[p + 1] = cc;
      carry = out;
    } else if (out && p + 1 <= I - 1) {
      // la retenue va dans une colonne sans autre chiffre : elle s'écrit directement au résultat (13 → « 13 »)
      carry = out;
    } else carry = out;
    const carryIn = tot - ds.reduce((a, b) => a + b, 0n);
    const parts = ds.filter((x, i) => digitsAtCol(terms[i], p, S) || p < 0).map(String);
    const expr = [...parts, ...(carryIn ? [String(carryIn)] : [])].join(' + ');
    if (leading) L.order.push(rc.id); // case qui doit rester vide (pas de zéro inutile à gauche)
    else L.step([rc, cc], `Colonne des ${rang(p)} : ${expr || '0'} = ${tot}${out ? ` : j'écris ${digit} et je retiens ${out}` : ` : j'écris ${digit}`}.`);
  }
  L.answer = `${terms.map((t) => fmt(t)).join(' + ')} = ${fmt({ m: sum, s: S })}`;
  L.result = norm({ m: sum, s: S });
  return finish(L);
}
function digitsAtCol(t, p, S) { // le terme a-t-il un vrai chiffre (pas un zéro utile) dans cette colonne ?
  const d = digitsOf(t), ip = d.length - t.s;
  return p <= ip - 1 && p >= -t.s;
}

// ───────────────────────── Soustraction ─────────────────────────
// method : 'cassage' (emprunt : le chiffre du haut est barré et remplacé) ou 'ecart' (écart constant : +10 en haut, +1 en bas)
export function layoutSub(a, b, { method = 'cassage', carriesRequired = true } = {}) {
  const L = builder('sub');
  L.method = method;
  const S = Math.max(a.s, b.s);
  const A = scaleTo(a, S).m, B = scaleTo(b, S).m;
  const ad = digitsOf({ m: A, s: S }), I = ad.length - S;
  const N = I + S, col = (p) => 1 + (I - 1 - p), lastC = col(-S);
  const dig = (m, p) => Number((m / P10(p + S)) % 10n);
  const bd = digitsOf(b), bip = bd.length - b.s;
  // Haut
  const top = {};
  const zc = []; // zéros utiles : facultatifs pour l'élève
  for (let p = I - 1; p >= -S; p--) {
    if (p < -a.s) { top[p] = L.inp(0, col(p), '0', { opt: true, role: 'zero', hint: { t: 'zero' } }); zc.push(top[p]); }
    else top[p] = L.giv(0, col(p), String(dig(A, p)), { role: 'term' });
  }
  if (S > 0) { if (a.s === 0) zc.push(L.inp(0, col(0), ',', { slot: 'comma', opt: true, role: 'zcomma', hint: { t: 'zero' } })); else L.giv(0, col(0), ',', { slot: 'comma', role: 'comma' }); }
  for (let j = 0; j < bd.length; j++) L.giv(1, col(bip - 1 - j), bd[j], { role: 'term' });
  for (let p = -b.s - 1; p >= -S; p--) zc.push(L.inp(1, col(p), '0', { opt: true, role: 'zero', hint: { t: 'zero' } }));
  if (S > 0) { if (b.s === 0) zc.push(L.inp(1, col(0), ',', { slot: 'comma', opt: true, role: 'zcomma', hint: { t: 'zero' } })); else L.giv(1, col(0), ',', { slot: 'comma', role: 'comma' }); }
  if (zc.length) L.step(zc, 'Je complète avec des zéros utiles pour avoir autant de chiffres après la virgule (je peux aussi les compter de tête).');
  L.giv(1, 0, '−', { role: 'sign' });
  L.lines.push({ t: 'h', y: 2, x0: 0, x1: lastC + 1, k: 'bar' });
  const R = A - B;
  const rd = R.toString();
  const comma = S > 0 ? L.inp(2, col(0), ',', { slot: 'comma', role: 'comma', hint: { t: 'comma-add' } }) : null;
  if (comma) L.step([comma], 'Je place la virgule du résultat sous les autres virgules.');
  const resDigit = (p) => { const lead = p > -S && (R / P10(p + S)) === 0n && p >= 0; return lead && p > 0 ? '' : String(dig(R, p)); };
  if (method === 'cassage') {
    const work = []; for (let p = -S; p <= I - 1; p++) work[p + S] = dig(A, p);
    const orig = [...work], bdig = []; for (let p = -S; p <= I - 1; p++) bdig[p + S] = dig(B, p);
    const events = [];
    for (let j = 0; j < N; j++) {
      if (work[j] < bdig[j]) {
        let k = j + 1; while (work[k] === 0) k++;
        work[k] -= 1; for (let t = k - 1; t > j; t--) work[t] = 9;
        work[j] += 10; events.push({ j, k });
      }
    }
    const cas = {};
    for (let j = 0; j < N; j++) {
      const p = j - S;
      cas[p] = L.inp(0, col(p), work[j] !== orig[j] ? String(work[j]) : '', { slot: 'top', max: 2, role: 'cas', opt: !carriesRequired && work[j] === orig[j], hint: { t: 'cas', p, top: orig[j], bot: bdig[j] } });
      top[p].strikeIf = cas[p].id;
    }
    for (let j = 0; j < N; j++) {
      const p = j - S, v = resDigit(p);
      const ev = events.find((e) => e.j === j);
      const rc = L.inp(2, col(p), v, { role: 'res', hint: { t: 'sub', p, top: work[j], bot: bdig[j] } });
      const casCells = ev ? Array.from({ length: ev.k - ev.j + 1 }, (_, t) => cas[ev.j + t - S]) : [];
      let say = `Colonne des ${rang(p)} : `;
      if (ev) say += `${orig[j]} est plus petit que ${bdig[j]} : j'échange 1 ${RANG_ONE(ev.k - S)} contre 10 ${rang(ev.k - 1 - S)}${ev.k - j > 1 ? ', puis encore 1 contre 10, jusqu\'à cette colonne' : ''}. `;
      say += `${work[j]} − ${bdig[j]} = ${work[j] - bdig[j]}.`;
      const keepEmpty = cas[p].v === '' ? [cas[p]] : []; // case d'échange qui doit rester vide
      L.step([...keepEmpty, ...casCells.reverse(), rc], say);
    }
  } else {
    let carry = 0;
    for (let j = 0; j < N; j++) {
      const p = j - S, t = dig(A, p), bb = dig(B, p) + carry;
      const need = t < bb;
      const tc = L.inp(0, col(p), need ? '1' : '', { slot: 'topL', role: 'ecT', opt: !carriesRequired && !need, hint: { t: 'ecT', p, top: t, bot: bb } });
      const rc = L.inp(2, col(p), resDigit(p), { role: 'res', hint: { t: 'sub', p, top: t + (need ? 10 : 0), bot: bb } });
      let bc = null;
      if (j < N - 1) bc = L.inp(1, col(p + 1), need ? '1' : '', { slot: 'botL', role: 'ecB', opt: !carriesRequired && !need, hint: { t: 'ecB', p: p + 1 } });
      const bas = carry ? `(${bb - 1} + 1)` : String(bb); // le « +1 » ajouté en bas se compte avec le chiffre du bas
      L.step([tc, rc, bc], `Colonne des ${rang(p)} : ${carry ? `en bas, ${bb - 1} + 1 = ${bb}. ` : ''}${need ? `${t} est plus petit que ${bb} : j'ajoute 10 en haut (${t + 10}) et 1 en bas dans la colonne des ${rang(p + 1)}. ${t + 10} − ${bas} = ${t + 10 - bb}.` : `${t} − ${bas} = ${t - bb}.`}`);
      carry = need ? 1 : 0;
    }
  }
  L.answer = `${fmt(a)} − ${fmt(b)} = ${fmt({ m: R, s: S })}`;
  L.result = norm({ m: R, s: S });
  void rd;
  return finish(L);
}
const ONE = ['unité', 'dizaine', 'centaine', 'unité de mille', 'dizaine de mille', 'centaine de mille', 'unité de millions', 'dizaine de millions', 'centaine de millions'];
const ONED = ['dixième', 'centième', 'millième'];
const RANG_ONE = (p) => (p >= 0 ? ONE[p] : ONED[-p - 1]);

// ───────────────────────── Multiplication ─────────────────────────
// shift : 'zeros' (zéros de décalage écrits, comme le mémo) ou 'barre' (cases barrées)
export function layoutMul(a, b, { shift = 'zeros', carriesRequired = true } = {}) {
  const L = builder('mul');
  if (b.m.toString().length > a.m.toString().length || (b.m.toString().length === a.m.toString().length && digitsOf(b).length > digitsOf(a).length)) [a, b] = [b, a];
  const Ad = a.m.toString(), Bd = b.m.toString();
  const S = a.s + b.s, P = a.m * b.m;
  const pd = digitsOf({ m: P, s: S });
  const nB = Bd.length;
  const rowsP = []; for (let k = 0; k < nB; k++) { const bk = Number(Bd[nB - 1 - k]); if (bk || nB === 1) rowsP.push({ k, bk }); }
  const partLen = rowsP.map(({ k, bk }) => (a.m * BigInt(bk)).toString().length + k);
  const Wd = Math.max(digitsOf(a).length, digitsOf(b).length, pd.length, ...partLen);
  const col = (p) => Wd - p; // p = puissance de 10 dans la mantisse ; colonnes 1..Wd ; 0 = signe
  const aDig = (p) => Number(Ad[Ad.length - 1 - p]);
  const Ash = digitsOf(a), Bsh = digitsOf(b); // écriture avec le 0 des unités (0,75)
  for (let p = 0; p < Ash.length; p++) L.giv(0, col(p), Ash[Ash.length - 1 - p], { role: 'term' });
  for (let p = 0; p < Bsh.length; p++) L.giv(1, col(p), Bsh[Bsh.length - 1 - p], { role: 'term' });
  if (a.s) L.giv(0, col(a.s), ',', { slot: 'comma', role: 'comma' });
  if (b.s) L.giv(1, col(b.s), ',', { slot: 'comma', role: 'comma' });
  L.giv(1, 0, '×', { role: 'sign' });
  L.lines.push({ t: 'h', y: 2, x0: 0, x1: Wd + 1, k: 'bar' });
  const single = nB === 1;
  const stripX = (i) => Wd + 1 + (Ad.length - i); // retenue qui va sur le chiffre de rang i du multiplicande (i ≥ 1)
  const partRows = [];
  rowsP.forEach(({ k, bk }, idx) => {
    const r = 2 + idx;
    partRows.push(r);
    if (idx > 0) L.giv(r, 0, '+', { role: 'sign' });
    const val = a.m * BigInt(bk), vd = val.toString();
    const zeros = [];
    for (let z = 0; z < k; z++) zeros.push(shift === 'zeros' ? L.inp(r, col(z), '0', { role: 'shift', hint: { t: 'shift', k } }) : L.giv(r, col(z), '', { role: 'barre', barre: true }));
    if (zeros.length) L.step(zeros, `Je multiplie par le chiffre des ${rang(k)} (${bk}) : ${shift === 'zeros' ? `j'écris d'abord ${k === 1 ? 'un zéro' : `${k} zéros`} (décalage).` : `je barre ${k === 1 ? 'la case' : `les ${k} cases`} des ${k === 1 ? 'unités' : 'rangs inférieurs'} (décalage).`}`);
    let carry = 0;
    for (let i = 0; i < Ad.length; i++) {
      const prod = aDig(i) * bk + carry, out = Math.floor(prod / 10), last = i === Ad.length - 1;
      const cells = [];
      if (!last) {
        cells.push(L.inp(r, col(i + k), String(prod % 10), { role: 'part', hint: { t: 'part', a: aDig(i), b: bk, carry, prod } }));
        cells.push(L.inp(r, stripX(i + 1), out ? String(out) : '', { slot: 'mid', role: 'strip', opt: !carriesRequired && !out, hint: { t: 'strip', prod } }));
        L.step(cells, `${bk} × ${aDig(i)}${carry ? ` + ${carry} (retenue)` : ''} = ${prod} : j'écris ${prod % 10}${out ? ` et je retiens ${out}` : ''}.`);
      } else {
        const ps = String(prod);
        for (let q = 0; q < ps.length; q++) cells.push(L.inp(r, col(i + k + ps.length - 1 - q), ps[q], { role: 'part', hint: { t: 'part', a: aDig(i), b: bk, carry, prod } }));
        L.step(cells, `${bk} × ${aDig(i)}${carry ? ` + ${carry} (retenue)` : ''} = ${prod} : j'écris ${prod}.`);
      }
      carry = out;
    }
    void vd;
  });
  let resRow;
  if (single) resRow = 2;
  else {
    resRow = 2 + rowsP.length;
    L.lines.push({ t: 'h', y: resRow, x0: 0, x1: Wd + 1, k: 'bar' });
    // Somme des produits partiels : retenues au-dessus du premier produit partiel ; celles de la multiplication sont à droite
    const parts = rowsP.map(({ k, bk }) => a.m * BigInt(bk) * P10(k));
    const maxLen = Math.max(...partLen);
    let carry = 0n;
    const pcol = (p) => parts.map((v) => (v / P10(p)) % 10n);
    for (let p = 0; p < pd.length; p++) {
      const ds = pcol(p), tot = ds.reduce((x, y) => x + y, 0n) + carry, out = tot / 10n;
      const cells = [L.inp(resRow, col(p), String(tot % 10n), { role: 'sum', hint: { t: 'add', p: p - S, ds: ds.map(String), carry: String(carry), tot: String(tot), mul: true } })];
      if (p + 1 < maxLen) cells.push(L.inp(2, col(p + 1), out ? String(out) : '', { slot: 'top', role: 'scarry', opt: !carriesRequired && !out, hint: { t: 'carry', tot: String(tot) } }));
      if (p < pd.length) L.step(cells, `J'additionne les produits partiels, colonne ${p + 1} en partant de la droite : ${[...ds.filter((_, i) => p < partLen[i]).map(String), ...(carry ? [String(carry)] : [])].join(' + ')} = ${tot}.`);
      carry = out;
    }
  }
  if (single) { // le produit partiel est le résultat : on complète d'éventuels zéros de tête (0,06)
    const have = String(P).length;
    for (let p = have; p < pd.length; p++) L.step([L.inp(resRow, col(p), '0', { role: 'res0', hint: { t: 'lead0' } })], 'Il faut au moins un chiffre avant la virgule : j\'écris 0.');
  }
  if (S) {
    const cm = L.inp(resRow, col(S), ',', { slot: 'comma', role: 'comma', hint: { t: 'comma-mul', S, sa: a.s, sb: b.s } });
    L.step([cm], `Je place la virgule : ${a.s ? `${a.s} chiffre${a.s > 1 ? 's' : ''} après la virgule dans ${fmt(a)}` : ''}${a.s && b.s ? ' et ' : ''}${b.s ? `${b.s} dans ${fmt(b)}` : ''}, donc ${S} chiffre${S > 1 ? 's' : ''} après la virgule dans le résultat.`);
  }
  if (!single && pd.length > String(P).length) { // 0,24 × 0,3 = 0,072 : zéros de tête au résultat
    for (let p = String(P).length; p < pd.length; p++) { const c0 = L.cells.find((c) => c.r === resRow && c.c === col(p) && c.slot === 'main'); if (c0) c0.v = '0'; }
  }
  L.partRows = partRows; L.resRow = resRow; L.stripFrom = Wd + 2;
  L.answer = `${fmt(a)} × ${fmt(b)} = ${fmt({ m: P, s: S })}`;
  L.result = norm({ m: P, s: S });
  L.posed = pd;
  return finish(L);
}

// ───────────────────────── Division à la potence (diviseur à 1 chiffre) ─────────────────────────
// mode : 'reste' (quotient entier et reste) ou 'decimal' (dividende décimal, quotient exact)
export function layoutDiv(D, d, { mode = 'reste' } = {}) {
  const L = builder('div');
  const dv = BigInt(d);
  const dd = digitsOf(D).split(''), s = D.s, ip = dd.length - s;
  const colD = (i) => i + 1;
  for (let i = 0; i < dd.length; i++) L.giv(0, colD(i), dd[i], { role: 'term' });
  if (s) L.giv(0, colD(ip - 1), ',', { slot: 'comma', role: 'comma' });
  let n = dd.length, extra = 0;
  // Division décimale : si le reste n'est pas nul quand tous les chiffres sont abaissés, on ajoute des zéros (148,4 → 148,40).
  const extend = () => {
    if (!s && !extra) L.order.push(L.inp(0, colD(ip - 1), ',', { slot: 'comma', opt: true, role: 'zcomma', hint: { t: 'zero' } }).id);
    dd.push('0'); L.order.push(L.inp(0, colD(n), '0', { opt: true, role: 'zero', hint: { t: 'zero' } }).id); n++; extra++;
  };
  const xq0 = () => n + 1; // colonne du diviseur (recalculée si on ajoute des zéros) ; un chiffre par carreau
  let r = 0n, started = false, row = 1;
  const q = []; // { v, cell }
  let qComma = null;
  const inter = []; // restes intermédiaires
  let first = null;
  const pending = []; // les cases du quotient sont placées à la fin (la colonne du diviseur dépend des zéros ajoutés)
  for (let i = 0; i < n; i++) {
    if (i === ip && !qComma && (s || extra)) {
      let q0 = null;
      if (!q.length) { q0 = L.inp(1, 0, '0', { role: 'q0', hint: { t: 'q0' } }); q.push({ v: '0', cell: q0 }); }
      qComma = L.inp(1, 0, ',', { slot: 'comma', role: 'qcomma', hint: { t: 'qcomma' } });
      qComma.after = q.length - 1;
      L.step([q0, qComma], q0 ? 'La partie entière est plus petite que le diviseur : j\'écris 0 au quotient. J\'abaisse le chiffre des dixièmes : je place la virgule au quotient.' : 'J\'abaisse le chiffre des dixièmes : je place tout de suite la virgule au quotient.');
    }
    const cur = r * 10n + BigInt(dd[i]);
    if (!started && cur < dv && i < n - 1) { r = cur; continue; }
    if (!started) first = { i, cur };
    started = true;
    const qd = cur / dv, prod = qd * dv, nr = cur - prod;
    const qc = L.inp(1, 0, String(qd), { role: 'q', hint: { t: 'q', cur: String(cur), d } });
    q.push({ v: String(qd), cell: qc });
    const ps = String(prod);
    const pr = row;
    const pcells = [];
    for (let j = 0; j < ps.length; j++) pcells.push(L.inp(pr, colD(i) - (ps.length - 1 - j), ps[j], { role: 'prod', hint: { t: 'prod', qd: String(qd), d } }));
    L.giv(pr, colD(i) - ps.length, '−', { role: 'sign' });
    L.lines.push({ t: 'h', y: pr + 1, x0: colD(i) - ps.length, x1: colD(i) + 1, k: 'sub' });
    const rr = row + 1;
    const rs = String(nr); // reste (plusieurs chiffres si le diviseur en a deux : 50 ÷ 12)
    const rcs = [...rs].map((ch, j) => L.inp(rr, colD(i) - (rs.length - 1 - j), ch, { role: 'rem', hint: { t: 'rem', cur: String(cur), prod: String(prod), d } }));
    const rc = rcs[rcs.length - 1];
    if (mode === 'decimal' && i === n - 1 && nr !== 0n && extra < 3) extend();
    const cells = [qc, ...pcells, ...rcs];
    let low = null;
    if (i < n - 1) low = L.inp(rr, colD(i + 1), dd[i + 1], { role: 'low', hint: { t: 'low' }, arrow: true });
    if (low) cells.push(low);
    L.step(cells, `${first.i === i ? 'Je regarde' : 'J\'ai'} ${cur} : en ${cur}, combien de fois ${d} ? ${qd} fois (${qd} × ${d} = ${prod}). J'écris ${qd} au quotient. ${cur} − ${prod} = ${nr}.${low ? ` J'abaisse le ${dd[i + 1]}${i + 1 >= dd.length - extra ? ' (zéro ajouté)' : ''}.` : ''}`);
    if (i < n - 1) inter.push(nr);
    r = nr; row += 2;
  }
  const xq = xq0();
  [...String(d)].forEach((ch, j) => L.giv(0, xq + j, ch, { role: 'divisor' }));
  q.forEach((x, k) => { x.cell.c = xq + k; });
  if (qComma) qComma.c = xq + qComma.after;
  L.W = Math.max(L.W, xq + Math.max(q.length, String(d).length) + 1);
  void pending;
  const H = row;
  L.lines.push({ t: 'v', x: xq, y0: 0, y1: Math.max(H, 3), k: 'potence' });
  L.lines.push({ t: 'h', y: 1, x0: xq, x1: xq + Math.max(q.length, String(d).length) + 0.6, k: 'potence' });
  const Q = BigInt(q.map((x) => x.v).join('')) ;
  const qs = qComma ? s + extra : 0;
  L.quot = norm({ m: Q, s: qs }); L.rest = r;
  L.meta = { firstLt: BigInt(dd[0]) < dv, inter, qdigits: q.map((x) => x.v), extra };
  L.answer = mode === 'decimal' || s
    ? `${fmt(D)} ÷ ${d} = ${fmt(L.quot)}${r ? ` (reste ${r} ${RANG_DEC[s + extra - 1] || ''})` : ''}`
    : `${fmt(D)} = (${fmt(L.quot)} × ${d}) + ${r}`;
  L.result = L.quot;
  return finish(L);
}

export function layoutOf(calc, opts = {}) {
  if (calc.op === 'add') return layoutAdd(calc.terms, opts);
  if (calc.op === 'sub') return layoutSub(calc.terms[0], calc.terms[1], opts);
  if (calc.op === 'mul') return layoutMul(calc.terms[0], calc.terms[1], opts);
  return layoutDiv(calc.terms[0], Number(calc.terms[1].m), opts);
}
