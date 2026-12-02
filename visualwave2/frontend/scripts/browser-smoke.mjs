import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

const server = await preview({preview:{host:'127.0.0.1',port:0}});
let browser;
try {
    browser = await chromium.launch({channel:'chrome', executablePath:process.env.CHROME_BIN || undefined, args:['--enable-unsafe-swiftshader']});
    const page = await browser.newPage({baseURL:`http://127.0.0.1:${server.httpServer.address().port}`,reducedMotion:'reduce'});
    const errors = []; page.on('pageerror',e=>errors.push(`${page.url()} ${e.stack || e.message}`));
    // Exercise the API path independently of language packs installed on the test machine.
    await page.addInitScript(()=>Object.defineProperty(globalThis,'Translator',{configurable:true,value:undefined}));
    await page.route('**/api/problems',r=>r.fulfill({json:[]})); // Browsing the catalog should also work with no problems loaded.
    const writes = []; page.on('request',r=>{if (r.method()==='POST') writes.push(r.url());});
    await page.goto('/'); await page.getByRole('link',{name:'Try your first lesson'}).click();
    const guide = page.getByRole('region',{name:'Walk through it',exact:true});
    const answer = page.getByRole('region',{name:'Why it works',exact:true});
    for (const name of ['The question','Walk through it','Why it works']) {
        const h = page.getByRole('heading',{name,exact:true}); await h.waitFor();
        const box = await h.boundingBox(); assert.ok(box.y>=64 && box.y+box.height<page.viewportSize().height,`${name} should be in view on desktop`);
    }
    await guide.locator('canvas').waitFor();
    assert.equal((await answer.locator('.program-output').innerText()).trim(),'5');
    assert.match(await guide.locator('.scene-notes .program-output').innerText(),/Nothing printed/);
    assert.ok(await guide.getByRole('button',{name:'Previous step'}).isDisabled());
    await page.getByRole('heading',{name:'Remember coins'}).waitFor();
    await page.getByRole('button',{name:'Next step',exact:true}).click();
    assert.match(await page.locator('.scene-notes').innerText(),/Two plus three is five/);
    assert.match(await page.locator('.change-list').textContent(),/Before: 2 → After: 5/);
    await page.getByRole('button',{name:'Next step',exact:true}).click();
    assert.equal((await page.locator('.scene-notes .program-output').innerText()).trim(),'5');
    await page.getByRole('button',{name:'Previous step'}).click();
    assert.match(await page.locator('.scene-notes .program-output').innerText(),/Nothing printed/);
    await page.getByRole('button',{name:'Next step',exact:true}).click();
    assert.ok(await guide.getByRole('button',{name:'Next step'}).isDisabled());
    assert.match(await answer.innerText(),/Printing showed the count without changing it/);
    await page.getByRole('button',{name:'Try it in the editor'}).click();
    const source = page.getByRole('textbox',{name:'Source code',exact:true});
    assert.ok(!(await source.inputValue()).includes(' is five'));
    assert.equal(await guide.locator('.step-count').innerText(),'Step 3 of 3');
    for (const [lang,program] of [['python','x = int(input())\nprint(x * 3)'],['c','#include <stdio.h>\nint main(void){int x=0; scanf("%d",&x); int *p=&x; *p *= 3; printf("%d",x); return 0;}']]) {
        await page.goto(`/programming/${lang}/variables`);
        await page.getByText('Write & run code',{exact:true}).click();
        await source.fill(program); await page.getByLabel('Program input').fill('9');
        await page.getByRole('button',{name:'Run & animate'}).click();
        await page.locator('#recorded-run .scene-notes, .lab-error').first().waitFor();
        assert.deepEqual(await page.locator('.lab-error').allTextContents(),[]);
        const run = page.getByRole('region',{name:'Your recorded run'});
        await run.getByText('Playback controls and all values',{exact:true}).click();
        await run.getByRole('slider').focus(); await page.keyboard.press('End');
        assert.equal((await run.locator('.scene-notes .program-output').innerText()).trim(),'27');
        assert.equal(await guide.locator('.step-count').innerText(),'Step 1 of 3');
        assert.equal((await answer.locator('.program-output').innerText()).trim(),'5');
        await source.fill(lang==='python' ? 'if :' : 'int main(void){ int x = ; }');
        await page.getByRole('button',{name:'Run & animate'}).click(); await page.getByRole('alert').waitFor();
        assert.match(await page.getByRole('alert').innerText(),/syntax|line/i);
    }
    assert.deepEqual(writes,[], 'Editor code must not be POSTed');
    await page.goto('/programming/c/c_pointers/model');
    await page.getByRole('button',{name:'Start model'}).click();
    await page.locator('canvas').waitFor();
    await page.getByText('int x = 42 at address 0x100',{exact:true}).waitFor();
    await page.getByRole('link',{name:'Back',exact:true}).click(); await page.waitForURL('**/programming/c/c_pointers');
    await page.setViewportSize({width:375,height:740}); await page.goto('/programming');
    await page.getByRole('searchbox').fill('pointers'); assert.ok(await page.locator('.course-card li a').count()>0);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.getByRole('button',{name:'Studios',exact:true}).click(); await page.keyboard.press('Escape');
    assert.equal(await page.getByRole('button',{name:'Studios',exact:true}).getAttribute('aria-expanded'),'false');
    await page.goto('/programming/c/c_pointers');
    await page.getByRole('link',{name:'3. Why it works'}).click(); await page.waitForURL('**/c_pointers#why-it-works');
    const jumps = await page.getByRole('navigation',{name:'On this lesson page'}).boundingBox();
    const why = await answer.getByRole('heading',{name:'Why it works'}).boundingBox();
    assert.ok(jumps.y>=63 && why.y>=jumps.y+jumps.height && why.y<740,'Mobile jumps and their target should stay in view');
    await page.getByRole('link',{name:'2. Walkthrough'}).click();
    await page.getByRole('button',{name:'Next step',exact:true}).click();
    assert.match(await page.locator('.scene-notes').innerText(),/Follow the arrow from address to reach coins/);
    const heading = await guide.locator('.stop-title').boundingBox();
    assert.ok(heading.y>=64 && heading.y+heading.height<740,'Next step should put the explanation in view below the fixed navigation');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.locator('.lesson-footer a').last().click(); await page.getByRole('heading',{level:1,name:'Pointer arithmetic'}).waitFor();
    const nextTitle = await page.getByRole('heading',{level:1}).boundingBox(); assert.ok(nextTitle.y>=64 && nextTitle.y<740);
    await page.goto('/dsa-visualiser'); await page.getByRole('link',{name:/Stack.*plate/}).click();
    await page.getByLabel('Value',{exact:true}).fill('9');await page.getByRole('button',{name:'Push',exact:true}).click();await page.getByRole('button',{name:'Go to completed state'}).click();
    await page.getByRole('button',{name:'Peek',exact:true}).click();await page.getByRole('button',{name:'Go to completed state'}).click();assert.match(await answer.innerText(),/Peek returned 9/);
    await page.goto('/dsa-visualiser/bubble_sort');await page.getByLabel('Starting values').fill('4, 1, 3');await page.getByRole('button',{name:'Run algorithm'}).click();await page.getByRole('button',{name:'Pause',exact:true}).click();await page.getByRole('button',{name:'Next step',exact:true}).click();await page.getByRole('button',{name:'Next step',exact:true}).click();assert.match(await page.locator('.movie-events').innerText(),/1, 4, 3/);await page.getByRole('button',{name:'Previous',exact:true}).click();assert.match(await page.locator('.movie-events').innerText(),/4, 1, 3/);await page.getByRole('button',{name:'Replay this phase'}).click();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.getByLabel('Playback speed').selectOption('5');await page.getByRole('button',{name:'Expand playground'}).click();await page.getByRole('button',{name:'Exit fullscreen'}).click();await page.getByRole('button',{name:'Reset scene'}).click();assert.match(await page.locator('.movie-events').innerText(),/Scene cleared/);
    assert.equal(await page.getByLabel('Playback speed').inputValue(),'5');
    await page.goto('/dsa-visualiser/array');await page.getByLabel('Starting values').fill('42');await page.getByRole('button',{name:'Create',exact:true}).click();await page.getByRole('button',{name:'Go to completed state'}).click();
    const classicCanvas=page.locator('.classic-screen canvas');await classicCanvas.scrollIntoViewIfNeeded();const area=await classicCanvas.boundingBox();
    await classicCanvas.click({position:{x:area.width/2,y:area.height*.585}});await page.locator('.bench-detail').waitFor();assert.match(await page.locator('.bench-detail').innerText(),/Selected: 42/);
    await page.goto('/concept-visualiser/cpp');
    await page.getByRole('heading',{name:'C++ experiments'}).waitFor();
    const cards=await page.locator('.atlas-card').evaluateAll(els=>els.map(el=>el.getAttribute('href')));assert.equal(cards.length,8);
    for(const path of cards){await page.goto(path);await page.locator('.bench-view canvas').waitFor();await page.locator('.experiment-options button').last().click();await page.locator('.step-rail button').last().click();await page.getByRole('button',{name:'Previous',exact:true}).click();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
    await page.goto('/concept-visualiser/cpp/cpp_move_semantics');await page.getByRole('button',{name:'Next step',exact:true}).click();
    assert.match(await page.locator('.bench-lanes>div').first().innerText(),/Empty/);await page.getByRole('button',{name:'Copy the buffer'}).click();await page.getByRole('button',{name:'Next step',exact:true}).click();assert.equal(await page.locator('.bench-lanes button').count(),2);
    await page.goto('/nlp-visualiser');await page.getByRole('button',{name:'An idiom',exact:true}).click();await page.getByRole('button',{name:'Step 3: Split into tokens'}).click();
    await page.locator('.bench-lanes button').filter({hasText:'cats'}).click();assert.match(await page.locator('.word-inspector').innerText(),/gatos/);
    await page.getByRole('button',{name:'Next step',exact:true}).click();await page.getByRole('button',{name:'Previous',exact:true}).click();assert.match(await page.locator('.walk-title').innerText(),/Step 3 of 6/);
    await page.route('**/api/nlp-generate',r=>r.fulfill({json:{metadata:{translated_text:'Hola, hola.'}}}));await page.getByLabel('Your sentence').fill('Hello, HELLO.');await page.getByRole('button',{name:'Analyze sentence'}).click();await page.getByText('Hola, hola.',{exact:true}).first().waitFor();await page.getByRole('button',{name:'Step 3: Split into tokens'}).click();assert.equal(await page.locator('.bench-lanes button').filter({hasText:/^hello$/}).count(),2);
    await page.route('**/api/nlp-generate',r=>r.fulfill({status:429,json:{detail:'Translation rate limit reached.'}}));await page.getByLabel('Your sentence').fill('A blue door.');await page.getByRole('button',{name:'Analyze sentence'}).click();await page.getByRole('alert').waitFor();await page.getByText('Compare your own wording',{exact:true}).click();await page.getByLabel('Your Spanish version').fill('Una puerta azul.');await page.getByRole('button',{name:'Compare wording'}).click();await page.getByRole('button',{name:'Step 6: Translate in context'}).click();assert.match(await page.locator('.before-after').innerText(),/Una puerta azul/);await page.getByText('Spanish · Learner-provided',{exact:true}).waitFor();
    await page.goto('/ml-visualiser');await page.getByRole('link',{name:/Fit a prediction line/}).click();await page.getByRole('button',{name:'Step 3: Fit the line'}).click();await page.locator('.plot-view line').first().waitFor();
    await page.goto('/ml-visualiser/generated');await page.route('**/api/ml-generate',r=>r.fulfill({status:502,json:{detail:'No complete guide was returned.'}}));await page.getByRole('button',{name:'Generate guide',exact:true}).click();await page.getByRole('alert').waitFor();assert.equal(await page.getByRole('region',{name:'Walk through it'}).count(),0);
    await page.route('**/api/ml-generate',r=>r.fulfill({json:{steps:[{step:1,explanation:'Draw the measured axes.',code:'viz.spawnAxes(-4,4,-4,4);'}]}}));await page.getByRole('button',{name:'Retry guide'}).click();await page.getByRole('region',{name:'Walk through it'}).waitFor();await page.locator('canvas').first().waitFor();
    await page.goto('/leetcode-visualiser');await page.getByRole('button',{name:'Try Two Sum locally'}).click();await page.getByLabel('Number tiles').fill('3,3');await page.getByLabel('Target',{exact:true}).fill('6');await page.getByRole('button',{name:'Use these tiles'}).click();assert.match(await page.locator('.atlas-aside output').innerText(),/Positions 0 and 1/);
    await page.goto('/architecture-builder');await page.getByRole('button',{name:'Load shop example'}).click();await page.getByRole('button',{name:'Trace Shop API to Products'}).click();assert.match(await page.getByRole('status').innerText(),/Shop API → Products/);
    await page.goto('/tech-stacks');await page.getByRole('link',{name:/MERN Stack/}).click();await page.getByRole('button',{name:'Express',exact:true}).click();assert.equal(await page.getByRole('button',{name:'Express',exact:true}).getAttribute('aria-pressed'),'true');await page.getByRole('button',{name:'Step 5: Return the stored price'}).click();assert.match(await page.locator('.movie-events').innerText(),/MongoDB → Express · price: 12/);
    for (const route of ['dsa-visualiser','leetcode-visualiser','ml-visualiser','nlp-visualiser','concept-visualiser','tech-stacks','architecture-builder','about']) {
        await page.goto('/'+route); await page.locator('h1,h2').first().waitFor({timeout:8000});
        assert.equal(await page.getByText('This studio could not load.',{exact:false}).count(),0,route);
    }
    assert.deepEqual(errors,[]); console.log('Production routes, mobile navigation, 3D lessons and both edited-code runtimes passed.');
} finally { await browser?.close(); await server.close(); }
