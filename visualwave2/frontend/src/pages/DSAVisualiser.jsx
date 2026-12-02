import {useEffect,useRef,useState} from 'react';
import {Link,Navigate,useNavigate,useParams} from 'react-router-dom';
import {ArrowRight,Maximize2,Minimize2,Play,RotateCcw,Search} from 'lucide-react';
import PropTypes from 'prop-types';
import StudioIcon from '../components/StudioIcon';
import LessonBoard from '../components/LessonBoard';
import StepWalk from '../components/StepWalk';
import ClassicDSAStage from '../components/ClassicDSAStage';
import {algorithmMovie,dsaTopics,graphPresets,shot} from '../data/dsaMovie';
import {createStructure,structureMovie} from '../data/structureMovie';
import './DSAVisualiser.css';

const url=id=>`/dsa-visualiser/${id}`;
const classicInputs={array:'1, 2, 3, 4, 5',stack:'1, 2, 3, 4, 5',queue:'1, 2, 3, 4, 5',linkedlist:'1, 2, 3, 4, 5',tree:'50, 25, 75, 10, 30',bst:'50, 25, 75, 10, 30, 60, 90',heap:'10, 20, 5, 30, 15',bubble_sort:'64, 34, 25, 12, 22, 11, 90',quick_sort:'64, 34, 25, 12, 22, 11, 90',merge_sort:'38, 27, 43, 3, 9, 82, 10',binary_search:'1, 3, 5, 7, 9, 11, 13, 15'};

function Workspace({topic}){
    const navigate=useNavigate(), expandButton=useRef(null);
    const {id,ops}=topic,structure=ops.length>0,route=['bfs','dfs','dijkstra'].includes(id),presets=route?graphPresets(id):[];
    const [form,setForm]=useState(()=>({input:classicInputs[id]??topic.input,target:'7',...presets[0]}));
    const [run,setRun]=useState(()=>structure?structureMovie(createStructure(id,form.input)):algorithmMovie(id,form));
    const [fields,setFields]=useState({value:id==='graph'?'D':'5',index:'1',other:'2',key:'tea',from:'A',to:'B'});
    const [take,setTake]=useState(0),[cursor,setCursor]=useState(0),[playingOnStart,setPlayingOnStart]=useState(false);
    const [speed,setSpeed]=useState(1);
    const [history,setHistory]=useState([]),[error,setError]=useState(''),[expanded,setExpanded]=useState(false),[inspected,inspect]=useState(null);
    useEffect(()=>{const change=()=>setExpanded(document.fullscreenElement===expandButton.current?.closest('.classic-board'));document.addEventListener('fullscreenchange',change);return()=>document.removeEventListener('fullscreenchange',change);},[]);
    async function toggleFullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await expandButton.current.closest('.classic-board').requestFullscreen();}catch{setError('The browser could not expand this playground.');}}

    const final=cursor===run.steps.length-1;
    function install(next,play=true){setRun(next);setCursor(0);setPlayingOnStart(play&&next.steps.length>1);setTake(n=>n+1);setError('');inspect(null);if(play&&matchMedia('(max-width:60rem)').matches)document.getElementById('walkthrough')?.scrollIntoView({block:'start'});}
    function apply(build){try{const next=build();setHistory(h=>[...h,...run.steps.slice(0,cursor+1).map(s=>s.title)].slice(-10));install(next);}catch(e){setError(e.message);}}
    function reset(){setHistory([]);install({steps:[shot('Ready','Scene cleared',structure?'Create a structure or add its first item.':'Edit the input, then choose Run algorithm.',[],{state:'Scene cleared.'})],model:structure?createStructure(id,''):null,result:null},false);}
    function input(name,key,source,update,more={}){return <label>{name}<input value={source[key]??''} maxLength={200} onChange={e=>update(f=>({...f,[key]:e.target.value}))} {...more}/></label>;}
    const tools=<><h3>Playground controls</h3>
        <form className="classic-form" onSubmit={e=>{e.preventDefault();apply(()=>structure?structureMovie(createStructure(id,form.input),'Create'):algorithmMovie(id,form));}}>
            {route?<><label>Example map<select value={form.name||''} onChange={e=>{const p=presets.find(v=>v.name===e.target.value);if(p)setForm(f=>({...f,...p}));}}><option value="" disabled>Custom map</option>{presets.map(p=><option key={p.name}>{p.name}</option>)}</select></label>
                {id==='dijkstra'&&<label>Stops<input value={form.nodes} maxLength={200} onChange={e=>setForm({...form,nodes:e.target.value,name:''})}/></label>}
                <label>{id==='dijkstra'?'Weighted roads [from, to, cost]':'Neighbors by stop (JSON)'}<textarea rows={2} maxLength={2400} value={form.graph} onChange={e=>setForm({...form,graph:e.target.value,name:''})}/></label>{input('Start stop','start',form,setForm)}</>:
                input(id==='tower_of_hanoi'?'Number of disks (1–7)':id==='hashmap'?'Starting key:value pairs':id==='graph'?'Starting stops':'Starting values (comma separated)','input',form,setForm)}
            {id==='binary_search'&&input('Search target','target',form,setForm)}
            <button className="studio-action"><Play size={15}/>{structure?'Create':'Run algorithm'}</button>
        </form>
        {structure&&<div className="classic-form"><h3>Operations</h3>
            {id==='graph'?<>{input('New stop','value',fields,setFields)}{input('From stop','from',fields,setFields)}{input('To stop','to',fields,setFields)}</>:<>
                {id==='hashmap'&&input('Key','key',fields,setFields)}
                {['array','linkedlist'].includes(id)&&input('Position','index',fields,setFields)}
                {input('Value','value',fields,setFields)}{id==='array'&&input('Second position for swap','other',fields,setFields)}
            </>}
            <div className="classic-operations">{ops.map(op=><button type="button" className="lab-secondary" key={op} disabled={!final} onClick={()=>apply(()=>structureMovie(run.model,op,op==='Swap'?{...fields,value:fields.other}:fields))}>{op}</button>)}</div>
            {!final&&<small>Operations unlock when this one finishes. Use “Go to completed state” to skip ahead.</small>}</div>}
        <button className="lab-secondary classic-reset" onClick={reset}><RotateCcw size={15}/> Reset scene</button>
        {error&&<p className="movie-inline-error" role="alert">{error}</p>}</>;
    const current=run.steps[cursor];
    const picked=current.actors.find(a=>a.id===inspected);
    return <LessonBoard controlDock studio="DSA Visualiser" back="/dsa-visualiser" title={topic.name} icon={id} question={topic.question} intro="Edit the input and run the playground. Watch the highlighted values, or pause and step through the explanation." why={topic.why} result={run.result} tools={tools} aside={<><h3>Switch topic</h3><select aria-label="Choose another DSA lesson" value={id} onChange={e=>navigate(url(e.target.value))}>{dsaTopics.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></>}>
        <div className="classic-playground"><div className="classic-heading"><span><StudioIcon name={id} size={17}/> {topic.name} playground</span>{document.fullscreenEnabled&&<button ref={expandButton} type="button" aria-pressed={expanded} onClick={toggleFullscreen}>{expanded?<Minimize2 size={16}/>:<Maximize2 size={16}/>} {expanded?'Exit fullscreen':'Expand playground'}</button>}</div>
            <StepWalk key={take} steps={run.steps} onFrame={setCursor} autoPlay={playingOnStart} controlsFirst intervalMs={2200} initialSpeed={speed} onSpeedChange={setSpeed} speeds={[.5,1,1.5,2,2.5,3,3.5,4,4.5,5]}>{(s,i,p)=><>
                <ClassicDSAStage steps={run.steps} topic={id} index={i} playback={p} inspect={inspect}/>
                <div className="movie-caption" aria-live={playingOnStart?'off':'polite'}><small>{s.phase}</small><h3>{s.title}</h3><p>{s.explanation}</p></div>
                <div className="movie-events"><small>At this stop</small>{s.state}</div>
                {picked&&<p className="bench-detail">Selected: <b>{picked.label}</b> {picked.tag} <button aria-label="Close inspection" onClick={()=>inspect(null)}>×</button></p>}
            </>}</StepWalk>
            <div className="classic-stats">{Object.entries(current.metrics||{}).map(([k,v])=><span key={k}>{k} <b>{v}</b></span>)}{id==='tower_of_hanoi'&&<span>Moves <b>{cursor} / {run.steps.length-1}</b></span>}</div>
            <details className="classic-history" open><summary>Operation log</summary><ol reversed>{[...history,...run.steps.slice(0,cursor+1).map(s=>s.title)].slice(-10).reverse().map((line,i)=><li key={i}>{line}</li>)}</ol></details>
        </div></LessonBoard>;
}
Workspace.propTypes={topic:PropTypes.object.isRequired};

export default function DSAVisualiser(){
    const {topicId}=useParams(),[search,setSearch]=useState('');const selected=dsaTopics.find(t=>t.id===topicId);
    if(topicId)return selected?<Workspace key={selected.id} topic={selected}/>:<Navigate to="/dsa-visualiser" replace/>;
    const shown=dsaTopics.filter(t=>(t.name+' '+t.question).toLowerCase().includes(search.toLowerCase()));
    return <main className="atlas-page"><div className="atlas-width"><header className="atlas-head"><span className="atlas-symbol"><StudioIcon name="dsa-visualiser" size={30}/></span><div><small>VisualWave / Data structures & algorithms</small><h1>DSA Visualiser</h1><p>Choose a structure to operate on, or run an algorithm in the classic 3D playground.</p></div></header>
        <label className="atlas-search"><Search size={17}/><span className="sr-only">Find a DSA lesson</span><input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Find a structure or algorithm…"/></label>
        {['Data structures','Algorithms'].map((group,i)=><section key={group}><h2 className="atlas-section">{group}</h2><div className="atlas-cards">{shown.filter(t=>Boolean(t.ops.length)===(i===0)).map(t=><Link key={t.id} to={url(t.id)} className="atlas-card"><span className="atlas-symbol"><StudioIcon name={t.id}/></span><h3>{t.name}</h3><p>{t.question}</p><b>Open playground <ArrowRight size={15}/></b></Link>)}</div></section>)}{!shown.length&&<p role="status">No matching lessons.</p>}</div></main>;
}
