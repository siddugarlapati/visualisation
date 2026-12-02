import {actor,edge,graphLayout,integer,nodeName,numbers,row,shot} from './dsaMovie.js';

const bucket=k=>Array.from(k).reduce((n,ch)=>n+ch.codePointAt(0),0)%4;
const fresh=(m,v,more={})=>({id:`v${++m.seq}`,v,...more});
const swap=(a,i,j)=>{[a[i],a[j]]=[a[j],a[i]];};
function insertBST(m,node,visit=()=>{}){
    if(!m.root){m.root=node.id;return;}
    let cur=m.items.find(n=>n.id===m.root);
    while(cur){const side=node.v<cur.v?'left':'right';visit(cur,side);if(node.v===cur.v)throw Error('This search tree already contains that value.');if(!cur[side]){cur[side]=node.id;return;}cur=m.items.find(n=>n.id===cur[side]);}
}
function sink(a,i,visit=()=>{}){for(;;){let j=i*2+1;if(j>=a.length)return;if(j+1<a.length&&a[j+1].v<a[j].v)j++;if(a[i].v<=a[j].v)return;const ids=[a[i].id,a[j].id];swap(a,i,j);visit(ids);i=j;}}
export function createStructure(type,input){
    const m={type,seq:0,items:[],links:[],root:null};if(!input.trim())return m;
    if(type==='graph'){for(const s of input.split(',')){const v=nodeName(s);if(m.items.some(n=>n.v===v))throw Error('Node names must be unique.');m.items.push(fresh(m,v));}}
    else if(type==='hashmap'){for(const s of input.split(',')){const pair=s.split(':');if(pair.length!==2)throw Error('Use key:value pairs, such as tea:3, pen:2.');const k=nodeName(pair[0]),v=integer(pair[1]);const old=m.items.find(n=>n.key===k);if(old)old.v=v;else m.items.push(fresh(m,v,{key:k}));}}
    else for(const v of numbers(input)){const n=fresh(m,v);if(type==='bst')insertBST(m,n);m.items.push(n);}
    if(m.items.length>12)throw Error('Use at most 12 items.');if(type==='heap'){m.seed=m.items.map(n=>({...n}));for(let i=(m.items.length>>1)-1;i>=0;i--)sink(m.items,i);}return m;
}
function layout(m){const {items,type}=m;let actors=row(items),links=[];
    if(type==='linkedlist')links=items.slice(1).map((n,i)=>edge(items[i].id,n.id));
    if(type==='queue'||type==='stack')actors=items.map((n,i)=>type==='queue'?actor(n.id,n.v,(i-(items.length-1)/2)*1.8,0,'customer',[i===0?'front':'',i===items.length-1?'rear':''].filter(Boolean).join(' / ')):actor(n.id,n.v,0,i*.68,'plate',i===items.length-1?'top':''));
    if(['tree','bst','heap'].includes(type)){
        actors=[];let col=0;
        function walk(n,depth){if(!n)return;const i=items.indexOf(n),children=type==='bst'?[n.left,n.right].map(id=>items.find(k=>k.id===id)):[items[i*2+1],items[i*2+2]];
            walk(children[0],depth+1);actors.push(actor(n.id,n.v,col++*1.65,-depth*1.65,'station',depth===0?'root':''));walk(children[1],depth+1);for(const ch of children)if(ch)links.push(edge(n.id,ch.id));}
        walk(type==='bst'?items.find(n=>n.id===m.root):items[0],0);
    }
    if(type==='graph'){actors=graphLayout(items.map(n=>n.v)).map((a,i)=>({...a,id:items[i].id}));links=m.links.map(([a,b])=>edge(a,b));}
    if(type==='hashmap'){actors=[0,1,2,3].map(i=>actor(`bucket${i}`,`#${i}`,(i-1.5)*3,1.6,'bin','bucket'));for(let b=0;b<4;b++){let prior=`bucket${b}`;items.filter(n=>bucket(n.key)===b).forEach((n,i)=>{actors.push(actor(n.id,`${n.key}:${n.v}`,(b-1.5)*3,-i*1.3,'tile','',{key:n.key,value:n.v,bucket:b}));links.push(edge(prior,n.id));prior=n.id;});}}
    return {actors,links};
}
export function describeStructure(m){if(m.type==='graph')return `${m.items.map(n=>n.v).join(', ')||'Empty map'} · ${m.links.length} connections`;
    if(m.type==='bst')return `Root: ${m.items.find(n=>n.id===m.root)?.v??'none'} · ${m.items.length} nodes`;
    return `[${m.items.map(n=>n.key?`${n.key}: ${n.v}`:n.v).join(', ')}]${m.type==='stack'?' (bottom → top)':m.type==='queue'?' (front → rear)':''}`;}
export function structureMovie(initial,op='Ready',fields={}){
    const m=structuredClone(initial),a=m.items,steps=[];
    const take=(phase,title,explanation,focus=[],trail)=>{const {actors,links}=layout(m);steps.push(shot(phase,title,explanation,actors,{links,focus,trail,state:describeStructure(m)}));};
    const result=text=>({steps,model:m,result:text});
    if(op==='Ready'){take('Setup','Meet the structure',`${a.length} item${a.length===1?' is':'s are'} ready. Choose an operation to see which values change.`,a.length?[(m.type==='stack'?a.at(-1):a[0]).id]:[]);return result(describeStructure(m));}
    if(op==='Create'){
        if(m.type==='heap'){a.splice(0,a.length,...structuredClone(m.seed||[]));take('Load','Fill the complete tree','Read the input in level order. The smallest priority may not be at the root yet.');for(let i=(a.length>>1)-1;i>=0;i--)sink(a,i,ids=>take('Heapify','Lift the smaller child','Swap until the parent is no larger than its children.',ids));}
        else{const initialItems=a.splice(0);take('Setup','Start empty','Watch each labeled item arrive at its position.');for(const n of initialItems){a.push(n);take('Place',`Place ${n.key||n.v}`,m.type==='hashmap'?`Store the entry in bucket ${bucket(n.key)}.`:m.type==='stack'?'The new plate rests above the earlier arrivals.':m.type==='queue'?'Join the rear of the line. The front stays first.':`There are now ${a.length} items in the structure.`,[n.id]);}}
        take('Result','Ready for an operation',`The completed structure contains ${a.length} items.`);return result(describeStructure(m));
    }
    take('Before',`Before ${op.toLowerCase()}`,`Read the starting state: ${describeStructure(m)}. The next phase shows what the operation touches.`);
    const val=()=>integer(fields.value),idx=(x,max)=>{const i=integer(x,'Position');if(i<0||i>max)throw Error(max<0?'The structure is empty.':`Choose a position between 0 and ${max}.`);return i;};
    const room=()=>{if(a.length>=12)throw Error('The stage holds 12 items. Remove an item or create a smaller example.');};
    const nonempty=()=>{if(!a.length)throw Error('There is nothing here yet. Add an item first.');};
    let outcome='';
    if(m.type==='stack'||m.type==='queue'){
        const stack=m.type==='stack',side=stack?'top':'front';
        if(op==='Push'||op==='Enqueue'){room();const n=fresh(m,val());take('Prepare',`Bring in ${n.v}`,`The new item goes to the ${stack?'top':'rear'}, leaving earlier arrivals in order.`,[n.id]);steps.at(-1).actors.push(actor(n.id,n.v,stack?-3:a.length*.9+2,stack?a.length*.68+1:1.6,stack?'plate':'customer','incoming'));a.push(n);outcome=`Added ${n.v} at the ${stack?'top':'rear'}.`;take('Place',outcome,`The structure now holds ${a.length} items.`,[n.id]);}
        else {nonempty();const i=stack?a.length-1:0,n=a[i];take('Inspect',`Read the ${side}: ${n.v}`,`Only ${n.v} is at the ${side}. ${op==='Peek'?'Looking does not remove it.':'This is the item that must leave.'}`,[n.id]);
            if(op==='Peek'){outcome=`Peek returned ${n.v}. Nothing was removed.`;take('Return',`Return ${n.v}`,outcome,[n.id,'answer'],[n.id,'answer',String(n.v)]);steps.at(-1).actors.push(actor('answer',n.v,stack?3:0,stack?(a.length-1)*.68:-2,'tile','readout'));}else{a.splice(i,1);outcome=`Removed ${n.v}.`;take('Remove',outcome,a.length?`${(stack?a.at(-1):a[0]).v} is now at the ${side}.`:'The structure is now empty.',a.length?[(stack?a.at(-1):a[0]).id]:[]);}}
    }else if(m.type==='array'||m.type==='linkedlist'){
        const i=op==='Traverse'?0:idx(fields.index,a.length-(op==='Insert'?0:1));
        if(m.type==='linkedlist'){for(let k=0;k<Math.min(op==='Traverse'?a.length:i+1,a.length);k++)take('Follow',`Visit ${a[k].v}`,`Follow next links from the head to position ${k}.`,[a[k].id],k?[a[k-1].id,a[k].id,'next']:null);}
        if(op==='Traverse'){outcome=`Traversal: ${a.map(n=>n.v).join(' → ')||'empty'}`;take('Result','Reach the end',outcome);}
        else if(op==='Insert'){room();const n=fresh(m,val());take('Locate',`Make room at ${i}`,m.type==='array'?'The tail must slide right by one slot.':'Place a carriage between its predecessor and successor.',a[i]?[a[i].id]:[]);a.splice(i,0,n);outcome=`Inserted ${n.v} at ${i}.`;take('Insert',outcome,m.type==='array'?'Later tiles keep their values and acquire new indexes.':'The links now pass through the new carriage.',[n.id]);}
        else if(op==='Delete'){const n=a[i];take('Locate',`Select ${n.v}`,`Remove the item currently at position ${i}.`,[n.id]);a.splice(i,1);outcome=`Deleted ${n.v} from ${i}.`;take('Remove',outcome,m.type==='array'?'Later tiles slide left to close the gap.':'The remaining links bypass the removed carriage.',a[i]?[a[i].id]:[]);}
        else if(op==='Update'){const n=a[i],v=val();take('Read',`Read position ${i}`,`Its old value is ${n.v}.`,[n.id]);outcome=`Position ${i}: ${n.v} → ${v}.`;n.v=v;take('Write',outcome,'Only the contents of this slot change.',[n.id]);}
        else if(op==='Swap'){const j=idx(fields.value,a.length-1),ids=[a[i].id,a[j].id];take('Select',`Select positions ${i} and ${j}`,`Their values are ${a[i].v} and ${a[j].v}.`,ids);swap(a,i,j);outcome=`Swapped positions ${i} and ${j}.`;take('Swap',outcome,'The tiles change places; their identities stay the same.',ids);}
        else {outcome=`Position ${i} holds ${a[i].v}.`;take('Read',outcome,'Reading a slot does not move its neighbors.',[a[i].id]);}
    }else if(m.type==='hashmap'){
        const k=nodeName(fields.key),b=bucket(k),chain=a.filter(n=>bucket(n.key)===b),n=chain.find(n=>n.key===k);
        take('Hash',`“${k}” → bucket ${b}`,'Add the Unicode character values and take the remainder after division by four.',[`bucket${b}`]);let prior=`bucket${b}`;
        for(const item of chain){take('Compare',`${item.key} ${item===n?'matches':'differs from'} ${k}`,'Compare keys inside this bucket, not just their hash.',[item.id],[prior,item.id,'check key']);prior=item.id;if(item===n)break;}
        if(op==='Set'){const v=val();if(n)n.v=v;else{room();a.push(fresh(m,v,{key:k}));}const found=n||a.at(-1);outcome=`${k} now maps to ${v}.`;take('Store',outcome,n?'Replace the value for this key.':'Append a new entry to the bucket chain.',[found.id],[`bucket${b}`,found.id,'store']);}
        else if(!n){outcome=`Key “${k}” not found.`;take('Result',outcome,'There are no more matching entries in this bucket.',[`bucket${b}`]);}else if(op==='Get'){outcome=`${k} maps to ${n.v}.`;take('Read',outcome,'Return the value without modifying the map.',[n.id]);}else{a.splice(a.indexOf(n),1);outcome=`Removed key “${k}”.`;take('Remove',outcome,'Other entries in this bucket stay available.',[`bucket${b}`]);}
    }else if(m.type==='graph'){
        const node=v=>{const n=a.find(x=>x.v===v);if(!n)throw Error(`Stop “${v}” is not on this map.`);return n;};
        if(op==='Add node'){room();const v=nodeName(fields.value);if(a.some(n=>n.v===v))throw Error('That stop already exists.');take('Prepare',`Add stop ${v}`,'A new stop starts with no roads.');const n=fresh(m,v);a.push(n);outcome=`Added ${v}.`;take('Place',outcome,'Connect it to another stop to allow travel.',[n.id]);}
        else if(op==='Connect'){const u=node(fields.from),v=node(fields.to);if(u===v||m.links.some(([s,t])=>s===u.id&&t===v.id))throw Error('Choose two different stops without an existing edge in that direction.');take('Select',`From ${u.v} to ${v.v}`,'The sender and receiver determine the direction.',[u.id,v.id]);m.links.push([u.id,v.id]);outcome=`Connected ${u.v} → ${v.v}.`;take('Connect',outcome,'The arrow permits this journey, not automatically the return journey.',[u.id,v.id],[u.id,v.id,'route']);}
        else{const n=node(fields.from);outcome=`Inspect ${n.v}.`;take('Inspect',outcome,`There are ${m.links.filter(e=>e[0]===n.id).length} outgoing roads.`,[n.id]);}
    }else if(m.type==='heap'){
        const restore=ids=>take('Sift down','Exchange parent and child','The smaller child moves up. Keep comparing until the parent is no larger than either child.',ids);
        if(op==='Insert'){room();const n=fresh(m,val());a.push(n);take('Insert',`Attach ${n.v} at the next slot`,'Fill the next open leaf to preserve the shape.',[n.id]);let i=a.length-1;while(i){const j=(i-1)>>1,p=a[j];take('Compare',`Compare ${n.v} with parent ${p.v}`,`${n.v} ${n.v<p.v?'<':'≥'} ${p.v}. ${n.v<p.v?'Swap upward.':'Stop here.'}`,[n.id,p.id],[n.id,p.id,'compare']);if(n.v>=p.v)break;swap(a,i,j);i=j;take('Sift up',`Lift ${n.v}`,'The smaller priority takes the parent position.',[n.id,p.id]);}outcome=`Inserted ${n.v}; minimum is ${a[0].v}.`;}
        else if(op==='Extract'){nonempty();const n=a[0];take('Read',`Extract minimum ${n.v}`,'The root has the smallest priority.',[n.id]);const tail=a.pop();if(a.length)a[0]=tail;take('Replace','Fill the root slot',a.length?`Move the last leaf (${tail.v}) to the root before sifting down.`:'The last item has left the heap.',a.length?[tail.id]:[]);sink(a,0,restore);outcome=`Extracted ${n.v}.`;}
        else{for(let i=(a.length>>1)-1;i>=0;i--){take('Check',`Check parent ${a[i].v}`,'Work from the last parent toward the root.',[a[i].id]);sink(a,i,restore);}outcome='Heap order verified.';}
    }else{
        const bst=m.type==='bst',value=val();let n,prev;
        if(op==='Insert'){room();const item=fresh(m,value);take('Prepare',`Insert ${value}`,bst?'Compare from the root until a branch is open.':'Fill the next open position in level order.');if(bst)insertBST(m,item,(cur,side)=>{take('Compare',`At ${cur.v}, go ${side}`,`${value} is ${side==='left'?'smaller':'larger'} than ${cur.v}.`,[cur.id],prev?[prev.id,cur.id,'visit']:null);prev=cur;});a.push(item);outcome=`Inserted ${value}.`;take('Attach',outcome,'The new node now occupies its own position.',[item.id]);}
        else{
            let current=bst?a.find(x=>x.id===m.root):a[0],i=0;while(current){take('Visit',`Compare ${value} with ${current.v}`,current.v===value?'This is the requested node.':bst?`Follow its ${value<current.v?'left':'right'} branch.`:'Continue in level order.',[current.id],bst&&prev?[prev.id,current.id,'visit']:null);if(current.v===value){n=current;break;}prev=current;current=bst?a.find(x=>x.id===current[value<current.v?'left':'right']):a[++i];}
            if(!n){outcome=`${value} not found.`;take('Result',outcome,'There are no more candidates.');}
            else if(op==='Search')outcome=`Found ${value}.`;
            else if(!bst){const tail=a.at(-1);if(n!==tail){take('Replace',`Use deepest value ${tail.v}`,`Copy ${tail.v} into the matched node, then remove the deepest leaf.`,[n.id,tail.id],[tail.id,n.id,'replace']);n.v=tail.v;}a.pop();outcome=`Deleted ${value}.`;take('Remove',outcome,'The remaining tree still fills positions in level order.',n!==tail?[n.id]:[]);}
            else{
                const byId=id=>a.find(x=>x.id===id);let remove=n;
                if(n.left&&n.right){remove=byId(n.right);while(remove.left)remove=byId(remove.left);take('Successor',`Use successor ${remove.v}`,'The smallest value in the right subtree can replace this node without breaking the ordering.',[n.id,remove.id],[remove.id,n.id,'replace']);n.v=remove.v;}
                const child=remove.left||remove.right||null,p=a.find(x=>x.left===remove.id||x.right===remove.id);if(p)p[p.left===remove.id?'left':'right']=child;else m.root=child;a.splice(a.indexOf(remove),1);outcome=`Deleted ${value}.`;take('Reconnect',outcome,child?'The remaining child takes the removed node’s link.':'The leaf link is now empty.',child?[child]:[]);
            }
        }
    }
    return result(outcome);
}
