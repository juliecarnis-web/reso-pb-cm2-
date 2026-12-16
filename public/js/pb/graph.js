// Documents dessinés en SVG (gestion de données et probabilités), lisibles au TNI :
//  - bar   : diagramme en barres (graduations régulières ; une barre inconnue = pointillés et « ? ») ;
//  - line  : graphique en ligne (l'axe peut ne pas commencer à 0 : c'est écrit sous le graphique) ;
//  - pie   : diagramme circulaire (valeurs écrites dans les secteurs et tableau-légende) ;
//  - table : tableau simple ou à double entrée (« ? » = case à trouver ; dernière ligne/colonne TOTAL possibles) ;
//  - urne  : sac de billes de couleur (une lettre dans chaque bille : R, B, V, J… pour compter sans se tromper) ;
//  - roue  : roue de loterie à secteurs égaux.
// Chaque barre et chaque point portent data-v (valeur) et leur position : les tests relisent la valeur sur le dessin.

const INK = '#141414';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NB = (s) => esc(s).replace(/ /g, ' ');
const fr = (n) => String(n).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
export const PALETTE = ['#2f6fd6', '#e8762b', '#3a9e4a', '#8e5bc6', '#d93b3b', '#1e9aa0', '#b8860b', '#6b6b6b'];
export const COULEURS = {
  rouge: { c: '#d93b3b', l: 'R', nom: 'rouge', pl: 'rouges', m: 'rouge', mpl: 'rouges' }, bleu: { c: '#2f6fd6', l: 'B', nom: 'bleue', pl: 'bleues', m: 'bleu', mpl: 'bleus' },
  vert: { c: '#3a9e4a', l: 'V', nom: 'verte', pl: 'vertes', m: 'vert', mpl: 'verts' }, jaune: { c: '#f2c230', l: 'J', nom: 'jaune', pl: 'jaunes', m: 'jaune', mpl: 'jaunes' },
  violet: { c: '#8e5bc6', l: 'Vi', nom: 'violette', pl: 'violettes' }, orange: { c: '#f08a24', l: 'O', nom: 'orange', pl: 'orange' },
};
const T = (x, y, t, { size = 20, anchor = 'middle', weight = 400, color = INK, extra = '' } = {}) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" font-weight="${weight}" fill="${color}"${extra}>${NB(t)}</text>`;
const svg = (w, h, body, title) => `<svg class="doc-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}" xmlns="http://www.w3.org/2000/svg" font-family="Andika, sans-serif">${body}</svg>`;
const titre = (w, t, sous) => T(w / 2, 30, t, { size: 24, weight: 700 }) + (sous ? T(w / 2, 56, sous, { size: 17, color: '#474747' }) : '');

/** Échelle verticale commune aux barres et aux lignes : renvoie y(v) et les graduations. */
export function scaleY({ min = 0, max, pas, y0, y1 }) { return { y: (v) => y1 - ((v - min) / (max - min)) * (y1 - y0), ticks: Array.from({ length: Math.round((max - min) / pas) + 1 }, (_, k) => min + k * pas) }; }

function bar(D) {
  const W = 820, H = 470, X0 = 90, X1 = W - 30, Y0 = D.sous ? 96 : 76, Y1 = H - 70;
  const S = scaleY({ min: 0, max: D.max, pas: D.pas, y0: Y0, y1: Y1 });
  let b = titre(W, D.titre, D.sous) + T(X0 - 8, Y0 - 14, D.axe, { size: 17, anchor: 'start', weight: 700 });
  for (const t of S.ticks) b += `<line x1="${X0}" x2="${X1}" y1="${S.y(t)}" y2="${S.y(t)}" stroke="#cfcfcf" stroke-width="1.2" stroke-dasharray="${t ? '4 4' : '0'}"/>` + T(X0 - 10, S.y(t) + 6, fr(t), { size: 17, anchor: 'end' });
  b += `<line x1="${X0}" x2="${X0}" y1="${Y0 - 6}" y2="${Y1}" stroke="${INK}" stroke-width="2"/><line x1="${X0}" x2="${X1}" y1="${Y1}" y2="${Y1}" stroke="${INK}" stroke-width="2"/>`;
  const n = D.cats.length, slot = (X1 - X0) / n, bw = Math.min(90, slot * 0.6);
  D.cats.forEach((c, k) => {
    const x = X0 + slot * k + (slot - bw) / 2, y = S.y(c.v);
    b += c.inconnu
      ? `<rect x="${x}" y="${Math.min(y, Y1 - 40)}" width="${bw}" height="${Y1 - Math.min(y, Y1 - 40)}" fill="#fff" stroke="#888" stroke-width="2" stroke-dasharray="7 5" data-v="?"/>${T(x + bw / 2, Math.min(y, Y1 - 40) + 30, '?', { size: 28, weight: 700, color: '#888' })}`
      : `<rect class="bar" x="${x}" y="${y}" width="${bw}" height="${Y1 - y}" fill="${PALETTE[k % PALETTE.length]}" data-v="${c.v}" data-y="${y.toFixed(2)}"/>${D.valeurs ? T(x + bw / 2, y - 8, fr(c.v), { size: 18, weight: 700 }) : ''}`;
    b += T(x + bw / 2, Y1 + 26, c.label, { size: Math.min(18, (slot / Math.max(6, c.label.length)) * 1.8) });
  });
  return svg(W, H, b, D.titre) .replace('<svg ', `<svg data-ymin="0" data-ymax="${D.max}" data-y0="${Y0}" data-y1="${Y1}" `);
}

function line(D) {
  const W = 820, H = 470, X0 = 90, X1 = W - 40, Y0 = D.sous ? 96 : 76, Y1 = H - 80;
  const S = scaleY({ min: D.min, max: D.max, pas: D.pas, y0: Y0, y1: Y1 });
  let b = titre(W, D.titre, D.sous) + T(X0 - 8, Y0 - 14, D.axe, { size: 17, anchor: 'start', weight: 700 });
  for (const t of S.ticks) b += `<line x1="${X0}" x2="${X1}" y1="${S.y(t)}" y2="${S.y(t)}" stroke="#cfcfcf" stroke-width="1.2" stroke-dasharray="4 4"/>` + T(X0 - 10, S.y(t) + 6, fr(t), { size: 17, anchor: 'end' });
  b += `<line x1="${X0}" x2="${X0}" y1="${Y0 - 6}" y2="${Y1}" stroke="${INK}" stroke-width="2"/><line x1="${X0}" x2="${X1}" y1="${Y1}" y2="${Y1}" stroke="${INK}" stroke-width="2"/>`;
  const n = D.points.length, dx = (X1 - X0 - 40) / (n - 1);
  const pts = D.points.map((p, k) => [X0 + 20 + k * dx, S.y(p.v)]);
  b += `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#2f6fd6" stroke-width="3.5"/>`;
  D.points.forEach((p, k) => { b += `<circle class="pt" cx="${pts[k][0]}" cy="${pts[k][1]}" r="7" fill="#2f6fd6" data-v="${p.v}" data-y="${pts[k][1].toFixed(2)}"/>` + T(pts[k][0], Y1 + 26, p.label, { size: 17 }); });
  if (D.min) b += T(W / 2, H - 22, `Le graphique ne commence pas à 0 (il commence à ${fr(D.min)}).`, { size: 16, color: '#474747' });
  return svg(W, H, b, D.titre).replace('<svg ', `<svg data-ymin="${D.min}" data-ymax="${D.max}" data-y0="${Y0}" data-y1="${Y1}" `);
}

function pie(D) {
  const W = 820, H = 440, cx = 230, cy = 240, r = 165;
  const tot = D.parts.reduce((a, p) => a + p.v, 0);
  let a0 = -Math.PI / 2, b = titre(W, D.titre, D.sous);
  D.parts.forEach((p, k) => {
    const a1 = a0 + (p.v / tot) * 2 * Math.PI, large = a1 - a0 > Math.PI ? 1 : 0;
    const P = (a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    const [x0, y0] = P(a0), [x1, y1] = P(a1), am = (a0 + a1) / 2;
    b += `<path class="sect" d="M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${large} 1 ${x1} ${y1} Z" fill="${PALETTE[k % PALETTE.length]}" stroke="#fff" stroke-width="3" data-v="${p.v}"/>`;
    if (D.valeurs !== false) b += T(cx + r * 0.62 * Math.cos(am), cy + r * 0.62 * Math.sin(am) + 7, fr(p.v), { size: 22, weight: 700, color: '#fff', extra: ' paint-order="stroke" stroke="#000" stroke-width="2"' });
    a0 = a1;
  });
  const lx = 440, ly = 110;
  b += `<rect x="${lx}" y="${ly}" width="340" height="${40 + D.parts.length * 42}" fill="#fff" stroke="#cfcfcf" rx="10"/>` + T(lx + 20, ly + 28, D.colA || 'Catégorie', { size: 16, anchor: 'start', weight: 700 }) + T(lx + 320, ly + 28, D.colB || 'Nombre', { size: 16, anchor: 'end', weight: 700 });
  D.parts.forEach((p, k) => { const y = ly + 64 + k * 42; b += `<rect x="${lx + 20}" y="${y - 18}" width="22" height="22" fill="${PALETTE[k % PALETTE.length]}"/>` + T(lx + 54, y, p.label, { size: 19, anchor: 'start' }) + T(lx + 320, y, D.valeurs === false ? '' : fr(p.v), { size: 19, anchor: 'end', weight: 700 }); });
  if (D.total) b += T(lx + 170, ly + 76 + D.parts.length * 42, `Total : ${fr(D.total)}`, { size: 18, weight: 700 });
  return svg(W, H, b, D.titre);
}

// Tableau : en HTML (le texte reste lisible quelle que soit la largeur, au TNI comme sur téléphone).
function table(D) {
  const cell = (t, i, j, last) => {
    const v = typeof t === 'number' ? fr(t) : esc(t);
    const head = j === 0, tot = D.totaux && (last || j === D.entetes.length - 1);
    return `<${head ? 'th scope="row"' : 'td'} class="${t === '?' ? 'q' : ''}${tot ? ' tot' : ''}">${v}</${head ? 'th' : 'td'}>`;
  };
  return `<table class="dtable"><caption>${esc(D.titre)}${D.sous ? `<small>${esc(D.sous)}</small>` : ''}</caption><thead><tr>${D.entetes.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${D.lignes.map((l, i) => `<tr>${l.map((t, j) => cell(t, i, j, i === D.lignes.length - 1)).join('')}</tr>`).join('')}</tbody></table>`;
}

function urne(D) {
  const balls = D.ordre; // couleurs dans l'ordre d'affichage (mélangées par le générateur)
  const n = balls.length, per = Math.min(5, Math.ceil(Math.sqrt(n * 1.6))), rows = Math.ceil(n / per), R = 26, W = 420, H = 130 + rows * 60;
  let b = `<path d="M60 ${H - 14} C14 ${H - 110} 40 96 120 74 L300 74 C380 96 406 ${H - 110} 360 ${H - 14} Z" fill="#e9d2a6" stroke="#9c7a43" stroke-width="3"/><path d="M118 76 Q210 44 302 76" fill="none" stroke="#9c7a43" stroke-width="4"/>`;
  balls.forEach((c, k) => {
    const r = Math.floor(k / per), j = k % per, inRow = Math.min(per, n - r * per);
    const x = W / 2 - ((inRow - 1) * 58) / 2 + j * 58, y = 124 + r * 60;
    const C = COULEURS[c];
    b += `<circle class="bille" cx="${x}" cy="${y}" r="${R}" fill="${C.c}" stroke="#333" stroke-width="1.5" data-c="${c}"/><circle cx="${x - 8}" cy="${y - 9}" r="6" fill="#fff" opacity=".45"/>${T(x, y + 7, C.l, { size: 18, weight: 700, color: c === 'jaune' ? INK : '#fff' })}`;
  });
  return svg(W, H, b, D.titre || 'Sac de billes');
}

function roue(D) {
  const n = D.secteurs.length, cx = 200, cy = 210, r = 170;
  let b = `<circle cx="${cx}" cy="${cy}" r="${r + 10}" fill="#c9a46a" stroke="#8a6a3a" stroke-width="3"/>`;
  D.secteurs.forEach((c, k) => {
    const a0 = -Math.PI / 2 + (k * 2 * Math.PI) / n, a1 = a0 + (2 * Math.PI) / n, am = (a0 + a1) / 2;
    const P = (a) => `${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`;
    b += `<path class="secteur" d="M${cx} ${cy} L${P(a0)} A${r} ${r} 0 0 1 ${P(a1)} Z" fill="${COULEURS[c].c}" stroke="#333" stroke-width="2" data-c="${c}"/>` + T(cx + r * 0.68 * Math.cos(am), cy + r * 0.68 * Math.sin(am) + 7, COULEURS[c].l, { size: 20, weight: 700, color: c === 'jaune' ? INK : '#fff' });
  });
  b += `<circle cx="${cx}" cy="${cy}" r="12" fill="#777"/><path d="M${cx - 16} 14 L${cx + 16} 14 L${cx} 48 Z" fill="#777"/>`;
  return svg(400, 400, b, D.titre || 'Roue de loterie');
}

// Document du manuel (espace enseignant) : image déchiffrée, w × h en pixels (affichée à 150 ppp au plus à l'impression).
const img = (d) => `<img class="docimg" src="${d.src || ''}" alt="${esc(d.alt || '')}" width="${d.w || ''}" height="${d.h || ''}" data-w="${d.w || ''}" data-h="${d.h || ''}">`;
const DOCS = { bar, line, pie, table, urne, roue, img };
/** HTML d'un document (ou de plusieurs, côte à côte). */
export function docHtml(docs) {
  const L = Array.isArray(docs) ? docs : [docs];
  return `<div class="docs n${L.length}">${L.map((d) => `<figure class="doc doc-${d.type}">${DOCS[d.type](d)}</figure>`).join('')}</div>`;
}
export const docSvg = (d) => DOCS[d.type](d);
