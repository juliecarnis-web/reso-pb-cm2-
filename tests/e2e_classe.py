# Tests navigateur du mode En classe (TNI) : réglages, différenciation (niveaux 1 · 2 · 3), projection de 1 à 3 problèmes,
# résolution interactive dans une carte, corrections, raccourcis clavier, récapitulatif, mobile.
# Aucun défilement au TNI (1920 × 1080) pour TOUS les chapitres et niveaux, énoncé et correction, avec 1, 2 et 3 problèmes ;
# texte HTML jamais sous 16 px ; avec 1 problème, le texte des schémas et des documents n'est jamais sous 16 px non plus.
# Serveur : python3 -m http.server 8765 -d public
import sys
from playwright.sync_api import sync_playwright

URL = 'http://localhost:8765/'
SEEDS = int(sys.argv[1]) if len(sys.argv) > 1 else 3
fails, errs = [], []
def t(nom, ok):
    if not ok: fails.append(nom); print('✗', nom)

MEAS = """(n1) => {
  const r = { scroll: document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1, trop: document.querySelectorAll('.tbox.trop').length, minHtml: 99, minSvg: 99 };
  const w = document.createTreeWalker(document.querySelector('.pcols'), NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const nd = w.currentNode; if (!nd.textContent.trim()) continue; const el = nd.parentElement; if (el.closest('svg') || el.offsetParent === null || el.closest('[hidden]')) continue; r.minHtml = Math.min(r.minHtml, parseFloat(getComputedStyle(el).fontSize)); }
  document.querySelectorAll('.pcols svg text').forEach((x) => { if (!x.textContent.trim() || x.closest('[aria-hidden="true"]')) return; const c = x.getScreenCTM(); if (!c) return; const fs = parseFloat(getComputedStyle(x).fontSize) * Math.hypot(c.a, c.b); if (fs > 0) r.minSvg = Math.min(r.minSvg, fs); });
  return r; }"""

def setup(pg, n, mode, cols=None):
    cols = cols or [{'ch': '0', 'niveau': 1}, {'ch': '0', 'niveau': 2}, {'ch': '0', 'niveau': 3}]
    pg.goto(URL + '#accueil')
    pg.evaluate("([n, mode, cols]) => localStorage.setItem('cm2-reso-pb-v1', JSON.stringify({ prefs: { classePb: { n, cols, count: 3, mode } } }))", [n, mode, cols])
    pg.goto(URL + '#classe'); pg.reload(); pg.wait_for_selector('#go')

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1920, 'height': 1080})
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)

    # ── Réglages : chapitre et niveau par problème, raccourci « niveaux 1 · 2 · 3 » ──
    setup(pg, 1, 'inter')
    pg.click('[data-n="3"]')
    t('3 onglets A, B, C', pg.locator('.ctab').count() == 3)
    pg.click('[data-ch="2"]')
    pg.click('[data-preset="levels"]')
    labs = pg.locator('.ctab span').all_inner_texts()
    t('raccourci niveaux 1 · 2 · 3 (même chapitre)', labs == [l for l in labs] and all('2 ·' in x for x in labs) and [x.split('niveau ')[1] for x in labs] == ['1', '2', '3'])
    pg.click('[data-tab="1"]'); pg.click('[data-niv="3"]')
    t('niveau réglé par problème', 'niveau 3' in pg.locator('.ctab').nth(1).inner_text())
    pg.click('[data-preset="chs"]')
    labs = pg.locator('.ctab span').all_inner_texts()
    t('raccourci chapitres qui se suivent', [x[0] for x in labs] == ['2', '3', '4'])
    t('activité QCM proposée', pg.locator('[data-act="qcm"]').is_enabled())
    pg.click('[data-preset="levels"]'); pg.click('#go'); pg.wait_for_selector('.ptni.n3')
    t('3 cartes projetées', pg.locator('.pcol').count() == 3)
    t('titre en haut de chaque carte avec son niveau', [pg.locator('.pcol .lvl').nth(k).inner_text() for k in range(3)] == ['niveau 1', 'niveau 2', 'niveau 3'])
    t('aucun nom de chapitre sur les cartes (pas d’indice pour choisir le schéma)', all(w not in pg.locator('.pcols').inner_text() for w in ('Parties-tout', 'Transformation ·', 'Partage avec', 'Chapitre')) and pg.locator('.pclab').nth(0).inner_text().startswith('A'))
    pg.locator('.pcol').nth(0).locator('[data-loupe="0"]').click()
    t('loupe : schéma agrandi', pg.locator('#loupe[open] svg.schema').count() == 1)
    h0 = pg.locator('#loupe h2').inner_text(); pg.keyboard.press('ArrowRight')
    t('loupe : → schéma suivant', pg.locator('#loupe h2').inner_text() != h0)
    pg.keyboard.press('c'); t('loupe ouverte : les raccourcis ne jouent pas', pg.locator('.pcol.corr').count() == 0)
    pg.keyboard.press('Escape'); t('loupe : Échap ferme', pg.locator('#loupe[open]').count() == 0 and pg.locator('.ptni').count() == 1)
    t('niveaux différents réellement générés', [pg.evaluate(f'globalThis.__classe.lists[{k}][0].niveau') for k in range(3)] == [1, 2, 3])

    # ── Résolution interactive dans la carte A : choisir le schéma ──
    pg.evaluate("() => { const C = globalThis.__classe; C.lists[0][0] = C.generate('0', 1, 3); C.draw(); }")
    st = pg.evaluate('globalThis.__classe.lists[0][0].schema.t')
    pg.locator('.pcol').nth(0).locator(f'.sopt[data-t="{st}"]').click()
    pg.locator('.pcol').nth(0).locator('#iok').click()
    t('étape « schéma » validée dans la carte', pg.locator('.pcol').nth(0).locator('.fb.ok').count() == 1)

    # ── Raccourcis ──
    pg.locator('.fctrl').click(position={'x': 2, 'y': 2})
    pg.keyboard.press('2'); t('touche 2 : carte B active', 'on' in pg.locator('.pcol').nth(1).get_attribute('class'))
    pg.keyboard.press('z'); t('Z : agrandir la carte active', pg.locator('.pmulti.zoom').count() == 1 and pg.locator('.pcol').nth(0).is_hidden())
    pg.keyboard.press('z'); t('Z : revenir aux 3 problèmes', pg.locator('.pmulti.zoom').count() == 0)
    pg.keyboard.press('i'); t('I : indice', pg.locator('.pcol').nth(1).locator('#ihb:not([hidden]), .thint').count() >= 1)
    pg.keyboard.press(' '); t('Espace : correction de tous les problèmes', pg.locator('.pcol.corr').count() == 3 and pg.locator('.tcorr .phrase-rep').count() >= 3)
    pg.keyboard.press('c'); t('C : masquer la correction', pg.locator('.pcol.corr').count() == 0)
    pg.keyboard.press('c'); t('C : afficher la correction', pg.locator('.pcol.corr').count() == 3)
    pg.keyboard.press(' '); t('Espace : écran suivant', pg.locator('.fcount').inner_text().startswith('2'))
    pg.keyboard.press('ArrowLeft'); t('← : écran précédent', pg.locator('.fcount').inner_text().startswith('1'))
    pg.keyboard.press('ArrowRight'); pg.keyboard.press('ArrowRight'); t('→ : dernier écran', pg.locator('.fcount').inner_text().startswith('3'))
    pg.keyboard.press('r'); t('R : vidéos', pg.locator('#resdlg[open]').count() == 1)
    pg.keyboard.press('Escape'); t('Échap ferme les vidéos', pg.locator('#resdlg[open]').count() == 0)
    pg.keyboard.press(' '); pg.keyboard.press(' ')
    t('récapitulatif en fin de séance', pg.locator('.trecap li').count() >= 9)
    t('récapitulatif : énoncés et réponses', pg.locator('.trecap .ra').count() == pg.locator('.trecap li').count())
    pg.click('#back'); t('Terminer : retour aux réglages', pg.locator('#go').count() == 1)
    setup(pg, 1, 'proj'); pg.click('#go'); pg.wait_for_selector('.ptni'); pg.keyboard.press('Escape')
    t('Échap : quitter la projection', pg.locator('#go').count() == 1 and 'tni-play' not in (pg.locator('body').get_attribute('class') or ''))

    # ── Aucun défilement, texte ≥ 16 px : tous les chapitres, tous les niveaux, énoncé et correction, 1 à 3 problèmes ──
    total = 0
    for n, mode in [(1, 'inter'), (1, 'proj'), (2, 'inter'), (3, 'inter'), (3, 'proj')]:
        setup(pg, n, mode); pg.click('#go'); pg.wait_for_selector('.ptni')
        for ch in range(7):
            for niv in (1, 2, 3):
                for s in range(SEEDS):
                    for corr in (False, True):
                        pg.evaluate("([ch, niv, s, n, corr]) => { const C = globalThis.__classe; for (let k = 0; k < n; k++) C.lists[k][C.S.i] = C.generate(String(ch), niv, s * 31 + k * 7 + 1); C.draw(); if (corr) C.act('corr'); }", [ch, niv, s, n, corr])
                        pg.wait_for_timeout(40)
                        m = pg.evaluate(MEAS, n == 1)
                        nom = f'{n} pb · {mode} · ch{ch} niv{niv} graine {s}{" · correction" if corr else ""}'
                        total += 1
                        t(f'{nom} : aucun défilement', not m['scroll'])
                        t(f'{nom} : tout tient dans la carte', m['trop'] == 0)
                        t(f'{nom} : texte ≥ 16 px ({m["minHtml"]:.1f})', m['minHtml'] >= 15.99)
                        if n == 1: t(f'{nom} : schémas et documents ≥ 16 px ({m["minSvg"]:.1f})', m['minSvg'] >= 15.99)
        pg.keyboard.press('Escape')

    # ── Mobile : réglages sans débordement, projection sans erreur ──
    mp = b.new_page(viewport={'width': 390, 'height': 844})
    mp.on('pageerror', lambda e: errs.append(str(e)))
    mp.goto(URL + '#classe'); mp.wait_for_selector('#go')
    t('mobile : pas de débordement horizontal', mp.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'))
    mp.click('#go'); mp.wait_for_selector('.ptni'); mp.keyboard.press(' ')
    t('mobile : correction affichée', mp.locator('.pcol.corr').count() >= 1)
    b.close()

t('aucune erreur JavaScript', not errs)
if errs: print(errs[:5])
print(f'{"✓" if not fails else "✗"} En classe : {total} écrans contrôlés, {len(fails)} échec(s)')
sys.exit(1 if fails else 0)
