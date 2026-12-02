// Project the verified steps into the original playground's cubes, rails, pointers and work trays.
export function classicFrame(topic, frame) {
    if(topic==='hashmap'){
        const entries=frame.actors.filter(a=>a.key!=null),focus=[],actors=[{id:'@keys',kind:'caption',x:-2.5,y:1.4,label:'Keys'},{id:'@values',kind:'caption',x:-2.5,y:-1.4,label:'Values'}];
        entries.forEach((a,i)=>{const x=i*2.2;actors.push({...a,x,y:1.4,label:a.key,tag:`bucket ${a.bucket}`},{...a,id:`@value:${a.id}`,x,y:-1.4,label:String(a.value),tag:''});
            if(frame.focus.includes(a.id))focus.push(a.id,`@value:${a.id}`);else if(frame.focus.includes(`bucket${a.bucket}`))focus.push(a.id);
        });
        return {...frame,topic,actors,focus,pointers:[],links:[],trail:null};
    }
    const graph = ['graph','bfs','dfs','dijkstra'].includes(topic);
    const actors = frame.actors.map(a => ({...a,
        x: a.x * (graph ? 2.2 : 2.2 / 1.75), y: a.y * (graph ? 2.2 : a.kind === 'plate' ? 1 : 1.5),
        kind: a.kind === 'station' && topic === 'heap' ? 'tile' : topic === 'linkedlist' ? 'link' : a.kind,
    }));
    const xs=actors.map(a=>a.x), min=Math.min(0,...xs), max=Math.max(0,...xs);
    const support=(id,kind,x,y,label,width=1)=>actors.push({id,kind,x,y,label,width,support:true});
    if(topic==='stack') support('@stack','rack',0,-.69,'');
    if(topic==='queue') support('@queue','channel',(min+max)/2,-.55,'',Math.max(1,(max-min+2)/8));
    if(frame.frontier){
        const stack=topic==='dfs', x=stack?min-4.8:0, y=stack?-2:Math.min(...actors.map(a=>a.y))-3.6;
        const spread=Math.max(1,frame.frontier.length*1.65/8);
        support('@frontier',stack?'rack':'channel',x,y,stack?'Call stack':topic==='bfs'?'Waiting queue':'Priority queue',stack?1:spread);
        frame.frontier.forEach((label,i)=>actors.push({id:`@waiting:${topic==='dijkstra'?label.split(':')[0]:label}`,label,
            kind:stack?'plate':'customer',holder:'@frontier',x:stack?x:x+(i-(frame.frontier.length-1)/2)*1.65,y:y+(stack?i*.68+.7:.6)}));
    }
    if(frame.runs){
        let x=(min+max)/2-((frame.runs.reduce((n,r)=>n+Math.max(1,r.length),0)-1)*2.2+2)/2;
        frame.runs.forEach((run,j)=>{
            const length=Math.max(1,run.length);
            support(`@run:${j}`,'caption',x+(length-1)*1.1,6.7,j?'Right run':'Left run');
            run.forEach((v,i)=>actors.push({id:`@run:${j}:${i}`,kind:'tile',label:String(v),x:x+i*2.2,y:3.4,tag:i===frame.offsets[j]?(j?'j':'i'):'',dim:i<frame.offsets[j]}));
            x+=length*2.2+2;
        });
    }
    const pointers=[...(frame.scan||[])];
    for(const a of actors){
        if(topic==='binary_search') for(const name of (a.tag||'').split(' / ')) if(['L','MID','R'].includes(name))pointers.push([name,a.id]);
        if(frame.phase==='Merge'&&['i','j'].includes(a.tag))pointers.push([a.tag,a.id]);
    }
    if(topic==='quick_sort'&&['Partition','Compare','Settle'].includes(frame.phase)&&frame.focus.length)pointers.push(['pivot',frame.focus.at(-1)]);
    if(frame.phase==='Merge'&&frame.focus.length)pointers.push(['k',frame.focus[0]]);
    return {...frame,topic,actors,pointers};
}

export function classicColor(frame,id){
    const a=frame.actors.find(a=>a.id===id);
    if(a?.dim)return 0x222533;
    if(frame.focus.includes(id)){
        if(['Swap','Remove'].includes(frame.phase))return 0xff4444;
        if(['Result','Settle','Keep','Improve','Attach','Place','Return'].includes(frame.phase))return 0x22c55e;
        return 0xffdf36;
    }
    return a?.done?0x22c55e:null;
}
