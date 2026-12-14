// Loupe : agrandit un schéma (ou une image) en grand, par-dessus la page, pour le regarder en détail avant de choisir.
// Une seule fenêtre pour toute l'appli ; ← → passent au schéma précédent / suivant d'une même série ; Échap ferme.
import { esc } from './texte.js';

let serie = [], k = 0;
function dlg() {
  let d = document.getElementById('loupe');
  if (d) return d;
  d = document.createElement('dialog');
  d.id = 'loupe'; d.className = 'loupe';
  d.setAttribute('aria-label', 'Schéma agrandi');
  document.body.append(d);
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  d.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' && serie.length > 1) { e.preventDefault(); e.stopPropagation(); montre(k + 1); }
    if (e.key === 'ArrowLeft' && serie.length > 1) { e.preventDefault(); e.stopPropagation(); montre(k - 1); }
  });
  return d;
}
function montre(i) {
  const d = dlg(); k = (i + serie.length) % serie.length;
  const it = serie[k];
  d.innerHTML = `<div class="loupe-in"><h2>${esc(it.titre)}</h2><div class="loupe-fig">${it.html}</div>${it.texte ? `<p class="loupe-txt">${esc(it.texte)}</p>` : ''}
    <div class="loupe-nav">${serie.length > 1 ? `<button type="button" class="btn ghost" data-l="-1" aria-label="Schéma précédent">◀</button><span>${k + 1} / ${serie.length}</span><button type="button" class="btn ghost" data-l="1" aria-label="Schéma suivant">▶</button>` : ''}
    <button type="button" class="btn" data-l="x">Fermer <kbd>Échap</kbd></button></div></div>`;
  d.querySelectorAll('[data-l]').forEach((b) => b.addEventListener('click', () => (b.dataset.l === 'x' ? d.close() : montre(k + Number(b.dataset.l)))));
  d.querySelector('[data-l="x"]').focus({ preventScroll: true });
}
/** Ouvre la loupe. items : [{ titre, html, texte? }], i : élément montré d'abord. */
export function ouvrirLoupe(items, i = 0) {
  serie = items; const d = dlg(); montre(i);
  if (!d.open) d.showModal();
}
export const loupeOuverte = () => !!document.getElementById('loupe')?.open;
/** Bouton loupe (à placer à côté d'une proposition, jamais dedans). */
export const boutonLoupe = (i, label) => `<button type="button" class="loupe-btn" data-loupe="${i}" aria-label="Agrandir le schéma ${esc(label)}" title="Agrandir">🔍</button>`;
