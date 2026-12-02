import {lazy,Suspense,useEffect,useRef,useState} from 'react';
import {Link,Navigate,useLocation,useParams} from 'react-router-dom';
import {ArrowLeft,ArrowRight,Search,Sparkles} from 'lucide-react';
import PropTypes from 'prop-types';
import {LANGUAGES,TOPICS_BY_LANGUAGE} from '../data/conceptTopics';
import framesByLanguage from '../data/conceptFrames.generated.json';
import StudioIcon from '../components/StudioIcon';
import LessonBoard from '../components/LessonBoard';
import ConceptWalk from '../components/ConceptWalk';
import {generateVisualization} from '../services/geminiService';
const CppWorkshop=lazy(()=>import('../components/CppWorkshop'));
const pathFor=(id,topic='')=>`${id==='python'||id==='c_lang'?'/programming/'+(id==='c_lang'?'c':'python'):'/concept-visualiser/'+id}${topic?'/'+topic:''}`;
const glyphFor=(t,lang)=>t.glyph || (/sort|filter|lambda/i.test(t.title)?'filter':/pointer|ownership|auth/i.test(t.title)?'key':/branch|inherit|recurs|tree/i.test(t.title)?'branch':/class|object|component/i.test(t.title)?'badge':/file|stream/i.test(t.title)?'read':/array|list|stack|queue/i.test(t.title)?'containers':lang);
const sketches={badge:['blueprint','Design','badge','Object'],branch:['bell','Call','dog','Override'],stamp:['blueprint','Recipe','stamp','Typed function'],containers:['ticket','Scan','containers','Store'],key:['key','Owner','camera','Resource'],package:['parcel','Buffer','containers','New owner'],lock:['lock','Guard','unlock','Release'],filter:['ticket','Values','filter','First match']};
function TopicCard({domain,topic,index}){
    const sketch=topic.simulate && sketches[topic.glyph];
    return <Link className={`atlas-card ${sketch?'sketch-card':''}`} to={pathFor(domain.id,topic.id)}>
        {sketch?<div className="card-sketch" aria-hidden="true"><div><StudioIcon name={sketch[0]} size={28}/><span>{sketch[1]}</span></div><ArrowRight size={18}/><div><StudioIcon name={sketch[2]} size={28}/><span>{sketch[3]}</span></div></div>:<span className="atlas-symbol"><StudioIcon name={glyphFor(topic,domain.id)} size={26}/></span>}
        <small>{domain.label} · {String(index+1).padStart(2,'0')}</small><h3>{topic.title}</h3><p>{topic.desc}</p><b>{sketch?'Open experiment':'Open model'} <ArrowRight size={15}/></b></Link>;
}
TopicCard.propTypes={domain:PropTypes.object.isRequired,topic:PropTypes.object.isRequired,index:PropTypes.number.isRequired};

function AIGuide({onGuide}){
    const [query,setQuery]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');const active=useRef(true);
    useEffect(()=>{active.current=true;return()=>{active.current=false;};},[]);
    return <details className="atlas-disclosure"><summary><Sparkles size={17}/> Ask for an AI-generated concept</summary><form onSubmit={async e=>{e.preventDefault();if(!query.trim()||busy)return;setBusy(true);setError('');try{const g=await generateVisualization(query.trim());if(active.current)onGuide(g);}catch(err){if(active.current)setError(err.message);}finally{if(active.current)setBusy(false);}}}>
        <label>Concept to explain<input required maxLength={240} placeholder="For example, a B+ tree index" value={query} onChange={e=>setQuery(e.target.value)}/></label><button className="studio-action" disabled={busy}>{busy?'Generating…':'Generate guide'}</button>{error&&<p role="alert">{error}</p>}</form></details>;
}
AIGuide.propTypes={onGuide:PropTypes.func.isRequired};

export default function ConceptVisualiser(){
    const {language,topicId}=useParams(), aux=useLocation().pathname.startsWith('/programming/');
    const id=language==='c'?'c_lang':language, domain=LANGUAGES.find(d=>d.id===id);
    const [query,setQuery]=useState(''),[ai,setAI]=useState(null),[started,setStarted]=useState(!aux);
    const topic=ai || (domain && TOPICS_BY_LANGUAGE[id]?.find(t=>t.id===topicId));
    if(language&&!domain || topicId&&!topic)return <Navigate replace to="/concept-visualiser"/>;
    if(!aux && !ai && ['c_lang','python'].includes(id))return <Navigate replace to={pathFor(id,topicId)}/>;
    if(topic?.simulate)return <Suspense fallback={<p className="atlas-page" role="status">Opening workbench…</p>}><CppWorkshop topic={topic}/></Suspense>;
    if(topic){const frames=ai?.frames || framesByLanguage[id][topicId];return <LessonBoard studio={ai?'Back to topics':aux?'Back':`${domain.label} topics`} back={ai?()=>setAI(null):aux?pathFor(id,topic.id):pathFor(id)} icon={glyphFor(topic,id)} title={topic.title} question={`What happens in ${topic.title}?`} intro={topic.desc} why={frames.at(-1).explanation} aside={<details className="walk-details"><summary>Example code</summary><pre className="program-output">{topic.code}</pre></details>}>{started?<ConceptWalk frames={frames}/>:<button className="studio-action" onClick={()=>setStarted(true)}>Start model</button>}</LessonBoard>;}
    const domains=domain?[domain]:LANGUAGES, needle=query.trim().toLowerCase();
    const results=domains.flatMap(d=>(TOPICS_BY_LANGUAGE[d.id]||[]).filter(t=>`${t.title} ${t.desc} ${d.label}`.toLowerCase().includes(needle)).map(t=>[d,t]));
    return <main className="atlas-page"><div className="atlas-width">
        {domain&&<Link className="studio-back" to="/concept-visualiser"><ArrowLeft size={16}/> All domains</Link>}
        <header className="atlas-head"><span className="atlas-symbol"><StudioIcon name={id||'concept-visualiser'} size={32}/></span><div><small>VisualWave / Concept studio</small><h1>{domain?`${domain.label} experiments`:'Explore a concept'}</h1><p>{id==='cpp'?'Build objects, hand over a resource, or test a rule. Each experiment connects a C++ instruction to a visible change.':'Choose a subject or search for a question. Each model opens with an explanation and controls for taking one step at a time.'}</p></div></header>
        <label className="atlas-search"><Search size={18}/><span className="sr-only">Find a topic</span><input type="search" placeholder={domain?`Find a ${domain.label} topic…`:'Search across all topics…'} value={query} onChange={e=>setQuery(e.target.value)}/></label>
        {!domain&&!needle?<><div className="atlas-features"><Link to="/concept-visualiser/cpp"><StudioIcon name="containers"/><strong>C++ object workbench</strong><span>8 hands-on experiments</span><ArrowRight/></Link><Link to="/nlp-visualiser"><StudioIcon name="nlp-visualiser"/><strong>Sentence workbench</strong><span>Follow a word into a translation</span><ArrowRight/></Link></div><h2 className="atlas-section">Browse domains</h2><div className="atlas-cards">{domains.map(d=><Link className="atlas-card" key={d.id} to={pathFor(d.id)}><span className="atlas-symbol"><StudioIcon name={d.id}/></span><h3>{d.label}</h3><p>{d.desc}</p><b>Explore lessons <ArrowRight size={15}/></b></Link>)}</div></>:<><h2 className="atlas-section">{results.length} {results.length===1?'topic':'topics'}</h2><div className="atlas-cards">{results.map(([d,t],i)=><TopicCard key={d.id+t.id} domain={d} topic={t} index={i}/>)}</div>{!results.length&&<p role="status">No matching topics. Try a different word.</p>}</>}
        <AIGuide onGuide={setAI}/></div></main>;
}
