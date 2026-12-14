// Quadrillage interactif : l'élève écrit l'opération case par case (un chiffre par carreau).
// Clavier : chiffres, virgule, ← → ↑ ↓, Retour arrière, Suppr, Entrée (vérifier). Pavé numérique à l'écran (tablette, TNI).
// Rétroaction : la PREMIÈRE case fausse dans l'ordre du calcul est signalée, avec un indice ; correction pas à pas.

const ROLE_LABEL = { carry: 'retenue', scarry: 'retenue de la somme', strip: 'retenue de la multiplication', res: 'chiffre du résultat', sum: 'chiffre du résultat', part: 'chiffre du produit partiel', shift: 'zéro de décalage', cas: 'nouveau chiffre (échange)', ecT: 'dix ajouté en haut', ecB: 'un ajouté en bas', comma: 'virgule', qcomma: 'virgule du quotient', q: 'chiffre du quotient', q0: 'chiffre du quotient', prod: 'chiffre du produit', rem: 'reste', low: 'chiffre abaissé', res0: 'zéro avant la virgule', zero: 'zéro utile (facultatif)', zcomma: 'virgule de l’entier (facultative)' };

/** Indice pour la première case fausse (jamais la réponse elle-même). */
export function hintFor(cell, got) {
  const h = cell.hint || {}, v = cell.v;
  if (got === '' && v !== '' && !['carry', 'scarry', 'strip', 'cas', 'ecT', 'ecB'].includes(cell.role)) return cell.slot === 'comma' ? 'Il manque une virgule.' : 'Cette case est vide : complète-la.';
  switch (h.t) {
    case 'zero': return 'Ici, on peut écrire un zéro utile (ou une virgule pour un entier), ou ne rien écrire : rien d’autre.';
    case 'comma-add': return 'La virgule du résultat se place sous les autres virgules.';
    case 'comma-mul': return `Compte les chiffres après la virgule dans les deux facteurs : il en faut autant dans le résultat${h.S ? ` (${h.S})` : ''}.`;
    case 'add': {
      const sum = h.ds.reduce((a, b) => a + Number(b), 0), c = Number(h.carry), tot = Number(h.tot);
      if (c && Number(got) === (tot - c) % 10) return 'Tu as oublié d\'ajouter la retenue.';
      if (v === '') return 'Ici, il n\'y a rien à écrire.';
      return `Additionne à nouveau cette colonne : ${h.ds.filter((x) => x !== '0' || true).join(' + ')}${c ? ` + ${c} (retenue)` : ''}.${sum + c >= 10 ? ' N\'écris que le chiffre des unités.' : ''}`;
    }
    case 'carry':
      if (got === '') return 'Tu as oublié d\'écrire la retenue : la somme de la colonne précédente dépasse 9.';
      if (v === '') return 'Pas de retenue ici : la somme de la colonne précédente est plus petite que 10.';
      return 'Vérifie ta retenue : c\'est le nombre de dizaines de la somme de la colonne précédente.';
    case 'strip':
      if (got === '') return 'Tu as oublié d\'écrire la retenue (à droite, sur la ligne de ce produit).';
      if (v === '') return 'Pas de retenue ici : le produit est plus petit que 10.';
      return 'Vérifie ta retenue : c\'est le chiffre des dizaines du produit.';
    case 'cas':
      if (v === '') return 'Ce chiffre n\'a pas besoin d\'être changé.';
      if (got === '') return h.top === 0 ? 'Ce 0 ne peut rien prêter : va chercher plus à gauche ; en passant, ce 0 devient 10 puis 9.' : 'Il faut un échange ici : barre le chiffre et écris sa nouvelle valeur au-dessus.';
      return 'Vérifie l\'échange : le chiffre qui prête perd 1, celui qui reçoit gagne 10.';
    case 'ecT':
      if (v === '') return 'Pas besoin d\'ajouter 10 ici : le chiffre du haut est assez grand.';
      return `Le chiffre du haut (${h.top}) est plus petit que ${h.bot} : ajoute 10 en haut (un petit 1 devant le chiffre).`;
    case 'ecB':
      if (v === '') return 'Pas de +1 ici : on n\'a pas ajouté 10 dans la colonne de droite.';
      return 'Tu as ajouté 10 en haut dans la colonne de droite : ajoute aussi 1 en bas dans cette colonne (l\'écart reste le même).';
    case 'sub': return `Dans cette colonne : ${h.top} − ${h.bot}.`;
    case 'shift': return h.k === 1 ? 'Tu multiplies par le chiffre des dizaines : décale d\'un rang en écrivant d\'abord un 0.' : `Tu multiplies par le chiffre des ${h.k === 2 ? 'centaines' : 'rangs supérieurs'} : écris d'abord ${h.k} zéros.`;
    case 'part':
      if (h.carry && Number(got) === (h.a * h.b) % 10) return 'As-tu ajouté la retenue ?';
      return `Revois la table de ${h.b} : ${h.b} × ${h.a}${h.carry ? `, puis ajoute la retenue ${h.carry}` : ''}.`;
    case 'lead0': return 'Il faut au moins un chiffre avant la virgule : écris 0.';
    case 'q0': return 'La partie entière est plus petite que le diviseur : le quotient commence par 0.';
    case 'qcomma': return 'Tu abaisses le chiffre des dixièmes : place tout de suite la virgule au quotient.';
    case 'q': return `En ${h.cur}, combien de fois ${h.d} ? Cherche dans la table de ${h.d} le plus grand produit qui ne dépasse pas ${h.cur}.`;
    case 'prod': return `Multiplie le chiffre du quotient par le diviseur : ${h.qd} × ${h.d}.`;
    case 'rem': return `Soustrais : ${h.cur} − ${h.prod}. Le reste doit être plus petit que ${h.d}.`;
    case 'low': return 'Abaisse le chiffre suivant du dividende, à droite du reste.';
    default: return 'Vérifie cette case.';
  }
}

/** Compare la saisie à l'attendu, dans l'ordre du calcul. */
export function checkValues(L, values) {
  let n = 0;
  for (const id of L.order) {
    const c = L.cells[id], got = (values[id] || '').trim();
    if (c.opt && got === '') continue;
    n++;
    if (got !== c.v) return { ok: false, id, cell: c, got, hint: hintFor(c, got) };
  }
  return { ok: true, n };
}

// ───────────────────────── Affichage ─────────────────────────
const CARRY_ROLES = new Set(['carry', 'scarry', 'strip', 'cas', 'ecT', 'ecB']);
const BAND = 0.46; // hauteur d'une bande de petits chiffres (en carreaux)
function geometry(L) {
  const top = Array(L.H).fill(0), bot = Array(L.H).fill(0);
  for (const c of L.cells) { if (c.slot === 'top' || c.slot === 'topL') top[c.r] = BAND; if (c.slot === 'botL') bot[c.r] = BAND * 0.9; }
  const y = [0];
  for (let r = 0; r < L.H; r++) y.push(y[r] + top[r] + 1 + bot[r]);
  const mainTop = (r) => y[r] + top[r];
  const hasStrip = L.cells.some((c) => c.slot === 'mid');
  return { top, bot, y, mainTop, Wu: L.W + 0.3, Hu: y[L.H] + 0.15, hasStrip };
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** HTML du quadrillage. mode : 'input' (élève), 'static' (correction complète, TNI). */
export function gridHtml(L, { mode = 'input', values = {}, upto = null } = {}) {
  // upto = k : image de l'opération après k étapes (illustration pas à pas), les cases de l'étape k en surbrillance
  const shownSet = upto == null ? null : new Set(L.steps.slice(0, upto).flatMap((st) => st.ids));
  const nowSet = upto ? new Set(L.steps[upto - 1].ids) : new Set();
  const G = geometry(L);
  const pos = (c) => {
    const yT = G.mainTop(c.r);
    switch (c.slot) {
      case 'top': return { x: c.c + 0.1, y: yT - BAND, w: 0.8, h: BAND, cls: 'sm' };
      case 'topL': return { x: c.c - 0.32, y: yT - BAND * 0.75, w: 0.5, h: BAND, cls: 'sm' };
      case 'botL': return { x: c.c - 0.42, y: yT + 1 - 0.02, w: 0.72, h: BAND * 0.9, cls: 'sm pl' };
      case 'comma': return { x: c.c + 1 - 0.22, y: yT + 0.3, w: 0.44, h: 0.7, cls: 'cm' };
      case 'mid': return { x: c.c + 0.08, y: yT + 0.18, w: 0.84, h: 0.64, cls: 'sm md' };
      default: return { x: c.c, y: yT, w: 1, h: 1, cls: 'mn' };
    }
  };
  const cells = [], inputs = [];
  for (const c of L.cells) {
    const p = pos(c);
    const st = `left:calc(${p.x} * var(--cw));top:calc(${p.y} * var(--cw));width:calc(${p.w} * var(--cw));height:calc(${p.h} * var(--cw))`;
    if (c.given) {
      if (c.barre) cells.push(`<span class="gc mn barre" style="${st}" aria-hidden="true"></span>`);
      else {
        const struck = mode === 'static' && c.strikeIf !== undefined && L.cells[c.strikeIf].v !== '' && (!shownSet || shownSet.has(c.strikeIf));
        cells.push(`<span class="gc ${p.cls}${c.grey ? ' grey' : ''}${c.role === 'sign' ? ' sign' : ''}${struck ? ' struck' : ''}" data-cid="${c.id}"${c.strikeIf !== undefined ? ` data-strike="${c.strikeIf}"` : ''} style="${st}">${esc(c.v)}</span>`);
      }
    } else if (mode === 'static') {
      if (c.v !== '' && (!shownSet || shownSet.has(c.id))) cells.push(`<span class="gc ans ${p.cls}${CARRY_ROLES.has(c.role) ? ' carry' : ''}${nowSet.has(c.id) ? ' now' : ''}${c.opt && ['zero', 'zcomma'].includes(c.role) ? ' opt' : ''}" data-cid="${c.id}" style="${st}">${c.slot === 'botL' ? '+' : ''}${esc(c.v)}</span>`);
      else if (mode === 'static' && c.slot === 'comma' && c.v && shownSet && !shownSet.has(c.id)) { /* virgule pas encore placée */ }
    } else {
      inputs.push({ c, html: `<span class="ic ${p.cls}${CARRY_ROLES.has(c.role) ? ' carry' : ''}${c.opt && ['zero', 'zcomma'].includes(c.role) ? ' opt' : ''}" role="textbox" tabindex="-1" data-id="${c.id}" aria-label="${ROLE_LABEL[c.role] || 'case'}" style="${st}">${esc(values[c.id] || '')}</span>` });
    }
  }
  // ordre du DOM = ordre du calcul (Tab suit le calcul)
  const order = new Map(L.order.map((id, k) => [id, k]));
  inputs.sort((a, b) => (order.get(a.c.id) ?? 1e9) - (order.get(b.c.id) ?? 1e9));
  const lines = L.lines.map((l) => l.t === 'h'
    ? `<i class="ln h ${l.k}" style="left:calc(${l.x0} * var(--cw));top:calc(${G.y[l.y] - (l.k === 'sub' ? 0 : 0.02)} * var(--cw));width:calc(${l.x1 - l.x0} * var(--cw))"></i>`
    : `<i class="ln v ${l.k}" style="left:calc(${l.x} * var(--cw));top:calc(${G.y[l.y0] + 0.05} * var(--cw));height:calc(${G.y[Math.min(l.y1, L.H)] - G.y[l.y0] - 0.05} * var(--cw))"></i>`).join('');
  // les retenues de la multiplication, à droite : un cadre par ligne
  const strips = [];
  if (G.hasStrip) {
    const rows = [...new Set(L.cells.filter((c) => c.slot === 'mid').map((c) => c.r))];
    for (const r of rows) {
      const cs = L.cells.filter((c) => c.slot === 'mid' && c.r === r), x0 = Math.min(...cs.map((c) => c.c)), x1 = Math.max(...cs.map((c) => c.c)) + 1;
      strips.push(`<i class="strip" style="left:calc(${x0} * var(--cw));top:calc(${G.mainTop(r) + 0.1} * var(--cw));width:calc(${x1 - x0} * var(--cw));height:calc(0.8 * var(--cw))"></i>`);
    }
    const r0 = rows[0], cs0 = L.cells.filter((c) => c.slot === 'mid' && c.r === r0);
    strips.push(`<span class="striplab" style="left:calc(${Math.min(...cs0.map((c) => c.c))} * var(--cw));top:calc(${G.mainTop(r0) - 0.5} * var(--cw))">retenues</span>`);
  }
  return `<div class="pg" style="--gw:${G.Wu};--gh:${G.Hu}" data-op="${L.op}">${lines}${strips.join('')}${cells.join('')}${inputs.map((x) => x.html).join('')}</div>`;
}

/** Taille d'un carreau pour que l'opération tienne dans la boîte (bornes en px). */
export function fitCell(L, boxW, boxH, { min = 30, max = 72 } = {}) {
  const G = geometry(L);
  return Math.max(min, Math.min(max, Math.floor(Math.min((boxW - 8) / G.Wu, (boxH - 4) / G.Hu))));
}
export const gridUnits = (L) => { const G = geometry(L); return { w: G.Wu, h: G.Hu }; };

export const PAD_HTML = `<div class="pad" role="group" aria-label="Pavé numérique">
  ${[7, 8, 9, 4, 5, 6, 1, 2, 3].map((k) => `<button type="button" data-k="${k}">${k}</button>`).join('')}
  <button type="button" data-k="0">0</button><button type="button" data-k="," aria-label="virgule">,</button><button type="button" data-k="Backspace" aria-label="Effacer">⌫</button>
  <button type="button" data-k="ArrowLeft" aria-label="Case à gauche">←</button><button type="button" data-k="ArrowUp" aria-label="Case au-dessus">↑</button><button type="button" data-k="ArrowRight" aria-label="Case à droite">→</button>
  <button type="button" data-k="Prev" class="wide" aria-label="Case précédente dans le calcul">⤺ Précédente</button><button type="button" data-k="ArrowDown" aria-label="Case en dessous">↓</button><button type="button" data-k="Next" class="wide" aria-label="Case suivante dans le calcul">Suivante ⤻</button>
</div>`;

/**
 * Monte un quadrillage interactif dans host. Renvoie un contrôleur.
 * opts : { onChange, onEnter, cell: taille fixe en px (sinon ajustée), min, max }
 */
export function mountGrid(host, L, opts = {}) {
  const values = {};
  let cur = null, typed = false, mode = 'input', stepK = -1;
  host.innerHTML = gridHtml(L, { mode: 'input', values });
  const pg = host.querySelector('.pg');
  const ics = () => [...pg.querySelectorAll('.ic')];
  const el = (id) => pg.querySelector(`.ic[data-id="${id}"]`);
  const resize = () => {
    if (opts.cell) { pg.style.setProperty('--cw', `${opts.cell}px`); return; }
    const w = host.clientWidth || 600, h = opts.boxH ? opts.boxH() : 99999;
    pg.style.setProperty('--cw', `${fitCell(L, w, h, opts)}px`);
  };
  resize();
  const paint = (id) => {
    const e = el(id); if (!e) return;
    const v = values[id] || '', c = L.cells[id];
    e.textContent = c.slot === 'botL' && v ? `+${v}` : v;
    e.classList.remove('bad', 'good');
    pg.querySelectorAll(`[data-strike="${id}"]`).forEach((g) => g.classList.toggle('struck', !!v));
  };
  const focus = (id, scroll = true) => {
    if (id == null) return;
    pg.querySelectorAll('.ic.cur').forEach((x) => x.classList.remove('cur'));
    const e = el(id); if (!e) return;
    cur = id; typed = false; e.classList.add('cur'); e.focus({ preventScroll: !scroll });
  };
  const next = (dir = 1) => {
    const k = L.order.indexOf(cur);
    const j = k + dir;
    if (j >= 0 && j < L.order.length) focus(L.order[j]);
  };
  const spatial = (dx, dy) => {
    const c = L.cells[cur]; if (!c) return;
    const cx = c.c + (c.slot === 'topL' ? -0.3 : c.slot === 'comma' ? 0.5 : 0), cy = c.r - (['top', 'topL'].includes(c.slot) ? 0.5 : 0) + (c.slot === 'botL' ? 0.5 : 0);
    let best = null, bd = 1e9;
    for (const id of L.order) {
      if (id === cur) continue;
      const o = L.cells[id], ox = o.c + (o.slot === 'topL' ? -0.3 : o.slot === 'comma' ? 0.5 : 0), oy = o.r - (['top', 'topL'].includes(o.slot) ? 0.5 : 0) + (o.slot === 'botL' ? 0.5 : 0);
      const ddx = ox - cx, ddy = oy - cy;
      if (dx && Math.sign(ddx) !== dx) continue;
      if (dy && Math.sign(ddy) !== dy) continue;
      const dist = dx ? Math.abs(ddx) + Math.abs(ddy) * 3 : Math.abs(ddy) + Math.abs(ddx) * 3;
      if (dist < bd) { bd = dist; best = id; }
    }
    if (best != null) focus(best);
  };
  function key(k) {
    if (mode !== 'input') return false;
    if (cur == null) focus(L.order[0]);
    const c = L.cells[cur];
    if (/^[0-9]$/.test(k)) {
      if (c.slot === 'comma') return true;
      if (c.max > 1 && typed && (values[cur] || '').length < c.max) values[cur] = (values[cur] || '') + k;
      else values[cur] = k;
      paint(cur); typed = true; opts.onChange?.();
      if (c.max === 1) next(1); else typed = true;
      return true;
    }
    if (k === ',' || k === '.') {
      if (c.slot === 'comma') { values[cur] = ','; paint(cur); opts.onChange?.(); next(1); return true; }
      // on accepte aussi « , » depuis la case voisine : elle va dans la virgule la plus proche à droite de cette case
      const cm = L.order.find((id) => L.cells[id].slot === 'comma' && L.cells[id].r === c.r);
      if (cm != null) { values[cm] = ','; paint(cm); opts.onChange?.(); }
      return true;
    }
    if (k === 'Backspace') { if (values[cur]) { values[cur] = ''; paint(cur); } else { next(-1); values[cur] = ''; paint(cur); } opts.onChange?.(); return true; }
    if (k === 'Delete') { values[cur] = ''; paint(cur); opts.onChange?.(); return true; }
    if (k === 'ArrowLeft') { spatial(-1, 0); return true; }
    if (k === 'ArrowRight') { spatial(1, 0); return true; }
    if (k === 'ArrowUp') { spatial(0, -1); return true; }
    if (k === 'ArrowDown') { spatial(0, 1); return true; }
    if (k === 'Next' || k === 'Tab') { next(1); return true; }
    if (k === 'Prev') { next(-1); return true; }
    return false;
  }
  const onKey = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter') { e.preventDefault(); opts.onEnter?.(); return; }
    if (e.key === 'Tab') { e.preventDefault(); next(e.shiftKey ? -1 : 1); return; }
    if (key(e.key)) e.preventDefault();
  };
  pg.addEventListener('keydown', onKey);
  pg.addEventListener('click', (e) => { const t = e.target.closest('.ic'); if (t) focus(Number(t.dataset.id), false); });
  const ro = new ResizeObserver(() => resize()); ro.observe(host);
  const ctl = {
    L, values,
    key,
    focusFirst() { const first = L.order.find((id) => !values[id] && !L.cells[id].opt && L.cells[id].v !== '') ?? L.order[0]; focus(first, false); },
    fill(vals) { Object.assign(values, vals); Object.keys(vals).forEach((id) => paint(Number(id))); },
    check() {
      ics().forEach((e) => e.classList.remove('bad', 'good'));
      const r = checkValues(L, values);
      if (!r.ok) {
        const e = el(r.id); e?.classList.add('bad');
        for (const id of L.order) { if (id === r.id) break; if (values[id]) el(id)?.classList.add('good'); }
        focus(r.id, false);
      } else ics().forEach((e) => { if (e.textContent) e.classList.add('good'); });
      return r;
    },
    /** Correction : k = nombre d'étapes montrées (Infinity = tout). */
    showSteps(k) {
      mode = 'corr'; stepK = Math.min(k, L.steps.length);
      pg.classList.add('corr');
      const shown = new Set(L.steps.slice(0, stepK).flatMap((s) => s.ids));
      const last = new Set(stepK > 0 && stepK < L.steps.length ? L.steps[stepK - 1].ids : []); // pas de surbrillance quand tout est montré
      for (const e of ics()) {
        const id = Number(e.dataset.id), c = L.cells[id];
        e.classList.remove('bad', 'good', 'cur', 'now');
        e.textContent = shown.has(id) ? (c.slot === 'botL' && c.v ? `+${c.v}` : c.v) : '';
        e.classList.toggle('shown', shown.has(id));
        e.classList.toggle('now', last.has(id));
        pg.querySelectorAll(`[data-strike="${id}"]`).forEach((g) => g.classList.toggle('struck', shown.has(id) && !!c.v));
      }
      return { k: stepK, total: L.steps.length, say: stepK ? L.steps[stepK - 1].say : '' };
    },
    stepNext() { return this.showSteps(stepK + 1); },
    stepPrev() { return this.showSteps(Math.max(0, stepK - 1)); },
    backToInput() { mode = 'input'; stepK = -1; pg.classList.remove('corr'); ics().forEach((e) => { e.classList.remove('shown', 'now'); paint(Number(e.dataset.id)); }); },
    get stepK() { return stepK; },
    resize,
    destroy() { ro.disconnect(); pg.removeEventListener('keydown', onKey); },
  };
  return ctl;
}

/** Branche un pavé numérique (PAD_HTML) sur un contrôleur de quadrillage. */
export function wirePad(padEl, getCtl) {
  padEl.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) e.preventDefault(); }); // garde le focus sur la case
  padEl.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-k]'); if (!b) return;
    const ctl = getCtl(); if (!ctl) return;
    ctl.key(b.dataset.k);
  });
}
