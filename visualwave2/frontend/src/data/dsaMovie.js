import {getDijkstraPresets} from '../utils/DijkstraInputValidator.js';
import {getPresetGraphs} from '../utils/GraphInputValidator.js';

const topic=(id,name,question,why,input,ops=[])=>({id,name,question,why,input,ops});
export const dsaTopics=[
    topic('bubble_sort','Bubble Sort','Which two neighbors need to exchange places?','After a pass the largest remaining value is at the right end. A pass with no swaps proves the row is ordered.','6, 2, 4, 1'),
    topic('binary_search','Binary Search','Which half of the sorted shelf can we rule out?','The left and right markers enclose every remaining candidate. The middle value rules out an entire half.','1, 3, 5, 7, 9, 11'),
    topic('merge_sort','Merge Sort','How can two ordered piles become one ordered row?','Take the smaller front tile from the two runs. Taking the left one on ties keeps equal tiles in their original order.','7, 3, 5, 2, 4'),
    topic('quick_sort','Quick Sort','Where does the pivot belong in this row?','The boundary separates values at most the pivot from larger ones. After placing the pivot, only its two side ranges need sorting.','5, 1, 4, 2, 3'),
    topic('bfs','Breadth-First Search','Which stops are one hop away, before we travel two hops?','A queue serves the oldest waiting stop first. Marking a stop when enqueuing it prevents duplicate visits.',''),
    topic('dfs','Depth-First Search','How far can one route go before we must turn back?','Follow one unvisited neighbor at a time. Return to the previous stop when there are no new exits.',''),
    topic('dijkstra',"Dijkstra’s Algorithm",'Can a detour cost less than the direct road?','With nonnegative costs, the smallest unsettled distance cannot be improved through a later stop. Keep a predecessor each time a shorter route wins.',''),
    topic('tower_of_hanoi','Tower of Hanoi','How can a tower move without putting a large disk on a small one?','Park the smaller tower on the spare peg, move the largest disk, then bring the smaller tower back on top.','3'),
    topic('array','Array','Which lockers must move when a new value needs a spot?','An index counts from zero. Inserting or deleting changes later positions; updating a value does not.','3, 6, 8',['Insert','Delete','Update','Swap','Highlight']),
    topic('stack','Stack','Which plate comes off the pile next?','Push and Pop use the same end: the last plate added is the first removed. Peek only reads it.','2, 4, 6',['Push','Pop','Peek']),
    topic('queue','Queue','Who is served first when another customer joins the line?','New customers join the rear. Dequeue removes only the front, so arrival order is preserved.','2, 4, 6',['Enqueue','Dequeue','Peek']),
    topic('linkedlist','Linked List','Which links must change to insert or remove a carriage?','Follow next links from the head. Reconnecting a predecessor changes the chain without copying the other values.','3, 6, 8',['Insert','Delete','Traverse']),
    topic('tree','Binary Tree','Which child position is open, and where is a value hiding?','This tree fills open positions level by level. Each parent has at most two children; their values need not be sorted.','8, 3, 12, 1, 5',['Insert','Search','Delete']),
    topic('bst','Binary Search Tree','Which branch can a comparison rule out?','For every node, smaller values are on its left and greater values on its right. This example stores distinct values.','8, 3, 12, 1, 5',['Insert','Search','Delete']),
    topic('heap','Min-Heap','How does the smallest priority get back to the root?','The next available slot keeps the tree complete. Swapping a child with its parent restores parent ≤ child.','7, 2, 9, 4',['Insert','Extract','Heapify']),
    topic('hashmap','Hash Map','How does a key find a shelf without scanning the whole store?','The hash picks a bucket. Compare actual keys inside that bucket: a collision alone is not a match.','tea:3, pen:2',['Set','Get','Delete']),
    topic('graph','Directed Graph','Which stops are connected and which way can we travel?','A node is a stop; a directed edge permits travel from its tail to its arrowhead. The reverse journey needs a separate edge.','A, B, C',['Add node','Connect','Highlight']),
];

export function integer(s,field='Value'){
    if(!/^-?\d{1,5}$/.test(String(s).trim()))throw Error(`${field} must be a whole number of up to five digits.`);
    return Number(s);
}
export function numbers(text){const a=text.trim().split(',').map(v=>integer(v));if(a.length>12)throw Error('Use at most 12 tiles so all positions remain readable.');return a;}
export function nodeName(s){const v=String(s??'').trim();if(!/^[\p{L}\d_-]{1,10}$/u.test(v))throw Error('Use a label of 1–10 letters, numbers, hyphens or underscores.');return v;}
export const actor=(id,label,x,y,kind='tile',tag='',more={})=>({id,label:String(label),x,y,kind,tag,...more});
export const edge=(a,b,label='')=>({a,b,label:String(label)});
export const row=(items,y=0)=>items.map((it,i)=>actor(it.id,it.v,i*1.75,y,'tile',`[${i}]`));
export const shot=(phase,title,explanation,actors,extra={})=>({phase,title,explanation,actors,links:[],focus:[],...extra});
const list=a=>`[${a.map(it=>it.v).join(', ')}]`;
const entries=values=>values.map((v,i)=>({id:`t${i}`,v}));
export function graphLayout(nodes){const radius=Math.max(2.6,nodes.length*.47);return nodes.map((v,i)=>{const a=i*Math.PI*2/nodes.length+Math.PI;return actor(v,v,radius*Math.cos(a),radius*.72*Math.sin(a),'station');});}

export function graphPresets(id){return id==='dijkstra'?Object.values(getDijkstraPresets()).map(p=>({name:p.name,nodes:p.nodes.join(', '),graph:JSON.stringify(p.edges),start:p.nodes[0]})):Object.values(getPresetGraphs()).map(p=>({name:p.name,graph:JSON.stringify(p.adjacencyList),start:p.startNode}));}
function readGraph(id,opts){
    let nodes,links=[];let data;try{data=JSON.parse(opts.graph);}catch{throw Error(id==='dijkstra'?'Enter weighted edges as JSON, for example [["A","B",2]].':'Enter a JSON adjacency list, for example {"A":["B"],"B":[]}.');}
    if(id==='dijkstra'){
        nodes=opts.nodes.split(',').map(nodeName);if(new Set(nodes).size!==nodes.length)throw Error('Node names must be unique.');
        if(!Array.isArray(data))throw Error('Edges must be a JSON array.');
        for(const e of data){if(!Array.isArray(e)||e.length!==3||!nodes.includes(e[0])||!nodes.includes(e[1])||typeof e[2]!=='number'||!Number.isFinite(e[2])||e[2]<0||e[2]>99999)throw Error('Each edge needs two existing node names and a nonnegative cost up to 99999.');links.push(edge(e[0],e[1],e[2]));}
    }else{
        if(!data||Array.isArray(data)||typeof data!=='object')throw Error('Use an object with one neighbor list per stop.');nodes=Object.keys(data).map(nodeName);
        for(const [a,neighbors] of Object.entries(data)){if(a!==nodeName(a)||!Array.isArray(neighbors))throw Error('Each stop needs a valid name and a list of neighbors.');for(const v of neighbors){if(typeof v!=='string'||v!==nodeName(v))throw Error('Neighbors must be named stops.');if(!nodes.includes(v))nodes.push(v);links.push(edge(a,v));}}
    }
    if(!nodes.length||nodes.length>15||links.length>50)throw Error('Use 1–15 stops and at most 50 directed edges.');
    if(new Set(links.map(e=>JSON.stringify([e.a,e.b]))).size!==links.length)throw Error('List each directed edge only once.');
    if(!nodes.includes(opts.start))throw Error('Start must be a stop on this map.');return {nodes,links,start:opts.start};
}
function traversal(id,opts){
    const {nodes,links,start}=readGraph(id,opts),steps=[],seen=new Set(),order=[],front=[],dist=new Map(nodes.map(v=>[v,Infinity])),parent=new Map();dist.set(start,0);
    const cost=v=>Number.isFinite(dist.get(v))?String(dist.get(v)):'∞';
    function take(phase,title,explanation,focus=[],trail){const actors=graphLayout(nodes).map(a=>({...a,done:seen.has(a.id),tag:id==='dijkstra'?`cost ${cost(a.id)}`:order.includes(a.id)?`visit ${order.indexOf(a.id)+1}`:''}));
        const frontier=id==='dijkstra'?nodes.filter(n=>!seen.has(n)&&Number.isFinite(dist.get(n))).sort((a,b)=>dist.get(a)-dist.get(b)).map(n=>`${n}: ${cost(n)}`):[...front];
        steps.push(shot(phase,title,explanation,actors,{links,focus,trail,frontier,metrics:{Visited:order.length,[id==='dfs'?'Stack size':'Queue size']:frontier.length},state:id==='dijkstra'?nodes.map(n=>`${n}: ${cost(n)}`).join(' · '):`${id==='bfs'?'Waiting queue':'Call stack'}: ${front.join(' → ')||'empty'}`}));}
    take('Setup',`Start at ${start}`,`Each arrow is one permitted direction.${id==='dijkstra'?' Its number is the travel cost. All other distances start unknown.':' Neighbors are considered in the order you entered them.'}`,[start]);
    if(id==='bfs'){
        front.push(start);seen.add(start);
        while(front.length){const a=front.shift();order.push(a);take('Visit',`Serve ${a}`,`Remove the oldest waiting stop, ${a}, and examine its outgoing arrows.`,[a]);
            for(const {b} of links.filter(e=>e.a===a)){const known=seen.has(b);if(!known){seen.add(b);front.push(b);}take(known?'Skip':'Enqueue',`${a} → ${b}`,known?`${b} was already discovered. Do not queue it again.`:`${b} is new. Mark it now and put it at the back of the queue.`,[a,b],[a,b,known?'already seen':'discover']);}}
    }else if(id==='dfs'){
        function visit(a,from){front.push(a);seen.add(a);order.push(a);take('Visit',`Enter ${a}`,`Remember ${a} on the call stack; inspect its neighbors before returning.`,[a],from?[from,a,'descend']:null);
            for(const {b} of links.filter(e=>e.a===a)){if(!seen.has(b))visit(b,a);else take('Skip',`Skip ${b}`,`${b} is marked, so this edge cannot start another visit.`,[a,b],[a,b,'seen']);}
            front.pop();if(from)take('Backtrack',`Return to ${from}`,`${a} has no unvisited exits. Return to the caller ${from}; this is a return, not a new graph edge.`,[a,from],[a,from,'return']);}visit(start,null);
    }else{
        while(true){const a=nodes.filter(n=>!seen.has(n)&&Number.isFinite(dist.get(n))).sort((u,v)=>dist.get(u)-dist.get(v))[0];if(a===undefined)break;seen.add(a);order.push(a);
            take('Settle',`Settle ${a} at ${cost(a)}`,`${a} has the lowest unsettled cost. With nonnegative roads this cost is final.`,[a]);
            for(const e of links.filter(e=>e.a===a)){const b=e.b,old=cost(b),candidate=dist.get(a)+Number(e.label),better=candidate<dist.get(b);if(better){dist.set(b,candidate);parent.set(b,a);}take(better?'Improve':'Keep',`${a} → ${b}: ${candidate}`,`${cost(a)} + ${e.label} = ${candidate}. ${better?`That beats ${old}; record ${a} as the predecessor of ${b}.`:`That does not beat ${old}; keep the existing route.`}`,[a,b],[a,b,`${candidate}`]);}}
    }
    const result=id==='dijkstra'?nodes.map(n=>{if(!Number.isFinite(dist.get(n)))return `${n}: unreachable`;const path=[n];while(parent.has(path[0]))path.unshift(parent.get(path[0]));return `${path.join(' → ')}: ${cost(n)}`;}).join('\n'):`Visit order: ${order.join(' → ')}${order.length<nodes.length?` · Unreachable: ${nodes.filter(n=>!seen.has(n)).join(', ')}`:''}`;
    take('Result','Read the finished map',id==='dijkstra'?'Every reachable stop now has its cheapest cost. Follow the recorded predecessors to reconstruct each route.':`The traversal from ${start} visited ${order.length} of ${nodes.length} stops.`,order);return {steps,result,order,distances:Object.fromEntries(dist)};
}

export function algorithmMovie(id,opts){
    if(['bfs','dfs','dijkstra'].includes(id))return traversal(id,opts);
    if(id==='tower_of_hanoi'){
        const n=integer(opts.input,'Disk count');if(n<1||n>7)throw Error('Choose 1–7 disks.');const pegs=[Array.from({length:n},(_,i)=>n-i),[],[]],steps=[];
        function take(title,explanation,phase,focus=[]){const actors=pegs.flatMap((p,i)=>[actor(`peg${i}`,'ABC'[i],(i-1)*4.5,-1.2,'peg',''),...p.map((d,j)=>actor(`disk${d}`,d,(i-1)*4.5,-.85+j*.58,'disk', '',{width:.8+2.6*d/n}))]);steps.push(shot(phase,title,explanation,actors,{focus,state:pegs.map((p,i)=>`${'ABC'[i]}: [${p.join(', ')}]`).join(' · ')}));}
        take('Inspect the tower','Disk 1 is smallest. Only a top disk can move. The destination is peg C.','Setup');
        function move(k,a,b,spare){if(!k)return;move(k-1,a,spare,b);const d=pegs[a].pop();pegs[b].push(d);take(`Move disk ${d}: ${'ABC'[a]} → ${'ABC'[b]}`,`Lift the top disk from ${'ABC'[a]}. ${pegs[b].length===1?'The destination is empty.':`Disk ${pegs[b].at(-2)} below it is larger.`} Lower it onto ${'ABC'[b]}.`,'Move',[`disk${d}`]);move(k-1,spare,b,a);}move(n,0,2,1);return {steps,result:`All ${n} disks reached C in ${steps.length-1} moves.`,pegs};
    }
    const a=entries(numbers(opts.input)),steps=[],settled=new Set();let comparisons=0,swaps=0,passes=0,answer;
    function take(phase,title,explanation,focus=[],extra={}){steps.push(shot(phase,title,explanation,row(a).map(n=>({...n,done:settled.has(n.id)})),{focus,metrics:{Comparisons:comparisons,...(id==='bubble_sort'?{Swaps:swaps,Pass:passes}:id==='quick_sort'?{Swaps:swaps}:{})},state:`Row: ${list(a)} · Comparisons: ${comparisons}`,...extra}));}
    const swap=(i,j)=>{[a[i],a[j]]=[a[j],a[i]];swaps++;};
    take('Setup','Read the input',`Each tile keeps its identity even when two values are equal. Start with ${list(a)}.`);
    if(id==='binary_search'){
        const target=integer(opts.target,'Target');if(a.some((it,i)=>i&&a[i-1].v>it.v)){a.sort((u,v)=>u.v-v.v);take('Prepare','Order the shelf first','Binary search needs a sorted row. Positions in the result refer to this sorted arrangement.',a.map(t=>t.id));}
        let lo=0,hi=a.length-1;answer=-1;
        while(lo<=hi){const mid=Math.floor((lo+hi)/2),v=a[mid].v;comparisons++;
            const marked=()=>row(a).map((n,i)=>({...n,dim:i<lo||i>hi,tag:[i===lo?'L':'',i===mid?'MID':'',i===hi?'R':''].filter(Boolean).join(' / ')||`[${i}]`}));
            take('Probe',`Check position ${mid}`,`Search positions ${lo}–${hi}. The middle tile is ${v}; compare it with target ${target}.`,[a[mid].id],{actors:marked()});
            if(v===target){answer=mid;break;}const old=mid;if(v<target)lo=mid+1;else hi=mid-1;
            take('Narrow',`Discard the ${v<target?'left':'right'} side`,`${v} is ${v<target?'less':'greater'} than ${target}. The sorted order rules out position ${old} and everything ${v<target?'before':'after'} it.`,[a[old].id],{actors:row(a).map((n,i)=>({...n,dim:i<lo||i>hi}))});}
        const result=answer<0?`${target} was not found.`:`${target} is at index ${answer}.`;take('Result',answer<0?'No candidates remain':'The target matches',result,answer<0?[]:[a[answer].id]);return {steps,result,index:answer};
    }
    if(id==='bubble_sort'){
        for(let end=a.length-1;end>0;end--){let changed=false;passes++;
            for(let j=0;j<end;j++){const l=a[j],r=a[j+1],ids=[l.id,r.id];comparisons++;take('Compare',`Compare ${l.v} and ${r.v}`,`Read adjacent positions ${j} and ${j+1}. Is ${l.v} larger than ${r.v}?`,ids,{trail:[...ids,'compare']});
                if(l.v>r.v){swap(j,j+1);changed=true;take('Swap',`${r.v} moves left`,`${l.v} > ${r.v}, so the two tiles exchange positions.`,ids);}else take('Keep','Leave both in place',`${l.v} ≤ ${r.v}. They are already ordered; a swap would not help.`,ids);}
            settled.add(a[end].id);take('Settle',`${a[end].v} is settled`,`The largest value in this pass has reached position ${end}.${changed?' The next pass can stop earlier.':' No pair swapped, so the whole row is ordered.'}`,[a[end].id]);if(!changed)break;}
    }else if(id==='quick_sort'){
        function sort(lo,hi){if(lo>=hi)return;const pivot=a[hi];let cut=lo;take('Partition',`Choose pivot ${pivot.v}`,`Work only on positions ${lo}–${hi}. The boundary begins at ${lo}.`,[pivot.id]);
            for(let j=lo;j<hi;j++){const item=a[j];comparisons++;take('Compare',`Test ${item.v} against ${pivot.v}`,`${item.v} ${item.v<=pivot.v?'≤':'>'} ${pivot.v}. ${item.v<=pivot.v?'Put it on the left of the partition.':'Keep it in the larger group.'}`,[item.id,pivot.id],{trail:[item.id,pivot.id,'test'],scan:[['i',a[cut].id],['j',item.id]]});
                if(item.v<=pivot.v){if(cut!==j){const other=a[cut];swap(cut,j);take('Move',`Place ${item.v} at ${cut}`,`Exchange with ${other.v} at the boundary before advancing it.`,[item.id,other.id]);}cut++;}}
            if(cut!==hi)swap(cut,hi);settled.add(pivot.id);take('Settle',`Fix pivot at ${cut}`,`Every tile left of the pivot in this range is at most ${pivot.v}; every tile to its right is larger.`,[pivot.id]);sort(lo,cut-1);sort(cut+1,hi);
        }sort(0,a.length-1);
    }else if(id==='merge_sort'){
        function sort(lo,hi){if(hi-lo<2)return;const mid=(lo+hi)>>1;take('Split',`Split positions ${lo}–${hi-1}`,`Divide into [${lo}…${mid-1}] and [${mid}…${hi-1}]. Sort each smaller run first.`,a.slice(lo,hi).map(t=>t.id));sort(lo,mid);sort(mid,hi);
            const l=a.slice(lo,mid),r=a.slice(mid,hi),runs=[l.map(n=>n.v),r.map(n=>n.v)],buffer=[];while(l.length||r.length){const both=l.length&&r.length,heads=[l[0],r[0]].filter(Boolean);if(both)comparisons++;const pick=!r.length||(l.length&&l[0].v<=r[0].v)?l:r;const offsets=[runs[0].length-l.length,runs[1].length-r.length];const item=pick.shift();buffer.push(item);
                const actors=row(a).map(n=>{const at=buffer.findIndex(b=>b.id===n.id);return at<0?n:{...n,x:(lo+at)*1.75,y:-2.3,tag:`buffer ${at}`};});
                take('Merge',`Carry ${item.v} to the buffer`,both?`Compare ${heads[0].v} and ${heads[1].v}. ${item.v} comes next${heads[0].v===heads[1].v?' (left wins the tie)':''}.`:`Only one run has tiles left. Carry its next value ${item.v}.`,[item.id],{actors,runs,offsets,state:`Buffer: ${list(buffer)} · Comparisons: ${comparisons}`});}
            a.splice(lo,hi-lo,...buffer);take('Write back','Return the ordered run',`Write ${list(buffer)} back to positions ${lo}–${hi-1}.`,buffer.map(t=>t.id));}sort(0,a.length);
    }else throw Error('Unknown algorithm.');
    a.forEach(n=>settled.add(n.id));take('Result','Read the sorted row',`No neighbor is out of order. The final row is ${list(a)}.`);return {steps,result:`${list(a)} · ${comparisons} comparisons${id==='merge_sort'?'':` · ${swaps} swaps`}`,values:a.map(t=>t.v)};
}
