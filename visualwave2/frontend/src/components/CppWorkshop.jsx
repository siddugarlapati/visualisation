import {useMemo,useState} from 'react';
import {Link} from 'react-router-dom';
import PropTypes from 'prop-types';
import {ArrowRight} from 'lucide-react';
import BenchScene from './BenchScene';
import StepWalk from './StepWalk';
import {cppTopics} from '../data/topics/topics_cpp';
import LessonBoard from './LessonBoard';

export default function CppWorkshop({topic}){
    const [choice,setChoice]=useState(topic.choices[0]),[selected,select]=useState(null);
    const demo=useMemo(()=>topic.simulate(choice),[topic,choice]);
    const next=cppTopics[cppTopics.indexOf(topic)+1];
    return <LessonBoard studio="C++ experiments" back="/concept-visualiser/cpp" title={topic.title} icon={topic.glyph} question={topic.question} intro={topic.desc} why={demo.why} result={demo.result} aside={<><details className="walk-details"><summary>See the C++17 program</summary><pre className="program-output">{demo.code}</pre></details>{next&&<Link className="studio-back" to={'/concept-visualiser/cpp/'+next.id}>Next: {next.title} <ArrowRight size={16}/></Link>}</>}>
        <fieldset className="experiment-options"><legend>Change the experiment</legend>{topic.choices.map(c=><button key={c} aria-pressed={c===choice} onClick={()=>{setChoice(c);select(null);}}>{c}</button>)}</fieldset>
        <StepWalk key={choice} steps={demo.steps}>{(s,i,p)=><><div className="step-caption-box" aria-live="polite"><h3>{s.title}</h3><p>{s.explanation}</p><code>{s.line}</code></div><BenchScene lanes={s.lanes} previous={demo.steps[i-1]?.lanes} playback={p} selected={selected} onSelect={select}/></>}</StepWalk></LessonBoard>;
}
CppWorkshop.propTypes={topic:PropTypes.object.isRequired};
