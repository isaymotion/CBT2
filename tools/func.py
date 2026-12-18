import asyncio, sys, subprocess, time, json
from playwright.async_api import async_playwright
async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8766', '--directory', '/home/claude/cbt2'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1); errs = []; R = []
    def ok(name, cond): R.append(('PASS ' if cond else 'FAIL ') + name)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch()
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block', accept_downloads=True)
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
            go = lambda h: pg.evaluate('h => { location.hash = h }', h)
            txt = lambda: pg.evaluate('() => document.getElementById("main").innerText')
            await pg.goto('http://localhost:8766/index.html')
            # flashcards
            await go('#/review/4'); await pg.wait_for_timeout(200)
            await pg.click('.fcard'); ok('card flips', await pg.locator('.rate__b').count() == 4)
            await pg.click('.rate__b--3'); ok('card advances', '2 / ' in await txt())
            await pg.keyboard.press(' '); await pg.keyboard.press('1'); ok('keyboard rate again requeues', '3 / 21' in await txt())
            # quiz full round
            await go('#/quiz/1'); await pg.wait_for_timeout(200)
            for i in range(10):
                await pg.click('.opt >> nth=0'); await pg.click('[data-act="mcq-next"]')
            t = await txt(); ok('quiz result shown', 'right first time' in t)
            await pg.click('[data-act="again"]'); await pg.wait_for_timeout(150); ok('quiz new round', '1 / 10' in await txt())
            # errors drill
            await go('#/errors/drill'); await pg.wait_for_timeout(200)
            await pg.click('.opt >> nth=1'); ok('drill explains', await pg.locator('.why').count() == 1)
            # thought record
            await go('#/record'); await pg.wait_for_timeout(200)
            await pg.click('[data-act="ws-new"]'); await pg.wait_for_timeout(200)
            await pg.fill('#f-event', 'Consultant frowned during my endorsement'); await pg.fill('#f-thoughts', 'I am a terrible resident <b>x</b>')
            await pg.click('[data-act="ws-chip"] >> nth=2')
            await pg.click('text=Done'); await pg.wait_for_timeout(200)
            t = await txt(); ok('record listed and escaped', 'I am a terrible resident <b>x</b>' in t)
            await pg.click('.row__ico'); await pg.wait_for_timeout(200)
            ok('record reloads fields', await pg.input_value('#f-event') == 'Consultant frowned during my endorsement' and await pg.locator('[data-act="ws-chip"][aria-pressed="true"]').count() == 1)
            # arrow
            await go('#/arrow'); await pg.wait_for_timeout(200); await pg.click('[data-act="ws-new"]'); await pg.wait_for_timeout(200)
            await pg.fill('#f-start', 'I will fail'); await pg.fill('#f-belief', 'I am inadequate'); await go('#/arrow'); await pg.wait_for_timeout(200)
            ok('arrow chain listed', 'I am inadequate' in await txt())
            # activation
            await go('#/activate/plan'); await pg.wait_for_timeout(200)
            await pg.fill('#act-value', 'Being a present friend'); await pg.fill('#act-activity', 'Text Ana to have lunch'); await pg.click('[data-act="act-add"]'); await pg.wait_for_timeout(200)
            ok('activity added', 'Text Ana to have lunch' in await txt())
            await pg.click('[data-act="act-done"]'); await pg.wait_for_timeout(150); ok('activity ticked', await pg.locator('[data-act="act-done"][aria-pressed="true"]').count() == 1)
            await go('#/activate/log'); await pg.wait_for_timeout(200)
            await pg.fill('#log-time', '08:30'); await pg.fill('#log-activity', 'Walk'); await pg.click('[data-act="log-add"]'); await pg.wait_for_timeout(200)
            await pg.click('.seg--11 label >> nth=7'); await pg.wait_for_timeout(200)
            t = await txt(); ok('log row + mood saved', 'Walk' in t and await pg.locator('input[name="log-mood"]:checked').get_attribute('value') == '7')
            # ladder
            await go('#/ladder'); await pg.wait_for_timeout(200); await pg.click('[data-act="ws-new"]'); await pg.wait_for_timeout(200)
            await pg.fill('#f-fear', 'Speaking at conference'); await pg.fill('#lad-activity', 'Ask one question'); await pg.click('[data-act="lad-add"]'); await pg.wait_for_timeout(200)
            ok('ladder step added and fear kept', 'Ask one question' in await txt() and await pg.input_value('#f-fear') == 'Speaking at conference')
            await go('#/ladder/safety'); await pg.wait_for_timeout(200); await pg.click('.opt >> nth=0'); ok('safety drill works', await pg.locator('.why').count() == 1)
            # homework
            await go('#/homework'); await pg.wait_for_timeout(200); await pg.click('[data-act="hw"] >> nth=0'); await pg.wait_for_timeout(150)
            ok('homework ticks', '1 of' in await txt())
            # glossary filter + define
            await go('#/glossary'); await pg.wait_for_timeout(200); await pg.fill('#gl-q', 'automatic'); await pg.wait_for_timeout(100)
            vis = await pg.evaluate('() => [...document.querySelectorAll(".gloss__i")].filter(e => !e.hidden).length'); ok('glossary filters (%d)' % vis, 0 < vis < 30)
            await go('#/chapter/4'); await pg.wait_for_timeout(250)
            await pg.click('.term >> nth=0'); ok('term definition opens', await pg.locator('.defpop:not([hidden]) .defpop__d').count() == 1)
            await pg.keyboard.press('Escape')
            ok('jump bar present on phone', await pg.locator('.jump').is_visible())
            await pg.click('.jump summary'); await pg.click('.jump a[data-jump] >> nth=3'); await pg.wait_for_timeout(300)
            ok('jump scrolls', await pg.evaluate('() => window.scrollY') > 300)
            # finder
            await go('#/finder'); await pg.wait_for_timeout(200); await pg.click('[data-k="strand"][data-v="be"]'); await pg.click('[data-k="problem"][data-v="anxiety"]'); await pg.wait_for_timeout(150)
            n = await pg.locator('.row--sm').count(); ok('finder filters (%d)' % n, 0 < n < 30)
            await pg.click('.row--sm >> nth=0'); await pg.wait_for_timeout(200); ok('technique page has Tagalog', await pg.locator('.tl2__tl').count() == 1)
            # search
            await go('#/search/safety behaviors'); await pg.wait_for_timeout(200); ok('search finds content', await pg.locator('.result').count() > 0)
            # backup round trip
            async with pg.expect_download() as dl:
                await pg.evaluate('() => document.getElementById("bk-export").click()')
            path = await (await dl.value).path(); data = json.load(open(path))
            keys = sorted(data['data'].keys()); ok('backup has worksheets ' + ','.join(k for k in keys if k.startswith('ws:')), all(('ws:' + k) in keys for k in ('record', 'arrow', 'act', 'log', 'ladder')) and 'srs' in keys and 'hw' in keys)
            await pg.evaluate('() => { Object.keys(localStorage).forEach(k => localStorage.removeItem(k)) }')
            await pg.set_input_files('#bk-file', path); await pg.wait_for_timeout(1500)
            await go('#/record'); await pg.wait_for_timeout(300); ok('import restores records', 'terrible resident' in await txt())
            await ctx.close()
            # desktop: side list
            ctx = await b.new_context(viewport={'width': 1440, 'height': 900}, service_workers='block'); pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto('http://localhost:8766/index.html#/chapter/8'); await pg.wait_for_timeout(300)
            ok('side list shown, bar hidden on desktop', await pg.locator('.jumpnav--side').is_visible() and not await pg.locator('.jump').is_visible())
            await pg.mouse.wheel(0, 3000); await pg.wait_for_timeout(300)
            ok('scroll-spy moves', await pg.evaluate('() => { var a=[...document.querySelectorAll(".jumpnav--side a")]; return a.findIndex(x=>x.classList.contains("is-current")) }') > 0)
            w = await pg.evaluate('() => document.querySelector(".readcol").getBoundingClientRect().width'); ok('reading column width %d' % w, w >= 480)
            await pg.screenshot(path='/home/claude/work/shots/desk_ch8_scrolled.png')
            await ctx.close(); await b.close()
    finally:
        srv.terminate()
    print('\n'.join(R)); print('PAGE ERRORS:', errs)
asyncio.run(main())
