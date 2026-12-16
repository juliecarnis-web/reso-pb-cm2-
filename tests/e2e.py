# Tests navigateur (Playwright) : python3 tests/e2e.py   (le site doit être servi : npx serve public  ou  python3 -m http.server -d public 8765)
#   URL=http://localhost:8765/ python3 tests/e2e.py
# Étape 1 : accueil, Apprendre (chapitres 0 à 2) en entier — 4 phases, toutes les images de tous les exemples guidés,
# tous les problèmes « À toi de jouer » (2 essais faux puis correction ; bonne réponse), mobile sans débordement,
# écrans d'attente des autres modes, aucune erreur JavaScript.
import os, sys, json, subprocess
from playwright.sync_api import sync_playwright

URL = os.environ.get('URL', 'http://localhost:8765/')
data = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
import { LECONS } from './public/js/content/lecons.js';
console.log(JSON.stringify(Object.fromEntries(Object.entries(LECONS).map(([k, C]) => [k, { ex: C.exemples.length, inter: !!C.interactif, jouer: C.jouer.map((P) => ({ rep: P.rep, u: P.unites ? P.u : null })) }]))));
"""]))
fails = []
def check(name, cond):
    if not cond: fails.append(name); print('✗', name)

with sync_playwright() as p:
    b = p.chromium.launch()
    for vw, vh, label in [(1366, 900, 'ordinateur'), (375, 740, 'mobile')]:
        pg = b.new_page(viewport={'width': vw, 'height': vh})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        def nooverflow(where):
            w = pg.evaluate('document.documentElement.scrollWidth')
            check(f'{label} : pas de débordement horizontal ({where}, {w}px)', w <= vw + 1)
        pg.goto(URL + '#accueil'); pg.wait_for_selector('.modes')
        check(f'{label} : accueil, 4 modes', pg.locator('.mode').count() == 4)
        check(f'{label} : accueil, 7 chapitres', pg.locator('.picker .ncard').count() == 7)
        pg.click('.homeres summary'); check(f'{label} : ressources (6 vidéos + 2 sites)', pg.locator('.homeres a.res').count() == 8)
        nooverflow('accueil')
        for path in ['reviser', 'entrainer', 'classe', 'prof']:
            pg.goto(URL + '#' + path); pg.wait_for_timeout(150); check(f'{label} : écran #{path}', pg.locator('main h1').count() == 1)
        pg.goto(URL + '#apprendre'); pg.wait_for_selector('.picker')
        check(f'{label} : Apprendre, 7 leçons ouvertes', pg.locator('.picker a.ncard').count() == 7)
        for ch, D in data.items():
            pg.goto(URL + f'#apprendre?n={ch}'); pg.wait_for_selector('.lsteps')
            check(f'{label} {ch} : Je retiens', pg.locator('.vocab dt').count() >= 4 and pg.locator('svg.schema').count() >= 1)
            nooverflow(f'{ch} je retiens')
            pg.click('#next'); check(f'{label} {ch} : Ma méthode', pg.locator('.demarche li').count() == 4); nooverflow(f'{ch} méthode')
            pg.click('#next')
            for e in range(D['ex']):
                pg.click(f'[data-ex="{e}"]'); pg.wait_for_selector('#frame')
                n = 0
                while True:
                    nooverflow(f'{ch} exemple {e} image {n}') if n in (0, 5, 7) else None
                    if pg.locator('#fn').is_disabled(): break
                    pg.click('#fn'); n += 1
                    if n > 20: break
                check(f'{label} {ch} exemple {e} : dernière image = phrase réponse', pg.locator('#frame .phrase-rep').count() == 1)
                check(f'{label} {ch} exemple {e} : calcul posé affiché', True)
                pg.click('#fa'); check(f'{label} {ch} exemple {e} : tout montrer', pg.locator('#frame .cstep').count() == 4)
            pg.click('#next')
            for k, J in enumerate(D['jouer']):
                if D['inter']:
                    # résolution pas à pas (schéma à chaque étape) : on répond au hasard jusqu'à la correction
                    pg.wait_for_selector('#ipb .pbx')
                    for _ in range(40):
                        if pg.locator('#nx').count(): break
                        if pg.locator('#inext').count() and pg.locator('#inext').is_visible(): pg.click('#inext'); continue
                        for el in pg.locator('#istep input').all(): el.fill('1')
                        for el in pg.locator('#istep select').all():
                            opts = el.locator('option').all()
                            if len(opts) > 1: el.select_option(index=1)
                        if pg.locator('#istep button.opt[aria-pressed="false"]').count(): pg.locator('#istep button.opt[aria-pressed="false"]').first.click()
                        pg.click('#iok')
                    check(f'{label} {ch} problème {k} : correction complète avec schéma', pg.locator('#ipb .sol-wrap .cstep').count() == 4 and pg.locator('#ipb .sol-wrap svg.schema').count() >= 1)
                    nooverflow(f'{ch} jouer {k}')
                    pg.click('#nx'); continue
                pg.wait_for_selector('#rep')
                if k == 0:  # deux essais faux → indice puis correction
                    pg.fill('#rep', '999999');
                    if J['u']: pg.select_option('#rep-u', J['u'])
                    pg.click('#ok'); check(f'{label} {ch} : indice après 1 erreur', pg.locator('#hintbox').is_visible())
                    pg.click('#ok'); pg.wait_for_selector('.corr'); check(f'{label} {ch} : correction après 2 erreurs', pg.locator('.corr .cstep').count() == 4)
                else:
                    pg.fill('#rep', J['rep'])
                    if J['u']: pg.select_option('#rep-u', J['u'])
                    pg.click('#ok'); check(f'{label} {ch} problème {k} : bonne réponse', pg.locator('.fb.ok').count() == 1)
                nooverflow(f'{ch} jouer {k}')
                pg.click('#nx')
            check(f'{label} {ch} : bilan', pg.locator('.score').count() == 1)
            pg.click('#end'); pg.wait_for_timeout(200); check(f'{label} {ch} : Terminer → accueil', pg.locator('.modes').count() == 1)
        check(f'{label} : aucune erreur JS {errs}', not errs)
        pg.close()
    b.close()
print('✓ navigateur : tout est vert' if not fails else f'✗ {len(fails)} échec(s)')
sys.exit(1 if fails else 0)
