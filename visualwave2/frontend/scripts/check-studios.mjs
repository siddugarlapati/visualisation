import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {cppTopics} from '../src/data/topics/topics_cpp.js';
import {examples,analyzeSentence,sentenceSteps} from '../src/data/sentenceModel.js';
import {twoSum,regressionSteps,clusterSteps} from '../src/data/practiceModels.js';

const programs=[];
for(const t of cppTopics)for(const choice of t.choices){const d=t.simulate(choice);programs.push(d);
    for(const s of d.steps){assert.ok(d.code.includes(s.line),`${t.title}: missing ${s.line}`);const ids=s.lanes.flatMap(l=>l.items.map(it=>it.id));assert.equal(ids.length,new Set(ids).size);}}
const moves=cppTopics.find(t=>t.id==='cpp_move_semantics');assert.equal(moves.simulate(moves.choices[0]).steps[1].lanes[0].items.length,0);assert.equal(moves.simulate(moves.choices[1]).steps[1].lanes[0].items.length,1);
assert.equal(cppTopics.at(-1).simulate('Above 5').result,'no match');
const r=analyzeSentence('  The cats, cats are RUNNING!  ','en','es');assert.equal(r.normalized,'the cats, cats are running!');assert.equal(r.tokens.find(t=>t.word==='running').root,'run');assert.equal(r.tokens.filter(t=>t.word==='cats').length,2);assert.equal(r.translation,'');assert.equal(sentenceSteps(r).at(-1).lanes[1].items.length,0);
assert.equal(analyzeSentence('les chats','fr','en').tokens[1].root,'chats');assert.equal(analyzeSentence(examples[1].text,'en','es').translation,examples[1].translation);assert.throws(()=>analyzeSentence(' ','en','es'));
assert.deepEqual(twoSum([3,3],6).pair,[0,1]);assert.equal(twoSum([3,2],6).pair,null);assert.deepEqual(regressionSteps([[1,3],[2,5],[3,7]]).at(-1).line,[2,1]);assert.deepEqual(clusterSteps([[1,1],[2,1],[8,1],[9,1]]).at(-1).assignment,[0,0,1,1]);
if(process.argv.includes('--native-cpp')){
    const headers=new Set(),parts=programs.map(({code},i)=>`namespace sample${i} {\n${code.replace(/^#include .+$/gm,h=>{headers.add(h);return '';}).replace('int main()', 'void example()')}\n}`);
    const src=[...headers,...parts,`int main(){${programs.map((_,i)=>`sample${i}::example(); std::cout << '\\n';`).join('\n')}}`].join('\n');
    const dir=await mkdtemp(join(tmpdir(),'visualwave-cpp-'));
    try{const binary=join(dir,'examples');execFileSync('c++',['-std=c++17','-x','c++','-','-o',binary],{input:src});assert.deepEqual(execFileSync(binary,{encoding:'utf8'}).trimEnd().split('\n'),programs.map(d=>d.result));}finally{await rm(dir,{recursive:true,force:true});}
}
console.log(`Checked ${programs.length} C++ variants, sentence transformations, Two Sum and fitted models.`);
