# Tests navigateur de Réviser et du QCM au TNI : parcours complet, « À retenir », bilan, erreurs à revoir,
# filtres (vocabulaire / codage) ; au TNI (1920 × 1080), les 280 questions affichées avec leur réponse :
# aucun défilement, texte ≥ 16 px ; mobile sans débordement ; 0 erreur JS.
# Serveur : python3 -m http.server 8765 -d public
import sys
from playwright.sync_api import sync_playwright
URL = 'http://localhost:8765/'
fails, errs = [], []
def t(nom, ok):
    if not ok: fails.append(nom); print('✗', nom)
MEAS = """() => { const r = { scroll: document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1, trop: document.querySelectorAll('.qbox.trop').length, minHtml: 99, minSvg: 99 };
  const w = document.createTreeWalker(document.querySelector('.qbox'), NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const nd = w.currentNode; if (!nd.textContent.trim()) continue; const el = nd.parentElement; if (el.closest('svg') || el.offsetParent === null) continue; r.minHtml = Math.min(r.minHtml, parseFloat(getComputedStyle(el).fontSize)); }
  document.querySelectorAll('.qbox svg text').forEach((x) => { if (!x.textContent.trim() || x.closest('[aria-hidden="true"]')) return; const c = x.getScreenCTM(); if (c) r.minSvg = Math.min(r.minSvg, parseFloat(getComputedStyle(x).fontSize) * Math.hypot(c.a, c.b)); });
  return r; }"""
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1280, 'height': 900})
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    vus_schemas = [0]
    # ── Réviser : tous les chapitres, questions de codage, 20 questions, toutes justes ──
    pg.goto(URL + '#reviser'); pg.wait_for_selector('#go')
    for k in range(7):
        if pg.locator(f'#pk [data-id="{k}"]').get_attribute('aria-pressed') != 'true': pg.click(f'#pk [data-id="{k}"]')
    pg.click('[data-s="codage"]'); pg.click('[data-c="20"]')
    t('nombre de questions disponibles affiché', 'questions disponibles' in pg.locator('#av').inner_text())
    pg.click('#go')
    for i in range(20):
        pg.wait_for_selector('.choice')
        t(f'question {i + 1} : codage avec énoncé ou situation', 'Je code le problème' in pg.locator('.prog').inner_text())
        if pg.locator('.qthumb').count():
            vus_schemas[0] += 1
            pg.locator('.chwrap [data-loupe="1"]').click(); t('loupe ouverte depuis le QCM', pg.locator('#loupe[open] svg').count() == 1); pg.keyboard.press('Escape')
        pg.locator('.choice[data-k="0"]').click()
        t(f'question {i + 1} : « À retenir »', 'À retenir' in pg.locator('#fb').inner_text() and pg.locator('.choice.good').count() == 1)
        pg.click('#nxt')
    t('questions « quel schéma ? » : vignettes et loupes', vus_schemas[0] > 0)
    t('bilan 20 / 20', pg.locator('.score').inner_text().replace(' ', ' ').strip() == '20 / 20')
    # ── Réviser : vocabulaire, réponses fausses, erreurs à revoir ──
    pg.goto(URL + '#accueil'); pg.goto(URL + '#reviser'); pg.wait_for_selector('#go')
    pg.click('[data-s="vocab"]'); pg.click('[data-c="6"]'); pg.click('#go')
    for i in range(6):
        pg.wait_for_selector('.choice')
        t('vocabulaire ou méthode', any(w in pg.locator('.prog').inner_text() for w in ('Vocabulaire', 'Méthode')))
        pg.locator('.choice:not([data-k="0"])').first.click()
        t('mauvaise réponse : bonne réponse montrée', pg.locator('.choice.bad').count() == 1 and pg.locator('.choice.good').count() == 1 and 'Réponse' in pg.locator('#fb').inner_text())
        pg.click('#nxt')
    t('bilan 0 / 6 et 6 erreurs à revoir', pg.locator('.errlist details').count() == 6)
    pg.click('#again'); pg.wait_for_selector('.choice'); t('un nouveau QCM', pg.locator('.prog .tag').first.inner_text().startswith('1'))

    # ── QCM au TNI : les 280 questions, réponse montrée ──
    tv = b.new_page(viewport={'width': 1920, 'height': 1080})
    tv.on('pageerror', lambda e: errs.append(str(e)))
    tv.goto(URL + '#accueil')
    tv.evaluate("localStorage.setItem('cm2-reso-pb-v1', JSON.stringify({ prefs: { classeAct: 'qcm', classeQcm: { ids: ['0'], count: 5, sorte: 'tout' } } }))")
    tv.goto(URL + '#classe'); tv.reload(); tv.wait_for_selector('#qpk')
    t('TNI : activité QCM disponible', tv.locator('[data-act="qcm"][aria-pressed="true"]').count() == 1)
    tv.click('#go'); tv.wait_for_selector('.qtni')
    tv.keyboard.press(' '); t('TNI : Espace montre la réponse', tv.locator('.qc.good').count() == 1 and tv.locator('.qwhy2').count() == 1)
    tv.keyboard.press(' '); t('TNI : Espace question suivante', tv.locator('.fcount').inner_text().startswith('2'))
    tv.keyboard.press('ArrowLeft'); t('TNI : ← question précédente', tv.locator('.fcount').inner_text().startswith('1'))
    n = 0
    for ch in range(7):
        tv.evaluate("""async (ch) => { const { QCM } = await import('./js/content/qcm.js'); const { buildQ } = await import('./js/content/qcm.js');
          const Q = globalThis.__qtni; Q.items.splice(0, Q.items.length, ...QCM[ch].map((it) => ({ id: String(ch), it, Q: buildQ(it), order: [3, 1, 0, 2] }))); }""", ch)
        for i in range(40):
            tv.evaluate("(i) => { const Q = globalThis.__qtni; Q.S.i = i; Q.S.shown = true; Q.act('none'); }", i)
            m = tv.evaluate(MEAS); n += 1
            nom = f'TNI QCM {ch}.{i + 1:02d}'
            t(f'{nom} : aucun défilement', not m['scroll'] and m['trop'] == 0)
            t(f'{nom} : texte ≥ 16 px ({m["minHtml"]:.1f})', m['minHtml'] >= 15.99)
            if m['minSvg'] < 99: t(f'{nom} : document lisible ≥ 16 px ({m["minSvg"]:.1f})', m['minSvg'] >= 15.99)
    tv.keyboard.press('Escape'); t('TNI : Échap quitte', tv.locator('#go').count() == 1)
    # ── mobile ──
    mp = b.new_page(viewport={'width': 375, 'height': 812})
    mp.on('pageerror', lambda e: errs.append(str(e)))
    mp.goto(URL + '#reviser'); mp.wait_for_selector('#go')
    mp.click('[data-s="codage"]'); mp.click('#go'); mp.wait_for_selector('.choice')
    for i in range(4):
        t(f'mobile question {i + 1} : pas de débordement', mp.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'))
        mp.locator('.choice').first.click(); mp.click('#nxt'); mp.wait_for_timeout(50)
    b.close()
t('aucune erreur JavaScript', not errs)
if errs: print(errs[:5])
print(f'{"✓" if not fails else "✗"} Réviser et QCM au TNI : {n} questions projetées, {len(fails)} échec(s)')
sys.exit(1 if fails else 0)
