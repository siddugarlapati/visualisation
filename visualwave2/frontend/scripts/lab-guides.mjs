import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { loadPyodide } from 'pyodide';
import Pico from '../node_modules/picoc-web/picoc.mjs';
import { lessons } from '../src/lab/lessons.js';
import { stories } from '../src/lab/stories.js';
import { withContext } from '../src/lab/walkthrough.js';
import { TOPICS_BY_LANGUAGE } from '../src/data/conceptTopics.js';
import { drawCalls } from '../src/engine/visualCalls.js';
import { instrumentC } from '../src/lab/cTrace.js';
import { runC } from '../src/lab/cRuntime.js';

// Only repository-authored examples run at build time. Editor input runs in the browser sandbox.
const py = await loadPyodide();
py.runPython(await readFile(new URL('../src/lab/trace.py', import.meta.url), 'utf8'));
const python = py.globals.get('visualwave_run');
const guides = {};
for (const [lang, topics] of Object.entries(lessons)) {
    guides[lang] = {};
    for (const topic of topics) {
        const result = lang === 'c' ? await runC(Pico, instrumentC(topic.code), topic.input)
            : JSON.parse(await python(topic.code, topic.input));
        const label = `${lang}/${topic.id}`;
        assert.ifError(result.error && Error(`${label}: ${result.error}`));
        assert.equal(result.output.trimEnd(), topic.expected, label);
        const lines = topic.code.split('\n');
        assert.ok(['question','answer','experiment'].every(k=>stories[lang][topic.id]?.[k]), `Missing story: ${label}`);
        const frames = withContext(result.steps).flatMap(s => {
            const [instruction,caption] = lines[s.line - 1].trim().split(lang === 'c' ? /\s+\/\/\s+/ : /\s+#\s+/);
            if (!caption && !s.printed) return [];
            return [{...s, instruction, caption:caption || 'Read what the program just sent to the screen.'}];
        });
        assert.ok(frames.length, `Missing guide: ${label}`);
        assert.equal(frames.at(-1).output,result.output, `Guide missed output: ${label}`);
        guides[lang][topic.id] = frames;
    }
}
for (const lang of ['python','c']) {
    const [save,add,print] = guides[lang].variables;
    assert.deepEqual([save.cells.coins,add.before.cells.coins,add.cells.coins,add.printed,print.printed],['2','2','5','','5\n']);
    assert.equal(print.before.cells.coins,print.cells.coins);
    assert.notEqual(guides[lang].recursion[0].call,guides[lang].recursion[1].call,'Each recursive helper has its own values');
}
assert.match(guides.c.c_pointers.at(-1).instruction,/^printf/, 'Attribute output to the printing instruction');
assert.deepEqual(guides.c.strings[1].items.name,['P','a','m','\\0']);
assert.equal((await runC(Pico, instrumentC('int main(void){int n=0; while(n<4) n++; printf("%d",n); return 0;}'), '')).output, '4');
assert.ok(JSON.parse(await python('while True:\n    pass', '')).error.includes('240'));
const hostStatus = process.exitCode;
assert.ok((await runC(Pico,instrumentC('int main(void){ int x = ; }'),'')).error);
process.exitCode = hostStatus; // Emscripten propagates the intentionally failing C sample's exit status to Node.
const drawn = []; drawCalls({spawnPoint:(...a)=>drawn.push(a)}, "viz.spawnPoint('point', -2, 3, 0);");
assert.deepEqual(drawn,[['point',-2,3,0]]);
assert.throws(()=>drawCalls({},'unexpected();'));
guides.models = Object.fromEntries([['python','python'],['c','c_lang']].map(([k,old])=>[k,TOPICS_BY_LANGUAGE[old].map(t=>t.id)]));
await writeFile(new URL('../src/lab/guides.generated.json', import.meta.url), JSON.stringify(guides));
for (const [pkg, files] of Object.entries({pyodide:['pyodide.js','pyodide.asm.js','pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json'], 'picoc-web':['picoc.mjs','LICENSE']})) {
    const {version} = JSON.parse(await readFile(new URL(`../node_modules/${pkg}/package.json`, import.meta.url)));
    const dest = new URL(`../public/lab-runtime/${pkg}-${version}/`, import.meta.url);
    await mkdir(dest, {recursive:true});
    for (const file of files) await copyFile(new URL(`../node_modules/${pkg}/${file}`, import.meta.url), new URL(file, dest));
}
console.log(`Checked ${lessons.python.length} Python and ${lessons.c.length} C examples and generated their guided scenes.`);
