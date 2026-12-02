import {useEffect,useMemo,useRef,useState} from 'react';
import {ArrowRight,Languages,ScanText} from 'lucide-react';
import {API_URL} from '../services/api';
import {analyzeSentence,examples,languages,sentenceSteps} from '../data/sentenceModel';
import StepWalk from '../components/StepWalk';
import BenchScene from '../components/BenchScene';
import InputHistory from '../components/InputHistory';
import BatchInput from '../components/BatchInput';
import DynamicInputPanel from '../components/DynamicInputPanel';

async function translate(text,source,target,signal){
    if(globalThis.Translator){
        const pair={sourceLanguage:source,targetLanguage:target};let translator;
        try{if(await globalThis.Translator.availability(pair)==='available'){
            translator=await globalThis.Translator.create({...pair,signal});const value=await translator.translate(text,{signal});if(value.trim())return {translation:value,origin:'On-device translation'};
        }}catch{signal.throwIfAborted();}finally{translator?.destroy();}
    }
    const res=await fetch(`${API_URL}/nlp-generate`,{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.any([signal,AbortSignal.timeout(30000)]),body:JSON.stringify({text,source_lang:source,target_lang:target,sentence_only:true})});
    const data=await res.json().catch(()=>null), value=data?.metadata?.translated_text;
    if(!res.ok || typeof value!=='string'||!value.trim())throw Error(typeof data?.detail==='string'?data.detail:'Translation is unavailable. The local analysis still works.');
    return {translation:value,origin:'Translation service'};
}
const message=e=>e.name==='TimeoutError'?'Translation timed out. You can still explore the local word analysis.':e.message;
export default function NLPVisualiser(){
    const [draft,setDraft]=useState(examples[0].text),[source,setSource]=useState('en'),[target,setTarget]=useState('es');
    const [run,setRun]=useState(()=>analyzeSentence(examples[0].text,'en','es')),[revision,resetWalk]=useState(0),[selected,select]=useState(null);
    const [error,setError]=useState(''),[busy,setBusy]=useState(false),[lookup,setLookup]=useState(null),[queue,setQueue]=useState([]);
    const [ownWords,setOwnWords]=useState('');
    const job=useRef(null),wordJob=useRef(null);
    const steps=useMemo(()=>sentenceSteps(run),[run]);
    useEffect(()=>()=>{job.current?.abort();wordJob.current?.abort();},[]);
    async function start(text,from=source,to=target,remaining=[]){
        let model;try{model=analyzeSentence(text,from,to);}catch(e){setError(e.message);return;}
        job.current?.abort();wordJob.current?.abort();const controller=new AbortController();job.current=controller;
        setError('');setLookup(null);select(null);setOwnWords('');setDraft(text);setSource(from);setTarget(to);setRun(model);resetWalk(v=>v+1);setQueue(remaining);setBusy(!model.translation);
        if(model.translation)return;
        try{const translated=await translate(text,from,to,controller.signal);if(!controller.signal.aborted)setRun({...model,...translated});}
        catch(e){if(!controller.signal.aborted)setError(message(e));}
        finally{if(!controller.signal.aborted)setBusy(false);}
    }
    function choose(id){wordJob.current?.abort();setLookup(null);select(id);}
    const word=run.tokens.find(t=>t.id===selected), known=word&&Object.hasOwn(run.words,word.word)?run.words[word.word]:null;
    async function lookupWord(){if(!word?.isWord)return;wordJob.current?.abort();const ctrl=new AbortController();wordJob.current=ctrl;setLookup('Looking up…');try{const w=await translate(word.raw,run.source,run.target,ctrl.signal);if(!ctrl.signal.aborted)setLookup(w.translation);}catch(e){if(!ctrl.signal.aborted)setLookup(message(e));}}
    const nextSentence=()=>{if(queue.length)start(queue[0],run.source,run.target,queue.slice(1));};
    return <main className="atlas-page"><div className="atlas-width">
        <header className="atlas-head"><span className="atlas-symbol"><Languages size={32}/></span><div><small>VisualWave / Language processing</small><h1>Sentence workbench</h1><p>Split a message into pieces, inspect a word, then see what changes when you translate the whole thought.</p></div></header>
        <div className="atlas-question"><small>01 · The question</small><h2>Does translating each word tell the same story as translating the sentence?</h2><p>Start with the example already on the bench, or bring your own sentence.</p></div>
        <div className="sentence-desk"><div className="sentence-input"><form className="sentence-form" onSubmit={e=>{e.preventDefault();start(draft);}}><label>Your sentence<textarea rows={2} maxLength={500} required value={draft} onChange={e=>setDraft(e.target.value)}/></label>
            <div className="language-pair"><label>From<select value={source} onChange={e=>{const v=e.target.value;if(v===target)setTarget(source);setSource(v);}}>{Object.entries(languages).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label><ArrowRight size={17}/><label>To<select value={target} onChange={e=>setTarget(e.target.value)}>{Object.entries(languages).filter(([k])=>k!==source).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label><button className="studio-action" disabled={!draft.trim()}><ScanText size={17}/> Analyze sentence</button></div></form>
        <div className="sample-strip"><b>Worked examples</b>{examples.map(e=><button key={e.name} onClick={()=>start(e.text,'en','es')}>{e.name}</button>)}</div>
        {error&&<p className="studio-error" role="alert">{error}</p>}</div>
        <StepWalk key={revision} steps={steps} onComplete={queue.length?nextSentence:undefined}>{(s,i,p)=><><div className="step-caption-box" aria-live="polite"><h3>{s.title}</h3><p>{s.explanation}</p></div><div className="before-after"><div><small>{s.before}</small><p dir="auto">{s.left}</p></div><ArrowRight size={17}/><div><small>{s.after}</small><p dir="auto">{s.right}</p></div></div><BenchScene lanes={s.lanes} previous={steps[i-1]?.lanes} playback={p} selected={selected} onSelect={choose}/></>}</StepWalk>
            <aside className="atlas-aside"><small>03 · Why it works</small><h2>Meaning in context</h2><p>{run.why}</p><h3>{languages[run.target]} · {run.origin||'whole sentence'}</h3><output role="status" dir="auto">{run.translation || (busy?'Translating the original sentence…':'No provider result available.')}</output>
                <details><summary>Compare your own wording</summary><form onSubmit={e=>{e.preventDefault();if(!ownWords.trim())return;job.current?.abort();setBusy(false);setError('');setRun({...run,translation:ownWords.trim(),origin:'Learner-provided',why:'Compare your wording with the original sentence. Which words convey the same idea, and which change position?'});}}><label>Your {languages[run.target]} version<textarea rows={2} maxLength={500} value={ownWords} onChange={e=>setOwnWords(e.target.value)}/></label><button className="studio-action" disabled={!ownWords.trim()}>Compare wording</button></form></details>
                <label>Inspect a source token<select value={word?.id||''} onChange={e=>choose(e.target.value)}><option value="">Choose a token</option>{run.tokens.map((t,i)=><option key={t.id} value={t.id}>{i+1}. {t.raw}</option>)}</select></label>
                {word&&<div className="word-inspector"><h3 dir="auto">{word.raw}</h3><p>{word.isWord?`Normalized: ${word.word} · Comparison form: ${word.root}`:'Punctuation or symbol: kept with the original sentence.'}</p>{word.isWord&&(known?<p>Possible meaning in isolation: <b>{known}</b></p>:<><button onClick={lookupWord} disabled={lookup==='Looking up…'}>Look up this word alone</button>{lookup&&<p role="status" dir="auto">{lookup}</p>}</>)}</div>}
                {queue.length>0&&<button className="studio-action" onClick={nextSentence}>Next sentence ({queue.length} remaining)</button>}
            </aside></div>
        <details className="atlas-disclosure"><summary>More input tools · generator, saved inputs and batches</summary><div className="input-toolbox"><DynamicInputPanel inputMode="auto" onInputGenerated={(text,from='en',to=target)=>{setDraft(text);const src=Object.hasOwn(languages,from)?from:'en';setSource(src);setTarget(Object.hasOwn(languages,to)&&to!==src?to:src==='es'?'en':'es');}} currentText={draft} sourceLang={source} targetLang={target}/><InputHistory onSelectHistory={setDraft} currentText={run.text}/><BatchInput isVisible onBatchProcess={items=>{if(items.some(s=>s.length>500)){setError('Each batch sentence must be 500 characters or fewer.');return;}start(items[0],source,target,items.slice(1));}}/></div></details>
    </div></main>;
}
