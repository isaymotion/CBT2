import asyncio, sys, subprocess, time, json
from playwright.async_api import async_playwright
ROUTES = ['#/', '#/chapters', '#/chapter/1', '#/chapter/4', '#/chapter/8', '#/review', '#/review/4', '#/quiz', '#/quiz/4', '#/highyield', '#/glossary', '#/finder', '#/errors', '#/errors/drill', '#/record', '#/arrow', '#/activate', '#/activate/plan', '#/activate/log', '#/ladder', '#/ladder/safety', '#/ladder/types', '#/homework', '#/tagalog', '#/tagalog/4', '#/tagalog/10', '#/tagalog/9', '#/chapter/2', '#/chapter/10', '#/goals', '#/goals/drill', '#/goals/mine', '#/practice', '#/practice/sitting-meditation', '#/practice/pmr', '#/practice/anger-meditation', '#/practice/mindful-walking', '#/practice/myths', '#/ontask', '#/ontask/list', '#/ontask/focus', '#/anger', '#/anger/shoulds', '#/anger/mine', '#/vignettes', '#/vignettes/all', '#/vignettes/9', '#/selfcare', '#/selfcare/sleep', '#/selfcare/gratitude', '#/plan', '#/about', '#/whats-new', '#/search/anxiety']
async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8765', '--directory', '/home/claude/cbt2'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    errs = []
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch()
            for (w, h, name) in [(390, 844, 'phone'), (1440, 900, 'desk')]:
                ctx = await b.new_context(viewport={'width': w, 'height': h}, service_workers='block')
                pg = await ctx.new_page()
                pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
                pg.on('console', lambda m: errs.append('CONSOLE ' + m.text) if m.type == 'error' else None)
                await pg.goto('http://localhost:8765/index.html')
                for r in ROUTES:
                    await pg.evaluate('h => { location.hash = h }', r)
                    await pg.wait_for_timeout(150)
                    info = await pg.evaluate('() => ({t: document.querySelector("#main h1") ? document.querySelector("#main h1").textContent : "", len: document.getElementById("main").innerText.length, over: document.documentElement.scrollWidth - window.innerWidth, undef: /undefined|NaN|\\[object/.test(document.getElementById("main").innerText)})')
                    flag = ' <-- CHECK' if info['over'] > 1 or info['undef'] or info['len'] < 80 else ''
                    print(name, r, '|', info['t'][:40], '| len', info['len'], '| overflow', info['over'], flag)
                    if r in sys.argv[1:] or (len(sys.argv) > 1 and sys.argv[1] == 'shots' and r in ('#/', '#/chapter/4', '#/finder', '#/errors/drill', '#/activate/log', '#/record', '#/tagalog/4', '#/review/4')):
                        await pg.screenshot(path='/home/claude/work/shots/%s_%s.png' % (name, r.replace('#/', '').replace('/', '_') or 'home'))
                await ctx.close()
            await b.close()
    finally:
        srv.terminate()
    print('ERRORS:', json.dumps(errs[:20], indent=1))
asyncio.run(main())
