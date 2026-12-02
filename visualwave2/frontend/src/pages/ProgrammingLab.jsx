import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Code2, Play, Pause, RotateCcw, StepBack } from 'lucide-react';
import { exampleCode, lessons } from '../lab/lessons';
import { stories } from '../lab/stories';
import { withContext, changedValues, stopTitle, pictureKey } from '../lab/walkthrough';
import guides from '../lab/guides.generated.json';
import './ProgrammingLab.css';
import StudioIcon from '../components/StudioIcon';
const TraceScene = lazy(()=>import('../lab/TraceScene'));

const names = {python:'Python', c:'C'};
const link = (lang,id) => `/programming/${lang}${id ? '/'+id : ''}`;

function Library({language}) {
    const [query,setQuery] = useState('');
    const visible = Object.entries(lessons).filter(([k]) => !language || k === language);
    return <main className="lab-shell"><div className="lab-width">
        <header className="lab-hero"><p className="eyebrow">VisualWave / Programming studio</p>
            <h1>See what your<br/><em>code does.</em></h1>
            <p>Pick a lesson. Watch one instruction at a time. Then change the code and see what changes on screen.</p>
        </header>
        <div className="catalog-tools"><div className="lab-tabs" aria-label="Filter by language">{[['','Both languages'],...Object.entries(names)].map(([k,v]) => <Link aria-current={(language || '')===k ? 'page' : undefined} key={k} to={k ? link(k) : '/programming'}>{v}</Link>)}</div>
            <label>Find a lesson<input type="search" placeholder="Try loops or pointers" value={query} onChange={e=>setQuery(e.target.value)}/></label></div>
        <div className="course-grid">{visible.map(([k,topics]) => {
            const matches = topics.filter(t=>(t.title+' '+t.intro).toLowerCase().includes(query.trim().toLowerCase()));
            return <section className="course-card" key={k}><span className="atlas-symbol"><StudioIcon name={k==='c'?'c_lang':k}/></span><p className="eyebrow">{topics.length} visual lessons</p><h2>{names[k]}</h2><p>{k==='c' ? 'Explore how a machine stores and changes information.' : 'Turn small instructions into useful everyday recipes.'}</p>
                <Link className="lab-primary" to={link(k,topics[0].id)}>Start with variables <ArrowRight size={16}/></Link>
                <ol>{matches.map(t=><li key={t.id}><Link to={link(k,t.id)}><span>{String(topics.indexOf(t)+1).padStart(2,'0')}</span>{t.title}<ArrowRight size={15}/></Link></li>)}</ol>
                {!matches.length && <p role="status">No matching lessons. Try another word.</p>}</section>;
        })}</div>
    </div></main>;
}

function Player({frames, source, lang, guided = false, propName}) {
    const [index,setIndex] = useState(0), [playing,setPlaying] = useState(false), [speed,setSpeed] = useState(1);
    const [spotlight,setSpotlight]=useState('');
    const heading = useRef(null), readNext = useRef(false), listing = useRef(null);
    const frame = frames[index], changes = changedValues(frame);
    const last = index === frames.length-1;
    const caption = frame.caption || (frame.printed ? 'The monitor shows what this instruction printed.' : changes.length ? 'Compare the saved values before and after this stop.' : `The program visits line ${frame.line}. No change to a displayed value was recorded here.`);
    useEffect(() => {
        if (!playing) return;
        if (last) { setPlaying(false); return; }
        const timer = setTimeout(() => setIndex(index+1),Math.max(4000,caption.split(/\s+/).length*350)/speed);
        return () => clearTimeout(timer);
    },[playing,index,last,speed,caption]);
    const seek = n => { setPlaying(false); setIndex(n); };
    const turnPage = n => { readNext.current = matchMedia('(max-width: 800px)').matches; seek(n); };
    useEffect(()=>{
        if (readNext.current) { heading.current.focus({preventScroll:true}); heading.current.scrollIntoView({block:'start'}); readNext.current=false; }
    },[index]);
    useEffect(() => {
        const el = listing.current, line = el?.children[frame.line-1];
        if (el?.clientHeight && line && (line.offsetTop < el.scrollTop || line.offsetTop+line.offsetHeight > el.scrollTop+el.clientHeight)) el.scrollTop = line.offsetTop-el.clientHeight/3;
    },[frame.line]);
    const togglePlay = () => { if (!playing && last) setIndex(0); setPlaying(!playing); };
    const id = guided ? 'walkthrough' : 'recorded-run';
    return <section id={id} aria-labelledby={id+'-title'} className="studio-panel walkthrough">
        <header className="scene-top"><h2 id={id+'-title'}>{guided && <span className="section-number" aria-hidden="true">02</span>}{guided ? 'Walk through it' : 'Your recorded run'}</h2><span className="step-count">Step {index+1} of {frames.length}</span></header>
        <progress className="walk-progress" aria-label="Walkthrough progress" value={index+1} max={frames.length}/>
        <div className="walk-layout"><div className="scene-notes" aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
            <h3 className="stop-title" ref={heading} tabIndex={-1}>{stopTitle(frame,changes)}</h3><p className="step-caption">{caption}</p>
            <p className="eyebrow">Instruction · line {frame.line}{!['main','<module>','program'].includes(frame.scope) ? ` · inside ${frame.scope}` : ''}</p>
            <code className="executed-line">{frame.instruction || source.split('\n')[frame.line-1]?.trim()}</code>
            {changes.length>0 && <dl className="change-list">{changes.map(({name,was,now})=>{
                const target = lang==='c' && frame.links?.find(([a])=>a===name)?.[1];
                return <div key={name}><dt>{name}</dt><dd>{was!==null ? <><small>Before: </small>{was} <span aria-hidden="true">→</span><small> After: </small></> : <small>First shown: </small>}<strong>{target ? `address of ${target}` : now}</strong></dd></div>;
            })}</dl>}
            {frame.links?.map(([a,b])=><p className="link-note" key={a+'/'+b}>{lang==='c' ? `Follow the arrow from ${a} to reach ${b}.` : `${a} and ${b} are two names for the same collection.`}</p>)}
            <h3>{frame.printed ? 'Just printed' : 'On the screen so far'}</h3><pre className="program-output">{frame.printed || frame.output || 'Nothing printed yet.'}</pre>
        </div><figure className="scene-stage"><Suspense fallback={<div className="trace-canvas">Opening 3D view…</div>}><TraceScene frame={frame} lang={lang} propName={propName} spotlight={spotlight}/></Suspense>
            <figcaption>{pictureKey(frame,lang,propName)}</figcaption></figure></div>
        <div className="walk-actions"><button className="lab-secondary" disabled={!index} onClick={()=>turnPage(index-1)} aria-label="Previous step"><StepBack size={16}/> Previous</button>
            <button className="lab-secondary" onClick={togglePlay} disabled={frames.length===1}>{playing ? <Pause size={16}/> : <Play size={16}/>} {playing ? 'Pause' : last ? 'Replay' : 'Play'}</button>
            <button className="lab-primary" disabled={last} onClick={()=>turnPage(index+1)}>Next step <ArrowRight size={16}/></button>
        </div><details className="walk-details"><summary>Playback controls and all values</summary>
            <div className="transport"><button aria-label="Restart" onClick={()=>seek(0)}><RotateCcw size={16}/></button>
                <select aria-label="Playback speed" value={speed} onChange={e=>setSpeed(Number(e.target.value))}>{[.5,1,2].map(n=><option key={n} value={n}>{n}×</option>)}</select><input type="range" aria-label="Visualization step" min="1" max={frames.length} value={index+1} onChange={e=>seek(Number(e.target.value)-1)}/></div>
            <p>Choose a name to mark its place on the stage.</p><dl className="value-list">{Object.entries(frame.cells).map(([k,v])=><div key={k}><dt><button aria-pressed={spotlight===k} onClick={()=>{setPlaying(false);setSpotlight(spotlight===k?'':k);}}>{k}</button></dt><dd>{v}</dd></div>)}</dl>
            <h3>All output through this step</h3><pre className="program-output">{frame.output || 'Nothing printed yet.'}</pre></details>
        {guided && <details className="walk-details"><summary>See the whole program</summary><pre ref={listing} className="source-list" tabIndex={0} aria-label="Example source code">{source.split('\n').map((line,i)=><span key={i} data-active={frame.line===i+1}><b>{i+1}</b>{line || ' '}</span>)}</pre></details>}
    </section>;
}

function Workshop({lang,topic}) {
    const navigate = useNavigate(), topics = lessons[lang], position = topics.indexOf(topic);
    const example = exampleCode(topic,lang);
    const draftKey = `visualwave:draft:${lang}:${topic.id}`;
    const [draft] = useState(()=>{ try {return JSON.parse(sessionStorage.getItem(draftKey)) || {};} catch {return {};} });
    const [editorOpen,setEditorOpen] = useState(false);
    const [source,setSource] = useState(typeof draft.source==='string' ? draft.source : example), [input,setInput] = useState(typeof draft.input==='string' ? draft.input : topic.input);
    const [trace,setTrace] = useState([]), [error,setError] = useState(''), [busy,setBusy] = useState(false);
    const request = useRef(null), editor = useRef(null), sourceField = useRef(null);
    const frames = guides[lang][topic.id], story = stories[lang][topic.id];
    const propName = {variables:'coins',for_loop:'total',loops:'boxes',c_bit_manipulation:'lights'}[topic.id];
    useEffect(() => () => request.current?.abort(),[]);
    useEffect(()=>{try {if (source===example && input===topic.input) sessionStorage.removeItem(draftKey); else sessionStorage.setItem(draftKey,JSON.stringify({source,input}));} catch { /* Storage may be unavailable in private browsing. */ }},[source,input,topic,example,draftKey]);
    function clearRun() { request.current?.abort(); request.current=null; setBusy(false); setError(''); setTrace([]); }
    function openEditor() {
        editor.current.open = true;
        editor.current.scrollIntoView({block:'start'});
        sourceField.current.focus({preventScroll:true});
    }
    async function run() {
        clearRun(); const controller = new AbortController(); request.current=controller; setBusy(true);
        try {
            const {runProgram} = await import('../lab/runner');
            const result = await runProgram(lang, source, input, controller.signal);
            if (controller.signal.aborted) return;
            const steps = result.steps;
            if (!steps.length && !result.error) steps.push({line:1,scope:'program',cells:{},output:result.output,caption:'The program finished without any traceable statements.'});
            setTrace(withContext(steps)); setError(result.error || '');
        } catch (e) { if (!controller.signal.aborted) setError(e.message); }
        finally { if (request.current === controller) { setBusy(false); request.current=null; } }
    }
    return <main className="lab-shell lesson-shell"><div className="lab-width">
        <header className="workshop-head"><div><div className="lesson-crumb"><Link className="back-link" to={link(lang)}><ArrowLeft size={15}/> {names[lang]} lessons</Link><span>Lesson {position+1} of {topics.length}</span></div><h1>{topic.title}</h1></div>
            <label>Jump to lesson<select value={topic.id} onChange={e=>navigate(link(lang,e.target.value))}>{topics.map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</select></label></header>
        <nav className="board-jumps" aria-label="On this lesson page"><a href="#question">1. Question</a><a href="#walkthrough">2. Walkthrough</a><a href="#why-it-works">3. Why it works</a></nav>
        <div className="lesson-board">
            <section id="question" className="question-card" aria-labelledby="question-title">
                <h2 id="question-title"><span className="section-number" aria-hidden="true">01</span> The question</h2>
                <p className="lesson-question">{story.question}</p><p className="question-context">{topic.intro}</p>
                {topic.input && <p className="lesson-input">Keyboard input: <code>{topic.input}</code></p>}
            </section>
            <Player frames={frames} source={example} lang={lang} propName={propName} guided/>
            <section id="why-it-works" className="studio-panel answer-card" aria-labelledby="answer-title">
                <h2 id="answer-title"><span className="section-number" aria-hidden="true">03</span> Why it works</h2>
                <p>{story.answer}</p><div className="example-result"><h3>Final output of the example</h3><pre className="program-output">{frames.at(-1).output}</pre></div>
                <div className="experiment"><h3>Try one change</h3><p>{story.experiment}</p><button className="lab-primary" onClick={openEditor}>Try it in the editor <ArrowRight size={15}/></button></div>
                {guides.models[lang].includes(topic.id) && <Link className="back-link" to={link(lang,topic.id)+'/model'}>Explore the 3D concept model <ArrowRight size={15}/></Link>}
            </section>
        </div>
        <details ref={editor} className="studio-panel lesson-editor" onToggle={e=>{
            setEditorOpen(e.currentTarget.open);
            if (!e.currentTarget.open && request.current) clearRun();
        }}><summary><Code2 size={18}/> Write & run code</summary>
            <div className="studio-grid"><section className="code-panel"><p className="eyebrow">Your playground</p><h2>{lang==='c' ? 'lesson.c' : 'lesson.py'}</h2>
                <p><strong>Try one change:</strong> {story.experiment}</p>
                <label>Source code<textarea ref={sourceField} className="editor" spellCheck={false} maxLength={8000} value={source} onChange={e=>{clearRun(); setSource(e.target.value);}}/></label>
                <label>Program input <small>(one answer per line)</small><textarea rows={2} maxLength={2048} value={input} onChange={e=>{clearRun(); setInput(e.target.value);}}/></label>
                <div className="editor-actions"><button className="lab-primary" disabled={!source.trim()} onClick={busy ? clearRun : run}>{busy ? 'Stop run' : 'Run & animate'}</button><button className="lab-secondary" onClick={()=>{clearRun(); setSource(example);setInput(topic.input);}}>Restore example</button></div>
                <small>{lang==='c' ? 'PicoC supports a teaching subset of C, including pointers, structs and virtual files.' : 'Python runs locally with its bundled standard library and temporary files.'} Up to 240 steps per run.</small>
                {busy && <p role="status">Loading language tools and recording your run…</p>}{error && <p role="alert" className="lab-error">{error}</p>}
            </section>{editorOpen && (trace.length ? <Player frames={trace} source={source} lang={lang} propName={propName}/> : <section className="empty-stage"><Code2 size={42}/><h2>Your run appears here</h2><p>Choose <strong>Run & animate</strong>. The recording will wait at the first step for you.</p></section>)}</div>
        </details>
        <footer className="lesson-footer"><Link to="/programming">All programming lessons</Link>{topics[position+1] && <Link to={link(lang,topics[position+1].id)}>Next: {topics[position+1].title} <ArrowRight size={15}/></Link>}</footer>
    </div></main>;
}

export default function ProgrammingLab() {
    const {language,topicId} = useParams();
    if (language && !Object.hasOwn(lessons,language)) return <Navigate replace to="/programming"/>;
    if (!topicId) return <Library language={language}/>;
    const topic = lessons[language].find(t=>t.id===topicId);
    return topic ? <Workshop key={language+'/'+topicId} lang={language} topic={topic}/> : <Navigate replace to={link(language)}/>;
}
Library.propTypes = {language:PropTypes.string};
Player.propTypes = {frames:PropTypes.arrayOf(PropTypes.object).isRequired,source:PropTypes.string,lang:PropTypes.string,guided:PropTypes.bool,propName:PropTypes.string};
Workshop.propTypes = {lang:PropTypes.string.isRequired, topic:PropTypes.object.isRequired};
