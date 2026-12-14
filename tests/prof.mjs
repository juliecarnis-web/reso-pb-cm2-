// Tests de l'espace enseignant : exercices du manuel (prive/exercices.mjs), fidélité au manuel (prive/manuel.txt),
// corrections recalculées, lecture des sélections, sécurité (prive/ ignoré par git, public/prof/ jamais en clair).
// Le mot de passe n'est écrit nulle part : MDP=… node tests/prof.mjs vérifie en plus que le coffre s'ouvre.
import { readFileSync, existsSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';
import { EXERCICES, CHAPITRES } from '../prive/exercices.mjs';
import { parseSelection } from '../public/js/prof.js';
import { calcLine, correctionEtapes, phraseRep } from '../public/js/pb/probleme.js';
import { N } from '../public/js/pb/texte.js';
import { eq, fmt } from '../public/js/pose/num.js';

let ok = 0; const fails = [];
const t = (nom, c) => { if (c) ok++; else fails.push(nom); };

// ── Exercices présents : chapitres 0 à 2 (00 à 29) ──
const nums = EXERCICES.map((e) => e.n);
t('30 exercices (00 à 29)', EXERCICES.length === 30 && nums.join() === Array.from({ length: 30 }, (_, k) => String(k).padStart(2, '0')).join());
t('chapitres 0 à 2 décrits', [0, 1, 2].every((c) => CHAPITRES[c]?.titre && CHAPITRES[c]?.consigne));

// ── Fidélité au manuel : chaque énoncé (sans le codage) se retrouve dans le texte du manuel, aux écarts voulus près ──
const ECARTS = [ // écarts voulus (cas litigieux du README) : [texte du manuel, texte de l'appli]
  ['137 kg de plus.', '137 kg de plus que l’équipe turque.'], ['1m82', '1 m 82'], ['1m47', '1 m 47'], ['a -t-elle', 'a-t-elle'], ['A quelle', 'À quelle'],
  ['Quelques temps', 'Quelque temps'], ['Il avait 134,45', 'Le fleuriste avait 134,45'], ['II en', 'Il en'], ['d\'argent', 'd’argent'],
  ['3ème', '3e'], ['boites', 'boîtes'], ['de diamètre', 'de périmètre'], ['y-a-t-il', 'y a-t-il'],
];
const net = (s) => s.replace(/[’']/g, '’').replace(/[\s\u00a0\u202f]+/g, '').toLowerCase();
let manuel = readFileSync(new URL('../prive/manuel.txt', import.meta.url), 'utf8')
  .split('\n').map((l) => l.replace(/^\s*\d{2}(\s{2,}|$)/, ' ')).join('\n'); // numéros d'exercice dans la marge
let M = net(manuel);
for (const [a, b] of ECARTS) M = M.split(net(a)).join(net(b));
const sansCode = (s) => s.replace(/\[\[|\]\]|__|\*\*/g, '');
for (const e of EXERCICES) {
  const nm = `exercice ${e.n}`;
  t(`${nm} : énoncé fidèle au manuel`, M.includes(net(sansCode(e.enonce))));
  t(`${nm} : question soulignée`, /__.+__/.test(e.enonce) && /\[\[.+\]\]/.test(e.enonce));
  t(`${nm} : typographie`, !/'/.test(e.enonce + (e.phrase || '')) && !/[^\u00a0 ][?!;:](\s|$)/.test(sansCode(e.enonce).replace(/\d:\d/g, '')));
  // ── Correction complète, recalculée ──
  const E = correctionEtapes({ ...e, ch: Number(e.n[0]) }, { anim: false });
  t(`${nm} : correction en 4 étapes`, E.length === 4 && E.every((x) => x.html.replace(/<[^>]+>/g, '').trim().length > 5 || /svg|phrase-rep|calcs/.test(x.html)));
  t(`${nm} : schéma`, !!e.schema && E.some((x) => /<svg class="schema/.test(x.html)));
  if (e.calculs.length) {
    const nombres = new Set([...sansCode(e.enonce).matchAll(/\d[\d\s\u00a0]*(,\d+)?/g)].map((m) => fmt(N(m[0].trim()))));
    (e.conv || []).forEach((c) => nombres.add(fmt(N(c))));
    let k = 0;
    for (const c of e.calculs) {
      const L = calcLine(c);
      for (const x of [c[1], c[2]]) t(`${nm} : calcul ${k + 1}, ${x} vient de l’énoncé ou d’un calcul`, nombres.has(fmt(N(x))));
      nombres.add(fmt(L.val)); k++;
    }
    t(`${nm} : réponse = dernier calcul (${e.rep})`, eq(calcLine(e.calculs.at(-1)).val, N(e.rep)));
    t(`${nm} : calcul posé dans la correction`, E[2].html.includes('class="calcs"'));
  } else t(`${nm} : correction rédigée (sans calcul posé)`, !!e.corr);
  if (e.phrase) t(`${nm} : phrase réponse`, phraseRep(e).length > 10 && !phraseRep(e).includes('{}'));
  const data = [...e.enonce.matchAll(/\[\[(.+?)\]\]/g)].map((m) => m[1].replace(/\D/g, ''));
  for (const i of e.inutiles || []) { const v = i.replace(/\D/g, ''); if (data.filter((d) => d === v).length === 1) t(`${nm} : donnée inutile « ${i} » non utilisée`, !e.calculs.flat().includes(v)); }
}

// ── Sélection ──
const S = (s) => parseSelection(s, EXERCICES);
t('« 00, 13, 25 »', S('00, 13, 25').list.join() === '00,13,25');
t('« 20-25 »', S('20-25').list.join() === '20,21,22,23,24,25');
t('« ch1 »', S('ch1').list.length === 10 && S('ch1').list[0] === '10');
t('« 5 » = 05', S('5').list.join() === '05');
t('numéro pas encore disponible signalé', S('45').later.join() === '45' && S('ch4').later.length === 1);
t('numéro inconnu signalé', S('99, abc').unknown.join() === '99,abc');
t('ordre de la sélection conservé', S('25 03 14').list.join() === '25,03,14');

// ── Sécurité ──
const gi = readFileSync(new URL('../.gitignore', import.meta.url), 'utf8').split('\n').map((l) => l.trim());
for (const x of ['prive/', 'dist/', '__pycache__/']) t(`.gitignore contient ${x}`, gi.includes(x));
const prof = new URL('../public/prof/', import.meta.url);
if (existsSync(new URL('cle.json', prof))) {
  const m = JSON.parse(readFileSync(new URL('cle.json', prof), 'utf8'));
  t('coffre : PBKDF2 310 000 itérations', m.iter === 310000);
  const bin = readFileSync(new URL('exos.bin', prof));
  const txt = bin.toString('latin1');
  t('coffre : exos.bin illisible (aucun énoncé en clair)', !EXERCICES.some((e) => txt.includes(sansCode(e.enonce).slice(0, 30))) && !txt.includes('"EXERCICES"'));
  t('coffre : manuel.bin n’est pas un PDF en clair', !readFileSync(new URL('manuel.bin', prof)).subarray(0, 8).toString().startsWith('%PDF'));
  if (process.env.MDP) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(process.env.MDP.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: Buffer.from(m.salt, 'base64'), iterations: m.iter }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const D = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bin.subarray(0, 12) }, key, bin.subarray(12))));
    t('coffre : s’ouvre avec le mot de passe et contient tous les exercices', D.EXERCICES.length === EXERCICES.length);
  }
}
if (fails.length) console.log(fails.slice(0, 30).map((f) => `✗ ${f}`).join('\n'));
console.log(`${fails.length ? '✗' : '✓'} espace enseignant : ${ok} vérifications réussies, ${fails.length} échec(s) (${EXERCICES.length} exercices)`);
process.exit(fails.length ? 1 : 0);
