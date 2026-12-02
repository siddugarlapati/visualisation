import {lazy,Suspense} from 'react';
import PropTypes from 'prop-types';
import StepWalk from './StepWalk';
const ConceptScene=lazy(()=>import('./ConceptScene'));

// Describe the recorded commands rather than inventing an event when a phase is explanatory.
function cue(frames,index){const calls=frames[index].calls,cues=[],names=new Map(),arrays=new Map();
    for(let i=0;i<=index;i++)for(const [op,a,b,c] of frames[i].calls){let text;
    if(op==='reset'){names.clear();arrays.clear();}
    if(op==='graphCreateNode')names.set(a,String(b).replaceAll('\n',' '));
    if(op==='createArrayAPI'&&Array.isArray(b))arrays.set(a,[...b]);
    const row=arrays.get(a);
    if(row&&op==='arrayUpdate')row[b]=c;if(row&&op==='arrayInsert')row.splice(b,0,c);if(row&&op==='arraySwap')[row[b],row[c]]=[row[c],row[b]];
    if(i!==index)continue;
    if(op==='graphConnect'||op==='graphConnectWeighted'||op==='traceConnection')text=`${names.get(a)||a} → ${names.get(b)||b}`;
    else if(op==='graphCreateNode')text=`Place ${String(b).replaceAll('\n',' ')}`;
    else if(op==='arrayMovePointer')text=`${c} points to position ${b}${row?.[b]!=null?` (${row[b]})`:''}`;
    else if(op==='arrayUpdate'||op==='arrayInsert')text=`${a}[${b}] ← ${c}`;
    else if(op==='arraySwap')text=`Swap ${a}[${b}] ↔ ${a}[${c}]`;
    else if(op==='createArrayAPI'&&Array.isArray(b))text=`${a}: [${b.join(', ')}]`;
    else if(op==='arrayHighlight')text=`Read ${a}[${b}]${row?.[b]!=null?` = ${row[b]}`:''}`;
    else if((op==='highlight'||op==='pulse')&&names.has(a))text=`Inspect ${names.get(a)}`;
    if(text)cues.push(text);
    }return [...new Set(cues)].slice(-3).join(' · ') || (calls.length?'Watch the marked object in this phase.':'Reading stop: the picture stays the same while you inspect it.');}
export default function ConceptWalk({frames}){return <StepWalk steps={frames}>{(s,i,p)=><><div className="movie-caption" aria-live="polite"><small>{s.calls.length?'Model action':'Observe'}</small><h3>{s.title}</h3><p>{s.explanation}</p></div><Suspense fallback={<p>Opening the 3D stage…</p>}><ConceptScene frames={frames} index={i} playback={p}/></Suspense><div className="movie-events"><small>Look for</small>{cue(frames,i)}</div>{s.python_code&&<details className="walk-details"><summary>Code for this phase</summary><pre className="program-output">{s.python_code}</pre></details>}</>}</StepWalk>;}
ConceptWalk.propTypes={frames:PropTypes.array.isRequired};
