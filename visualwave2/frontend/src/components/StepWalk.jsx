import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import StudioIcon from './StudioIcon';

export default function StepWalk({steps, children, onComplete, onFrame, initialIndex=0, autoPlay=false, intervalMs, speeds=[.5,1,2],initialSpeed=1,onSpeedChange,controlsFirst=false}) {
    const [index,setIndex]=useState(initialIndex), [play,setPlay]=useState(autoPlay), [speed,setSpeed]=useState(initialSpeed),[replay,setReplay]=useState(0),[paused,setPaused]=useState(false);
    const heading=useRef(null);
    const last=index===steps.length-1;
    useEffect(()=>{onFrame?.(index);},[index,onFrame]);
    useEffect(()=>{
        if (!play) return;
        const timer=setTimeout(()=>{if(last){setPlay(false);onComplete?.();}else setIndex(index+1);},(intervalMs??Math.max(3000,steps[index].explanation.split(/\s+/).length*300))/speed);
        return ()=>clearTimeout(timer);
    },[index,last,onComplete,play,speed,steps,intervalMs]);
    const go=n=>{setPlay(false);setPaused(false);if(n===index)setReplay(r=>r+1);setIndex(n);if(heading.current.getBoundingClientRect().top<(matchMedia('(max-width:960px)').matches?120:64)){heading.current.focus({preventScroll:true});heading.current.scrollIntoView({block:'start'});}};
    const transport=<div className="studio-controls">
        <button disabled={!index} onClick={()=>go(index-1)}><ArrowLeft size={16}/> Previous</button>
        <button onClick={()=>{if(last&&!play){setIndex(0);setReplay(r=>r+1);}setPaused(play);setPlay(!play);}}>{play?<Pause size={16}/>:last?<RotateCcw size={16}/>:<Play size={16}/>} {play?'Pause':last?'Replay':'Play'}</button>
        <button aria-label="Replay this phase" title="Replay this phase" onClick={()=>go(index)}><RotateCcw size={16}/></button>
        <select aria-label="Playback speed" value={speed} onChange={e=>{setSpeed(+e.target.value);onSpeedChange?.(+e.target.value);}}>{speeds.map(n=><option key={n} value={n}>{n}×</option>)}</select>
        <button className="studio-action" disabled={last} onClick={()=>go(index+1)}>Next step <ArrowRight size={16}/></button>
    </div>;
    return <section className="step-walk" aria-label="Walk through it">
        <div className="walk-title"><h2 ref={heading} tabIndex={-1}>Walk through it</h2><span>Step {index+1} of {steps.length}</span></div>
        {steps.length<=10?<div className="step-rail" aria-label="Choose a step">{steps.map((s,i)=><button type="button" key={i} aria-current={i===index?'step':undefined} title={s.title} aria-label={`Step ${i+1}: ${s.title}`} onClick={()=>go(i)}>{s.glyph?<><StudioIcon name={s.glyph} size={15}/>{s.short}</>:i+1}</button>)}</div>:<label className="movie-scrub">Seek a phase<input type="range" min={1} max={steps.length} value={index+1} onChange={e=>go(+e.target.value-1)}/><button type="button" onClick={()=>go(steps.length-1)}>See result</button></label>}
        {onFrame&&steps.length<=10&&!last&&<button className="movie-finish" onClick={()=>go(steps.length-1)}>Go to completed state →</button>}
        {controlsFirst&&transport}{children(steps[index],index,{speed,replay,paused})}{!controlsFirst&&transport}
    </section>;
}
StepWalk.propTypes={steps:PropTypes.array.isRequired,children:PropTypes.func.isRequired,onComplete:PropTypes.func,onFrame:PropTypes.func,initialIndex:PropTypes.number,autoPlay:PropTypes.bool,intervalMs:PropTypes.number,speeds:PropTypes.arrayOf(PropTypes.number),initialSpeed:PropTypes.number,onSpeedChange:PropTypes.func,controlsFirst:PropTypes.bool};
