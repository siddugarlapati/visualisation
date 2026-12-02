import assert from 'node:assert/strict';
import {algorithmMovie,dsaTopics,graphPresets} from '../src/data/dsaMovie.js';
import {createStructure,structureMovie} from '../src/data/structureMovie.js';
import {classicColor,classicFrame} from '../src/data/classicDsa.js';
import {mlMovie,mlTopics} from '../src/data/mlMovies.js';
import {networkMovie,stacks,shop} from '../src/data/systemMovies.js';

function check(frames){assert.ok(frames.length);for(const f of frames){const ids=new Set(f.actors.map(a=>a.id));assert.equal(ids.size,f.actors.length);assert.ok(f.title&&f.explanation&&f.phase);for(const a of f.actors)assert.ok(Number.isFinite(a.x)&&Number.isFinite(a.y));for(const e of f.links)assert.ok(ids.has(e.a)&&ids.has(e.b));if(f.trail)assert.ok(f.trail.slice(0,2).every(id=>ids.has(id)));}}
for(const id of ['bubble_sort','quick_sort','merge_sort'])for(const arr of [[1],[2,2,1,2],[-5,0,-10],[6,5,4,3,2,1],Array.from({length:12},(_,i)=>(i*7)%5)]){const run=algorithmMovie(id,{input:arr.join(',')});check(run.steps);assert.deepEqual(run.values,arr.toSorted((a,b)=>a-b));assert.deepEqual(run.steps.at(-1).actors.map(a=>arr[+a.id.slice(1)]),run.values);}
assert.equal(algorithmMovie('binary_search',{input:'9,1,7',target:'7'}).index,1);assert.equal(algorithmMovie('binary_search',{input:'1,2',target:3}).index,-1);
for(const id of ['bfs','dfs','dijkstra'])for(const preset of graphPresets(id)){const r=algorithmMovie(id,preset);check(r.steps);assert.equal(new Set(r.order).size,r.order.length);}
const map={graph:'{"A":["B","C"],"B":["D"],"C":["D"],"D":["A"],"E":[]}',start:'A'};assert.deepEqual(algorithmMovie('bfs',map).order,['A','B','C','D']);assert.deepEqual(algorithmMovie('dfs',map).order,['A','B','D','C']);
assert.deepEqual(algorithmMovie('dijkstra',{nodes:'A,B,C,D',start:'A',graph:'[["A","B",8],["A","C",0],["C","B",2]]'}).distances,{A:0,B:2,C:0,D:Infinity});
assert.throws(()=>algorithmMovie('dijkstra',{nodes:'A,B',start:'A',graph:'[["A","B",-1]]'}));
for(let n=1;n<=6;n++){const r=algorithmMovie('tower_of_hanoi',{input:String(n)});assert.equal(r.steps.length,2**n);assert.deepEqual(r.pegs[2],Array.from({length:n},(_,i)=>n-i));for(const s of r.steps){for(const peg of [-4.5,0,4.5]){const disks=s.actors.filter(a=>a.kind==='disk'&&a.x===peg).sort((a,b)=>a.y-b.y);assert.ok(disks.every((a,i)=>!i||+disks[i-1].label>+a.label));}}}
const op=(m,o,f={})=>{const before=structuredClone(m),r=structureMovie(m,o,f);assert.deepEqual(m,before);check(r.steps);return r;};
for(const t of dsaTopics.filter(t=>t.ops.length)){const m=createStructure(t.id,t.input);check(op(m,'Create').steps);for(const o of t.ops){op(m,o,{value:t.id==='graph'?'D':'4',index:1,key:'tea',from:'A',to:'B',...(o==='Swap'?{value:2}:{})});}}
for(const type of ['stack','queue']){const m=createStructure(type,'1,2');const r=op(m,type==='stack'?'Push':'Enqueue',{value:'3'});const pop=op(r.model,type==='stack'?'Pop':'Dequeue');assert.deepEqual(pop.model.items.map(v=>v.v),type==='stack'?[1,2]:[2,3]);assert.throws(()=>op(createStructure(type,''),'Peek'));}
let h=createStructure('heap','8,1,7,3,2');h=op(h,'Insert',{value:0}).model;const extracted=[];while(h.items.length){extracted.push(h.items[0].v);h=op(h,'Extract').model;}assert.deepEqual(extracted,[0,1,2,3,7,8]);
let bst=createStructure('bst','8,3,12,1,5,9,15');for(const v of [8,3,15,1,12,5,9]){bst=op(bst,'Delete',{value:v}).model;assert.ok(!bst.items.some(n=>n.v===v));for(const n of bst.items)assert.match(op(bst,'Search',{value:n.v}).result,/^Found/);}
const hash=createStructure('hashmap','a:1,e:2');assert.equal(op(hash,'Get',{key:'e'}).result,'e maps to 2.');assert.equal(op(hash,'Set',{key:'a',value:4}).model.items.length,2);assert.match(op(op(hash,'Delete',{key:'a'}).model,'Get',{key:'a'}).result,/not found/);
for(const s of [...stacks,shop])check(networkMovie(s.nodes,s.legs));for(const t of mlTopics.slice(2))for(const x of [1,4,7]){const r=mlMovie(t.id,x);check(r.steps);assert.ok(r.result&&!/NaN|Infinity/.test(r.result));}assert.match(mlMovie('knn',7).result,/Class 1/);assert.match(mlMovie('dbscan',4).result,/2 clusters · 1 noise/);assert.match(mlMovie('multiple_regression',4).result,/= 15$/);
console.log('Verified DSA operations, identities, traversal order, shortest paths, legal disk moves, system handoffs and ML outcomes.');

const traversal=algorithmMovie('bfs',map).steps.find(f=>f.frontier.length===2);
assert.deepEqual(classicFrame('bfs',traversal).actors.filter(a=>a.holder==='@frontier').map(a=>a.label),traversal.frontier);
const nativeHash=classicFrame('hashmap',op(hash,'Get',{key:'e'}).steps.at(-1));
assert.deepEqual(nativeHash.actors.filter(a=>a.kind==='tile'&&nativeHash.focus.includes(a.id)).map(a=>a.label),['e','2']);
const moves=algorithmMovie('bubble_sort',{input:'4,1'}).steps;
assert.equal(classicColor(moves[1],moves[1].focus[0]),0xffdf36);assert.equal(classicColor(moves[2],moves[2].focus[0]),0xff4444);
assert.equal(algorithmMovie('tower_of_hanoi',{input:'7'}).steps.length,128);
