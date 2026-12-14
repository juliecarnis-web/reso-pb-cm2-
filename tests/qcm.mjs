// Tests de la banque de QCM : 40 questions par chapitre, une seule bonne réponse, 4 propositions distinctes (écritures
// équivalentes comprises), explication, vocabulaire ≥ 1/3 et tous les mots-clés de la leçon, pas de doublon, typographie,
// et bonne réponse des questions de codage RECALCULÉE à partir du problème généré.
import { QCM, MOTS_CLES } from '../public/js/content/qcm.js';
import { generate } from '../public/js/gen/index.js';
import { typo, plain } from '../public/js/pb/texte.js';

let ok = 0; const fails = [];
const t = (nom, c) => { if (c) ok++; else fails.push(nom); };
const norm = (s) => String(s).toLowerCase().replace(/[\s  ]+/g, ' ').replace(/[«»"’'.]/g, '').trim();
const ratio = (s) => { const m = norm(s).match(/^(\d+) chances? sur (\d+)$/); return m ? Number(m[1]) / Number(m[2]) : null; };
const val = (e) => { try { return Function(`return ${e.replace(/ = x$/, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/\s/g, '').replace(/,/g, '.')}`)(); } catch { return null; } };
const OPN = { add: 'une addition', sub: 'une soustraction', mul: 'une multiplication', div: 'une division', divd: 'une division' };
const TYPE = { pt: 'partie-tout', cmp: 'comparaison', tr: 'transformation', pa: 'partage ou groupement', pro: 'proportionnalité' };

const vusQ = new Set();
for (const ch of [0, 1, 2, 3, 4, 5, 6]) {
  const L = QCM[ch];
  t(`ch${ch} : 40 questions`, L.length === 40);
  const voc = L.filter((x) => x.kind === 'vocab');
  t(`ch${ch} : au moins 1/3 de vocabulaire (${voc.length})`, voc.length * 3 >= L.length);
  const texteVoc = voc.map((x) => [x.q, ...x.choix, x.why].join(' ').toLowerCase()).join(' ');
  for (const k of MOTS_CLES[ch]) t(`ch${ch} : mot-clé « ${k} » dans le vocabulaire`, k === 'x' ? /\bx\b/.test(texteVoc) : texteVoc.includes(k.toLowerCase()));
  t(`ch${ch} : questions de codage`, L.filter((x) => x.kind === 'codage').length >= 18);
  t(`ch${ch} : ordre vocabulaire → méthode → codage`, L.map((x) => ({ vocab: 0, methode: 1, codage: 2 }[x.kind])).every((v, k, a) => !k || a[k - 1] <= v));
  t(`ch${ch} : numéros uniques`, new Set(L.map((x) => x.n)).size === L.length);
  for (const x of L) {
    const nm = `${x.n} ${x.q.slice(0, 50)}`;
    t(`${nm} : 4 propositions`, x.choix.length === 4);
    t(`${nm} : propositions distinctes`, new Set(x.choix.map(norm)).size === 4);
    const r = x.choix.map(ratio);
    if (r[0] !== null) t(`${nm} : aucune écriture équivalente à la bonne réponse`, r.slice(1).every((v) => v === null || Math.abs(v - r[0]) > 1e-9));
    if (/ = x$/.test(x.choix[0]) && /\d/.test(x.choix[0])) t(`${nm} : aucune écriture de même valeur`, x.choix.slice(1).every((c) => val(c) === null || Math.abs(val(c) - val(x.choix[0])) > 1e-9));
    t(`${nm} : explication`, x.why && x.why.length > 12 && /[.!»)]$/.test(x.why.trim()));
    const all = [x.q, ...x.choix, x.why, x.enonce || ''].join(' ');
    t(`${nm} : apostrophes typographiques`, !/'/.test(all));
    t(`${nm} : élision (de + voyelle)`, !/\bde [aeiouéèêâ]/i.test(all.replace(/\bde un\b/g, '')));
    const rendu = typo(x.q) + typo(x.why) + x.choix.map(typo).join('');
    t(`${nm} : espaces insécables avant ? ! : ;`, !/[^  ] [?!:;]/.test(rendu) && !/\w[?!;]/.test(rendu.replace(/https?:\S+/g, '')));
    if (x.enonce) t(`${nm} : énoncé affichable`, plain(x.enonce).length > 10);
    const cle = norm(x.q + (x.enonce || ''));
    t(`${nm} : pas de doublon`, !vusQ.has(cle)); vusQ.add(cle);
    // ── recalcul de la bonne réponse des questions de codage ──
    if (x.kind === 'codage') {
      const P = generate(x.src ?? ch, x.niveau, x.seed);
      if (x.fab === 'type') t(`${nm} : type recalculé`, x.choix[0] === TYPE[P.schema.t]);
      if (x.fab === 'operation' || x.fab === 'premier') t(`${nm} : opération recalculée`, x.choix[0] === OPN[P.calculs[0][0]]);
      if (x.fab === 'etapes') t(`${nm} : nombre de calculs recalculé`, x.choix[0] === (P.calculs.length === 1 ? 'un seul calcul' : `${P.calculs.length} calculs`));
      if (x.fab === 'inutile') t(`${nm} : donnée inutile recalculée`, x.choix[0].includes(P.inutiles[0].replace(/\.$/, '')) && x.choix.slice(1).every((c) => !P.inutiles.some((i) => c.includes(i.replace(/\.$/, '')))));
      if (x.fab === 'cherche') t(`${nm} : inconnue recalculée`, (() => { const S = P.schema; const u = S.t === 'pt' ? (S.tout.unknown ? 'le tout' : 'une partie') : S.t === 'tr' ? ['l’état initial', 'l’état final'][S.etats.findIndex((e) => e.unknown) === 0 ? 0 : 1] : S.t === 'pa' ? (S.nUnknown ? 'le nombre de parts (de groupes)' : S.part.unknown ? 'la valeur d’une part' : S.total.unknown ? 'le total' : 'le reste') : S.ecart.unknown ? 'l’écart' : ((S.a.unknown ? S.a : S.b).val > (S.a.unknown ? S.b : S.a).val ? 'la plus grande quantité' : 'la plus petite quantité'); return S.t === 'tr' && S.etats.every((e) => !e.unknown) ? x.choix[0] === 'la transformation' : x.choix[0] === u; })());
      if (x.fab === 'coefficient') t(`${nm} : coefficient recalculé`, (() => { const c = P.schema.cols, k = Number(x.choix[0].slice(2)); const row = c[1][0].unknown ? 1 : 0, a = Number(String(c[0][row].txt).replace(/\s/g, '')), b = Number(String(c[1][row].txt).replace(/\s/g, '')); return x.choix[0][0] === '×' ? a * k === b : a / k === b; })());
      if (x.fab === 'infos') t(`${nm} : information utile recalculée`, P.infosChoix.find((i) => i.txt === x.choix[0])?.utile && x.choix.slice(1).every((c) => !P.infosChoix.find((i) => i.txt === c)?.utile));
      if (x.fab === 'expression') t(`${nm} : expression recalculée`, x.choix[0] === P.expression);
      if (x.fab === 'remplacer') t(`${nm} : remplacement recalculé`, Math.abs(val(x.choix[0]) - Number(P.rep.replace(',', '.'))) < 1e-9);
      if (x.fab === 'lettre') t(`${nm} : sens de x recalculé`, P.enonce.includes(`On cherche x, ${x.choix[0]}.`));
      if (x.fab === 'plus' || x.fab === 'moins') { const tri = [...P.comptes].sort((a, b) => b.n - a.n), w = x.fab === 'plus' ? tri[0] : tri[tri.length - 1]; t(`${nm} : couleur recalculée`, x.choix[0].endsWith(w.c === 'rouge' ? 'rouge' : w.c === 'bleu' ? 'bleu' : w.c === 'vert' ? 'vert' : 'jaune') && tri[0].n !== tri[1].n && tri.at(-1).n !== tri.at(-2).n); }
      if (x.fab === 'chances') { const tot = P.comptes.reduce((a, y) => a + y.n, 0); t(`${nm} : chances recalculées`, ratio(x.choix[0]) === P.comptes[0].n / tot && norm(x.choix[0]).endsWith(`sur ${tot}`)); }
      if (x.fab === 'pic') t(`${nm} : possible / impossible / certain recalculé`, x.choix[0] === P.choix.options[P.choix.bonne]);
    }
  }
}
if (fails.length) { console.log(fails.slice(0, 30).map((f) => `✗ ${f}`).join('\n')); }
console.log(`${fails.length ? '✗' : '✓'} QCM : ${ok} vérifications réussies, ${fails.length} échec(s) (7 × 40 questions)`);
process.exit(fails.length ? 1 : 0);
