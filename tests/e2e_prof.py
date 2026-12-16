# Tests navigateur de l'espace enseignant (site servi, coffre chiffré avec le mot de passe de test passé par MDP=…) :
# mauvais puis bon mot de passe, sélection (« 00, 13, 25 », « 20-25 », « ch1 », numéros inconnus), projection au TNI
# (énoncé, puis correction étape par étape), aucun défilement au TNI (1920 × 1080) sur TOUS les exercices avec toute la
# correction (petit écran 1366 × 768 : la zone de l'exercice défile plutôt que d'écrire sous 16 px),
# impression sans correction, manuel, verrouillage ; 0 erreur JS.
# MDP=… python3 tests/e2e_prof.py     (serveur : python3 -m http.server 8765 -d public)
import os, sys
from playwright.sync_api import sync_playwright
URL = 'http://localhost:8765/'
MDP = os.environ.get('MDP')
if not MDP: print('Donnez le mot de passe du coffre : MDP=… python3 tests/e2e_prof.py'); sys.exit(2)
fails, errs = [], []
def t(nom, ok):
    if not ok: fails.append(nom); print('✗', nom)
MEAS = """() => { const r = { scroll: document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1, trop: document.querySelectorAll('.tbox.trop').length, minHtml: 99, minSvg: 99 };
  const w = document.createTreeWalker(document.querySelector('#pbox'), NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const nd = w.currentNode; if (!nd.textContent.trim()) continue; const el = nd.parentElement; if (el.closest('svg') || el.offsetParent === null) continue; r.minHtml = Math.min(r.minHtml, parseFloat(getComputedStyle(el).fontSize)); }
  document.querySelectorAll('#pbox svg text').forEach((x) => { if (!x.textContent.trim()) return; const c = x.getScreenCTM(); if (c) r.minSvg = Math.min(r.minSvg, parseFloat(getComputedStyle(x).fontSize) * Math.hypot(c.a, c.b)); });
  return r; }"""
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 1920, 'height': 1080}, accept_downloads=True)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL + '#prof'); pg.wait_for_selector('#pw')
    t('lien discret « Espace enseignant » en bas de page', pg.locator('.site-foot a[href="#prof"]').count() == 1)
    pg.fill('#pw', 'mauvais-mot-de-passe'); pg.click('#pgo'); pg.wait_for_function("document.getElementById('pmsg').textContent.includes('incorrect')")
    t('mauvais mot de passe refusé', pg.locator('#plock').count() == 0)
    pg.fill('#pw', MDP); pg.click('#pgo'); pg.wait_for_selector('#plock')
    t('bon mot de passe : espace ouvert', '70 exercices' in pg.locator('.ptop').inner_text())
    # ── Sélection ──
    pg.fill('#pnums', '00, 13, 25'); pg.click('#psel button'); t('« 00, 13, 25 »', pg.locator('#pcart li').count() == 3)
    pg.fill('#pnums', '20-23'); pg.click('#psel button'); t('« 20-23 »', pg.locator('#pcart li').count() == 7)
    pg.click('#pclear'); pg.fill('#pnums', 'ch1'); pg.click('#psel button'); t('« ch1 » : chapitre entier', pg.locator('#pcart li').count() == 10)
    pg.fill('#pnums', '45, 99'); pg.click('#psel button'); m = pg.locator('#punk').inner_text()
    t('numéro inconnu signalé (45 est bien là)', 'inconnu' in m and '99' in m and pg.locator('#pcart li[data-n="45"], #pcart li:has-text("45")').count() >= 1)
    pg.click('#pclear'); pg.click('.pex[data-n="03"]'); pg.click('.pex[data-n="09"]'); pg.click('.pex[data-n="24"]')
    t('clic dans la liste', pg.locator('#pcart li').count() == 3)
    # ── Manuel ──
    with pg.expect_download() as d: pg.click('#pdl')
    t('manuel téléchargé (PDF)', d.value.suggested_filename.endswith('.pdf'))
    # ── Projection : énoncé, puis correction étape par étape ──
    pg.click('#pplay'); pg.wait_for_selector('.ppb')
    t('TNI : énoncé seul au départ', pg.locator('.cstep').count() == 0 and 'Code l’énoncé' in pg.locator('.pconsigne').inner_text())
    for k in range(1, 5):
        pg.keyboard.press(' '); t(f'TNI : Espace → étape {k}', pg.locator('.cstep').count() == k)
    t('TNI : énoncé codé pendant la correction', pg.locator('.enonce.coded .code-d, .enonce.coded .code-q').count() >= 1)
    t('TNI : schéma et calcul posé', pg.locator('.cstep svg.schema').count() == 1 and pg.locator('.cstep .calcs').count() == 1)
    pg.keyboard.press('c'); t('C : masquer la correction', pg.locator('.cstep').count() == 0)
    pg.keyboard.press('c'); t('C : toute la correction', pg.locator('.cstep').count() == 4)
    pg.keyboard.press('ArrowRight'); t('→ : exercice suivant', pg.locator('.fcount').inner_text().startswith('2'))
    pg.keyboard.press('ArrowLeft'); t('← : exercice précédent', pg.locator('.fcount').inner_text().startswith('1'))
    # ── Aucun défilement : tous les exercices, énoncé seul et toute la correction ──
    n = pg.evaluate("globalThis.__profPlay.list.length")
    pg.keyboard.press('Escape'); pg.wait_for_selector('#plock')
    pg.click('#pclear'); pg.fill('#pnums', 'ch0 ch1 ch2 ch3 ch4 ch5 ch6'); pg.click('#psel button'); pg.click('#pplay'); pg.wait_for_selector('.ppb')
    total = pg.evaluate("globalThis.__profPlay.list.length")
    t('les 70 exercices projetables', total == 70)
    t('TNI : documents du manuel affichés (images déchiffrées)', pg.evaluate("(async () => { const P = globalThis.__profPlay; P.S.i = 40; P.S.shown = 0; P.draw(); await new Promise((r) => setTimeout(r, 300)); const im = document.querySelector('.pen img.docimg'); return !!im && im.complete && im.naturalWidth > 500; })()"))
    for vp in [(1920, 1080), (1366, 768)]:
        pg.set_viewport_size({'width': vp[0], 'height': vp[1]})
        for i in range(total):
            for shown in (0, 4):
                pg.evaluate("([i, s]) => { const P = globalThis.__profPlay; P.S.i = i; P.S.shown = s; P.draw(); }", [i, shown]); pg.wait_for_timeout(40)
                m = pg.evaluate(MEAS); nom = f'TNI {vp[0]}×{vp[1]} exercice {i:02d}{" + correction" if shown else ""}'
                if vp[0] == 1920: t(f'{nom} : aucun défilement, tout tient', not m['scroll'] and m['trop'] == 0)
                else: t(f'{nom} : la page ne défile pas (petit écran : seule la zone de l’exercice peut défiler)', not m['scroll'])
                t(f'{nom} : texte ≥ 16 px ({m["minHtml"]:.1f})', m['minHtml'] >= 15.99)
                if vp[0] == 1920 and m['minSvg'] < 99: t(f'{nom} : schéma ≥ 16 px ({m["minSvg"]:.1f})', m['minSvg'] >= 15.99)
    pg.set_viewport_size({'width': 1920, 'height': 1080})
    pg.keyboard.press('Escape'); pg.wait_for_selector('#plock')
    # ── Impression : jamais de correction ──
    pg.click('#pprint'); pg.wait_for_selector('#xpaper')
    paper = pg.locator('#xpaper')
    t('impression : 70 exercices', paper.locator('.xex').count() == 70)
    t('impression : aucune correction', paper.locator('.corr, .phrase-rep, .calcs, svg.schema').count() == 0 and 'Je vérifie' not in paper.inner_text())
    t('impression : énoncés sans codage', paper.locator('.code-d, .code-q').count() == 0)
    t('impression : prénom et date', 'Prénom' in paper.inner_text() and 'Date' in paper.inner_text())
    t('impression : logo en image', paper.locator('img.logo-img').count() == 1)
    pg.click('[data-g="layout"][data-v="page"]'); t('impression : un exercice par page', pg.locator('#xpaper.perpage').count() == 1)
    pg.click('#xlines'); t('impression : sans cadres', pg.locator('#xpaper .xzones').count() == 0)
    pg.click('#xback'); pg.wait_for_selector('#plock')
    # ── Verrouillage ──
    pg.click('#plock'); pg.goto(URL + '#prof'); pg.wait_for_selector('#pw')
    t('verrouillage : le mot de passe est redemandé', pg.locator('#plock').count() == 0)
    # ── Sans le coffre ouvert, rien n'est lisible : le fichier chiffré ne contient aucun énoncé ──
    raw = pg.evaluate("fetch('prof/exos.bin').then(r => r.arrayBuffer()).then(b => new TextDecoder('latin1').decode(b))")
    t('exos.bin illisible sans mot de passe', 'livreur' not in raw and 'EXERCICES' not in raw)
    b.close()
t('aucune erreur JavaScript', not errs)
if errs: print(errs[:5])
print(f'{"✓" if not fails else "✗"} Espace enseignant : {len(fails)} échec(s)')
sys.exit(1 if fails else 0)
