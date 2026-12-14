// En classe · QCM au TNI : une question par écran (avec l'énoncé et le document pour les questions de codage),
// réponses A B C D en grand ; les élèves répondent sur l'ardoise par une lettre.
// Touches : Espace = montrer la réponse (avec « À retenir »), puis question suivante · ← → = question précédente/suivante ·
// A B C D = agrandir le schéma d'une proposition (questions « quel schéma ? ») · F = plein écran · Échap = quitter. Pas de défilement : le texte s'ajuste à l'écran (jamais sous 16 px).
import { NOTIONS, byId } from '../content/notions.js';
import { QCM, buildQ, KIND_LABEL } from '../content/qcm.js';
import { tirage, questionHtml, SORTES, vignette, brancherLoupes } from './reviser.js';
import { boutonLoupe, loupeOuverte, ouvrirLoupe } from './loupe.js';
import { esc, typo } from './texte.js';
import * as store from '../store.js';

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const T = (s) => typo(esc(s)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const SL = { tout: 'Toutes les questions', vocab: 'Vocabulaire et méthode', codage: 'Je code le problème' };

export function qcmSetupHtml(st) {
  return `<p class="vnote">Une question par écran ; les élèves répondent sur l’ardoise par une lettre (A, B, C, D).</p>
    <div class="picker" id="qpk">${NOTIONS.map((n) => `<button type="button" class="ncard" data-id="${n.id}" aria-pressed="${st.ids.includes(n.id)}"><span class="nnum" aria-hidden="true">${n.n}</span><span class="ntitle">${esc(n.short)}</span><span class="nstate">${QCM[n.n].length} questions</span></button>`).join('')}</div>
    <div class="field"><span class="lab">Questions</span><div class="chips">${Object.keys(SORTES).map((k) => `<button type="button" class="chip" data-qs="${k}" aria-pressed="${k === st.sorte}">${SL[k]}</button>`).join('')}</div></div>
    <div class="field"><span class="lab">Nombre de questions</span><div class="chips">${[5, 8, 10, 15].map((v) => `<button type="button" class="chip" data-qc="${v}" aria-pressed="${v === st.count}">${v}</button>`).join('')}</div></div>`;
}
export function wireQcmSetup(root, st, onChange) {
  const save = () => store.setPref('classeQcm', st);
  root.querySelectorAll('#qpk .ncard').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.id; st.ids = st.ids.includes(id) ? st.ids.filter((x) => x !== id) : [...st.ids, id];
    b.setAttribute('aria-pressed', String(st.ids.includes(id))); save(); onChange?.();
  }));
  root.querySelectorAll('[data-qc]').forEach((b) => b.addEventListener('click', () => { st.count = Number(b.dataset.qc); root.querySelectorAll('[data-qc]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); save(); }));
  root.querySelectorAll('[data-qs]').forEach((b) => b.addEventListener('click', () => { st.sorte = b.dataset.qs; root.querySelectorAll('[data-qs]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); save(); }));
}

export function playQcm(ctx, st, onQuit, { items: imposes = null } = {}) {
  const ids = NOTIONS.filter((n) => st.ids.includes(n.id)).map((n) => n.id);
  const items = (imposes || tirage(ids, st.count, st.sorte || 'tout')).map((x) => { const Q = buildQ(x.it); return { ...x, Q, order: shuffle(Q.choices.map((_, k) => k)) }; });
  const S = { i: 0, shown: false };
  const app = document.getElementById('app');
  function draw() {
    const x = items[S.i], Q = x.Q, last = S.i === items.length - 1;
    app.innerHTML = `<div class="flash pposee qtni">
      <div class="ftop"><span class="logo" aria-hidden="true"></span><span class="fnotion">${Q.kind === 'codage' ? '' : `<b aria-hidden="true">${byId[x.id].n}</b>${esc(byId[x.id].short)} · `}${KIND_LABEL[Q.kind]}</span><span class="fcount">${S.i + 1} / ${items.length}</span></div>
      <div class="qbox"><div class="qin${Q.enonce || Q.docs ? ' avec-enonce' : ''}${Q.docs ? ' avec-docs' : ''}">
        ${questionHtml(Q).replace('class="ex-q qcm-q"', 'class="qq"')}
        <div class="qch${Q.schemas ? ' avec-schemas' : ''}">${x.order.map((k, j) => `<div class="qc${S.shown ? (k === Q.correct ? ' good' : ' dim') : ''}"><b>${'ABCD'[j]}</b>${vignette(Q, Q.choices[k])}<span>${T(Q.choices[k])}</span>${Q.schemas ? boutonLoupe(j, Q.choices[k]) : ''}</div>`).join('')}</div>
        ${S.shown ? `<p class="qwhy2"><b>À retenir :</b> ${T(Q.why)}</p>` : ''}
      </div></div>
      <footer class="fctrl">
        <button class="btn ghost" data-a="prev" ${S.i === 0 ? 'disabled' : ''} title="Question précédente (←)">◀</button>
        <button class="btn go" data-a="primary">${S.shown ? (last ? 'Terminer' : 'Question suivante') : 'Montrer la réponse'} <kbd>Espace</kbd></button>
        <button class="btn ghost" data-a="next" ${last ? 'disabled' : ''} title="Question suivante (→)">▶</button>
        <button class="btn ghost" data-a="fs" title="Plein écran (F)">⛶</button>
        <button class="btn ghost" data-a="quit" title="Quitter (Échap)">✕ Quitter</button>
      </footer></div>`;
    app.querySelectorAll('.fctrl [data-a]').forEach((b) => b.addEventListener('click', () => act(b.dataset.a)));
    brancherLoupes(app.querySelector('.qch'), Q, x.order);
    globalThis.__qtni = { items, S, act };
    fit();
  }
  // Pas de défilement : on cherche la plus grande taille de texte qui tient (16 px au moins).
  function fit() {
    const box = app.querySelector('.qbox'), inn = app.querySelector('.qin'); if (!box) return;
    let a = 16, b = 56;
    const ok = (px) => { inn.style.fontSize = `${px}px`; return box.scrollHeight <= box.clientHeight + 1 && box.scrollWidth <= box.clientWidth + 1; };
    if (ok(b)) return;
    for (let k = 0; k < 12; k++) { const m = (a + b) / 2; if (ok(m)) a = m; else b = m; }
    ok(a);
    box.classList.toggle('trop', !ok(a));
  }
  function act(a) {
    if (a === 'primary') { if (!S.shown) S.shown = true; else if (S.i < items.length - 1) { S.i++; S.shown = false; } else return quit(); }
    else if (a === 'next') { if (S.i < items.length - 1) { S.i++; S.shown = false; } }
    else if (a === 'prev') { if (S.i > 0) { S.i--; S.shown = false; } }
    else if (a === 'fs') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); return; }
    else if (a === 'quit') return quit();
    draw();
  }
  function key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || loupeOuverte()) return;
    const k = e.key;
    // A, B, C, D : agrandir le schéma de cette proposition (questions « type de problème »)
    const lt = 'abcd'.indexOf(k.toLowerCase());
    if (lt >= 0 && k.length === 1 && items[S.i].Q.schemas) { app.querySelector(`.qch [data-loupe="${lt}"]`)?.click(); return; }
    if (k === ' ' || k === 'Enter') { if (k === 'Enter' && e.target.closest?.('button')) return; e.preventDefault(); act('primary'); }
    else if (k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); act('next'); }
    else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); act('prev'); }
    else if (k === 'f' || k === 'F') act('fs');
    else if (k === 'Escape' && !document.fullscreenElement) quit();
  }
  let t = 0; const refit = () => { clearTimeout(t); t = setTimeout(fit, 60); };
  function cleanup() { document.removeEventListener('keydown', key); window.removeEventListener('resize', refit); document.body.classList.remove('tni-play'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
  function quit() { cleanup(); onQuit(); }
  document.addEventListener('keydown', key);
  window.addEventListener('resize', refit);
  ctx.mount({ destroy: cleanup });
  document.body.classList.add('tni-play');
  document.title = 'QCM · Résolution de problèmes CM2';
  draw();
}
