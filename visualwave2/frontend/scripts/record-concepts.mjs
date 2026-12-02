import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {TOPICS_BY_LANGUAGE} from '../src/data/conceptTopics.js';

// This standalone build process records only repository-authored models. Browser timers are unchanged.
const clock=globalThis.setTimeout, library={};
try {
    globalThis.setTimeout=fn=>{queueMicrotask(fn);return 0;};
    for(const [lang,topics] of Object.entries(TOPICS_BY_LANGUAGE)){
        library[lang]={};
        for(const topic of topics){
            if(topic.simulate) continue;
            const frames=[], initial=[];
            const recorder=new Proxy({}, {get:(_,op)=>(...args)=>(frames.at(-1)?.calls||initial).push([op,...structuredClone(args)])});
            await topic.play(recorder, ({title,explanation})=>frames.push({title,explanation,calls:frames.length?[]:initial}));
            assert.ok(frames.length && frames.every(f=>f.title&&f.explanation),`${lang}/${topic.id}`);
            library[lang][topic.id]=frames;
        }
    }
} finally {globalThis.setTimeout=clock;}
await writeFile(new URL('../src/data/conceptFrames.generated.json',import.meta.url),JSON.stringify(library));
console.log(`Recorded ${Object.values(library).reduce((n,g)=>n+Object.keys(g).length,0)} seekable concept models.`);
