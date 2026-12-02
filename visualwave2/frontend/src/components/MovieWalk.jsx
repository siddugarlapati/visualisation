import {useState} from 'react';
import PropTypes from 'prop-types';
import StepWalk from './StepWalk';
import MovieStage from './MovieStage';

export default function MovieWalk({steps,onFrame,initialIndex=0}){
    const [inspect,setInspect]=useState(null);
    return <StepWalk steps={steps} onFrame={onFrame} initialIndex={initialIndex}>{(s,i,p)=>{
        const object=s.actors.find(a=>a.id===inspect?.id);
        const before=steps[i-1]?.state;
        return <><div className="movie-caption" aria-live="polite"><small>{s.phase}</small><h3>{s.title}</h3><p>{s.explanation}</p></div><MovieStage steps={steps} index={i} playback={p} inspect={setInspect}/><div className="movie-events">{before&&before!==s.state&&<div><small>Previous stop</small>{before}</div>}<div><small>At this stop</small>{s.state}</div></div>{object&&<div className="bench-detail"><b>{object.label}</b> · {object.note||object.tag||'Selected object'} <button aria-label="Close inspection" onClick={()=>setInspect(null)}>×</button></div>}</>;
    }}</StepWalk>;
}
MovieWalk.propTypes={steps:PropTypes.array.isRequired,onFrame:PropTypes.func,initialIndex:PropTypes.number};
