# Tests navigateur des BEX (espace enseignant, mot de passe de test : MDP=…) sur les 70 exercices :
# 140 pages A4 paysage (recto + verso) ; recto : rien ne déborde, texte jamais sous 14 pt (légendes des cadres comprises) ;
# verso : la correction tient à un zoom de ×4 à ×1 (jamais sous ×1), écriture en cursive Playwrite FR Moderne posée sur
# les lignes, titre rouge ; PDF réel (impression) : 140 pages ; documents ≥ 150 ppp ; liste des versos qui ne tiennent pas ; 0 erreur JS.
import os, sys, subprocess
from playwright.sync_api import sync_playwright
URL = 'http://localhost:8765/'
MDP = os.environ.get('MDP')
if not MDP: print('MDP=… python3 tests/e2e_bex.py'); sys.exit(2)
fails, errs = [], []
def t(nom, ok):
    if not ok: fails.append(nom); print('✗', nom)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1400, 'height': 1000})
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL + '#prof'); pg.fill('#pw', MDP); pg.click('#pgo'); pg.wait_for_selector('#plock')
    pg.click('#pclear'); pg.fill('#pnums', 'ch0 ch1 ch2 ch3 ch4 ch5 ch6'); pg.click('#psel button'); pg.click('#pprint'); pg.wait_for_selector('#xpaper')
    t('fiche portrait : sans correction', pg.locator('#xpaper .bverso, #xpaper .corr').count() == 0)
    pg.click('[data-g="layout"][data-v="bex"]'); pg.wait_for_selector('#xpaper.bex[data-ready="1"]'); pg.wait_for_timeout(2500)
    t('BEX : 70 rectos et 70 versos, en alternance', pg.locator('.brecto').count() == 70 and pg.locator('.bverso').count() == 70 and pg.evaluate("[...document.querySelectorAll('.bsheet')].every((s, k) => s.classList.contains(k % 2 ? 'bverso' : 'brecto'))"))
    over = pg.evaluate("JSON.parse(document.getElementById('xpaper').dataset.over)")
    t(f'aucun recto ne déborde {over["recto"]}', not over['recto'])
    t(f'tous les versos tiennent (versos trop longs : {over["verso"]})', not over['verso'])
    pg.evaluate("document.getElementById('xpaper').style.zoom = ''")
    info = pg.evaluate("""() => [...document.querySelectorAll('.bsheet')].map((s) => {
      const r = s.getBoundingClientRect(); let min = 99;
      if (s.classList.contains('brecto')) { const w = document.createTreeWalker(s.querySelector('.bbody'), NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode; if (!n.textContent.trim()) continue; min = Math.min(min, parseFloat(getComputedStyle(n.parentElement).fontSize)); } }
      const body = s.querySelector('.bbody');
      const tx = s.querySelector('.bsvg text.bl');
      const im = s.querySelector('img.docimg'); const ppp = im ? im.naturalWidth / (im.getBoundingClientRect().width / 96) : 999;
      return { ppp, img: !!im, imgOk: im ? im.complete && im.naturalWidth > 0 : true, n: s.dataset.n || s.dataset.c, recto: s.classList.contains('brecto'), w: r.width, h: r.height, min, over: body ? body.scrollHeight > body.clientHeight + 1 : false,
        z: Number(s.dataset.z || 0), font: tx ? getComputedStyle(tx).fontFamily : '', red: !!s.querySelector('.bsvg text[fill="#c62828"]') }; })""")
    MM = 96 / 25.4
    for s in info:
        nm = f'{"recto" if s["recto"] else "verso"} {s["n"]}'
        t(f'{nm} : A4 paysage', abs(s['w'] - 297 * MM) < 2 and abs(s['h'] - 209 * MM) < 2)
        if s['recto']:
            t(f'{nm} : rien ne déborde', not s['over'])
            t(f'{nm} : texte ≥ 14 pt ({s["min"] * 0.75:.1f} pt)', s['min'] >= 14 / 0.75 - 0.05)
            if s['img']: t(f'{nm} : document net, ≥ 149 ppp ({s["ppp"]:.0f})', s['imgOk'] and s['ppp'] >= 149)
        else:
            t(f'{nm} : zoom entre ×1 et ×4 (×{s["z"]})', 1 <= s['z'] <= 4)
            t(f'{nm} : cursive Playwrite FR Moderne', 'Playwrite FR Moderne' in s['font'])
            t(f'{nm} : titre en rouge', s['red'])
    zs = [s['z'] for s in info if not s['recto']]
    print('zooms des versos :', sorted(zs))
    t('cursive chargée', pg.evaluate("document.fonts.check('300 20px \"Playwrite FR Moderne\"')"))
    # ── vrai PDF (impression) : 140 pages A4 paysage ──
    pg.emulate_media(media='print')
    pdf = '/tmp/bex-tout.pdf'; pg.pdf(path=pdf, prefer_css_page_size=True, print_background=False)
    out = subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout
    pages = int([l for l in out.splitlines() if l.startswith('Pages')][0].split()[-1])
    t(f'PDF : 140 pages ({pages})', pages == 140)
    ps = [float(x) for x in [l for l in out.splitlines() if l.startswith('Page size')][0].split(':')[1].split('pts')[0].split(' x ')]
    t(f'PDF : A4 paysage ({ps})', abs(ps[0] - 841.9) < 2 and abs(ps[1] - 595.3) < 2)
    b.close()
t('aucune erreur JavaScript', not errs)
if errs: print(errs[:5])
print(f'{"✓" if not fails else "✗"} BEX : {len(fails)} échec(s) (70 exercices, 140 pages)')
sys.exit(1 if fails else 0)
