# Tests navigateur de S'entraîner : python3 tests/e2e_train.py  (site servi sur URL, par défaut http://localhost:8765/)
# Pour chaque chapitre (0 à 6) et chaque niveau (1 à 3) : une série de 3 problèmes résolus en entier, étape par étape
# (schéma, cases, informations utiles, comptage, expression, lettres, calculs, phrase, choix, tableau), avec les bonnes réponses ;
# une série avec des erreurs (2 essais puis correction) ; le mode « réponse seule » ; le chrono ; le bilan, « rejouer mes erreurs » ;
# le niveau automatique ; mobile sans débordement ; aucune erreur JavaScript.
import os, sys
from playwright.sync_api import sync_playwright

URL = os.environ.get('URL', 'http://localhost:8765/')
fails = []
def check(name, cond):
    if not cond: fails.append(name); print('✗', name)

SIGN = {'add': 'add', 'sub': 'sub', 'mul': 'mul', 'div': 'div', 'divd': 'div'}

def answer_step(pg, P, good=True):
    """Remplit l'étape affichée avec les bonnes réponses (good) ou de mauvaises."""
    st = pg.locator('#istep')
    if st.locator('.sopt').count():
        t = P['schema']['t'] if good else ('cmp' if P['schema']['t'] != 'cmp' else 'pt')
        st.locator(f'.sopt[data-t="{t}"]').click()
    elif st.locator('.slots select').count():
        slots = pg.evaluate("(() => { const P = globalThis.__pb; return globalThis.__pbTools.slotsOf(P.schema).map((s) => s.attendu); })()")
        for k, s in enumerate(st.locator('.slots select').all()):
            s.select_option(value=slots[k] if good else '?')
    elif st.locator('.infos').count():
        for k, x in enumerate(P['infosChoix']):
            want = x['utile'] if good else (not x['utile'])
            btn = st.locator(f'.infos .opt[data-k="{k}"]')
            if (btn.get_attribute('aria-pressed') == 'true') != want: btn.click()
    elif st.locator('.choice').count():
        k = P['choix']['bonne'] if good else (P['choix']['bonne'] + 1) % len(P['choix']['options'])
        st.locator(f'.choice[data-k="{k}"]').click()
    elif st.locator('.clines').count():
        rows = pg.evaluate("globalThis.__pb.calculs.map((c) => { const L = globalThis.__pbTools.calcLine(c); return [c[0], c[1], c[2], globalThis.__pbTools.fmt(L.val), String(L.reste || '')]; })")
        for k, (op, a, b, r, rr) in enumerate(rows):
            row = st.locator(f'.cline[data-k="{k}"]')
            row.locator('.ca').fill(a); row.locator('.cop').select_option(SIGN[op]); row.locator('.cb').fill(b); row.locator('.cr').fill(r if good else '1')
            if row.locator('.crr').count(): row.locator('.crr').fill(rr)
    elif st.locator('#irep').count():
        st.locator('#irep').fill(P['rep'] if good else '99999')
        if st.locator('#irep-u').count(): st.locator('#irep-u').select_option(P['u'])
    elif st.locator('.tcomp input').count():
        for x in st.locator('.tcomp input').all():
            k = x.get_attribute('data-k')
            x.fill(str(P['tableau']['total']) if k == 'tot' else (P['tableau']['cases'][int(k)]['rep'] if good else '1'))
    elif st.locator('.slots input').count():
        vals = P.get('comptes') and [str(c['n']) for c in P['comptes']] or [x['v'] for x in P['lettres']]
        for k, x in enumerate(st.locator('.slots input').all()): x.fill(vals[k] if good else '0')
    pg.click('#iok')

def solve(pg, good=True, label=''):
    for _ in range(12):
        P = pg.evaluate('globalThis.__pb')
        answer_step(pg, P, good)
        if not good and pg.locator('#ihb').is_visible() and pg.locator('#iok').is_enabled():
            answer_step(pg, P, False)  # 2e essai faux
        if pg.locator('#iend .corr, #iend .sol-wrap').count(): return True
        if pg.locator('#inext').count(): pg.click('#inext')
        else: return False
    return False

import traceback
with sync_playwright() as p:
    b = p.chromium.launch()
    for vw, vh, label in [(1366, 900, 'ordinateur'), (375, 740, 'mobile')]:
        pg = b.new_page(viewport={'width': vw, 'height': vh})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.goto(URL + '#entrainer'); pg.wait_for_selector('#go')
        chs = range(7) if label == 'ordinateur' else [0, 4, 5]
        for ch in chs:
            for niv in ([1, 2, 3] if label == 'ordinateur' else [2]):
                pg.evaluate(f"localStorage.setItem('cm2-reso-pb-v1', JSON.stringify({{ prefs: {{ trainPb: {{ chs: ['{ch}'], niv: {niv}, mode: 'complet', count: 3, chrono: 0 }} }} }}))")
                pg.goto(URL + '#entrainer'); pg.reload(); pg.wait_for_selector('#go'); pg.click('#go')
                for k in range(3):
                    pg.wait_for_selector('#istep', timeout=8000)
                    if k == 0 and pg.evaluate('document.documentElement.scrollWidth') > vw + 1: check(f'{label} ch{ch} niv{niv} : débordement horizontal', False)
                    done = solve(pg, True)
                    check(f'{label} ch{ch} niv{niv} pb{k} : résolu jusqu’au bout', done)
                    check(f'{label} ch{ch} niv{niv} pb{k} : « Bravo » ({pg.evaluate("globalThis.__pb.type")})', pg.locator('#istep .fb.ok').count() == 1 and 'Bravo' in pg.locator('#istep .fb').last.inner_text())
                    pg.click('#nx')
                try: pg.wait_for_selector('.score', timeout=8000)
                except Exception: pg.screenshot(path='/tmp/fail.png', full_page=True); print('BLOQUÉ', label, ch, niv, pg.evaluate('globalThis.__pb.type'), pg.locator('main').inner_text()[:600]); raise
                check(f'{label} ch{ch} niv{niv} : bilan 3/3', pg.locator('.score').inner_text().startswith('3'))
        # erreurs : 2 essais faux à chaque étape → corrections, puis « rejouer mes erreurs »
        for ch in ([0, 2, 4, 5, 6] if label == 'ordinateur' else [1]):
            pg.evaluate(f"localStorage.setItem('cm2-reso-pb-v1', JSON.stringify({{ prefs: {{ trainPb: {{ chs: ['{ch}'], niv: 2, mode: 'complet', count: 3, chrono: 0 }} }} }}))")
            pg.goto(URL + '#entrainer'); pg.reload(); pg.wait_for_selector('#go'); pg.click('#go')
            pg.wait_for_selector('#istep'); solve(pg, False)
            check(f'{label} ch{ch} : correction complète après les erreurs', pg.locator('#iend .corr .cstep').count() >= 3)
            pg.click('#quit'); pg.wait_for_selector('.score'); check(f'{label} ch{ch} : bouton rejouer mes erreurs', pg.locator('#redo').count() == 1)
            pg.click('#redo'); pg.wait_for_selector('#istep'); check(f'{label} ch{ch} : rejouer', pg.locator('#istep').count() == 1)
        # réponse seule + chrono
        pg.evaluate("localStorage.setItem('cm2-reso-pb-v1', JSON.stringify({ prefs: { trainPb: { chs: ['0','1','2','3','4','5','6'], niv: 'auto', mode: 'reponse', count: 10, chrono: 3 } } }))")
        pg.goto(URL + '#entrainer'); pg.reload(); pg.wait_for_selector('#go'); pg.click('#go')
        for k in range(10):
            pg.wait_for_selector('#istep'); check(f'{label} réponse seule : une seule étape', pg.locator('.ipath li').count() == 1)
            check(f'{label} chrono affiché', pg.locator('#ttxt').count() == 1)
            solve(pg, True); pg.click('#nx')
        pg.wait_for_selector('.score'); check(f'{label} : bilan 10/10', pg.locator('.score').inner_text().startswith('10'))
        pg.evaluate("localStorage.setItem('cm2-reso-pb-v1', JSON.stringify({ prefs: { trainPb: { chs: ['0'], niv: 'auto', mode: 'reponse', count: 3, chrono: 0 } } }))")
        pg.goto(URL + '#entrainer'); pg.reload(); pg.wait_for_selector('#go'); pg.click('#go')
        for k in range(3): pg.wait_for_selector('#istep'); solve(pg, True); pg.click('#nx')
        pg.wait_for_selector('.score'); check(f'{label} : niveau automatique monté (≥ 80 %)', 'chapitre 0 → niveau 2' in pg.locator('main').inner_text())
        check(f'{label} : aucune erreur JS {errs[:3]}', not errs)
        pg.close()
    b.close()
print('✓ S’entraîner : tout est vert' if not fails else f'✗ {len(fails)} échec(s)')
sys.exit(1 if fails else 0)
