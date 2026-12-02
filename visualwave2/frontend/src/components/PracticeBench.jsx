import {useMemo,useState} from 'react';
import PropTypes from 'prop-types';
import FitPlot from './FitPlot';
import {ArrowLeft} from 'lucide-react';
import {clusterSteps,regressionSteps,twoSum} from '../data/practiceModels';
import BenchScene from './BenchScene';
import StepWalk from './StepWalk';
import StudioIcon from './StudioIcon';
import LessonBoard from './LessonBoard';

export function PairBench({onBack}){
    const [numbers,setNumbers]=useState('2, 7, 11, 15'),[target,setTarget]=useState('9'),[data,setData]=useState({values:[2,7,11,15],target:9}),[error,setError]=useState(''),[selected,select]=useState(null);
    const {steps,pair}=useMemo(()=>twoSum(data.values,data.target),[data]);
    return <main className="atlas-page"><div className="atlas-width"><button className="studio-back" onClick={onBack}><ArrowLeft size={16}/> Problem studio</button><header className="atlas-head"><span className="atlas-symbol"><StudioIcon name="leetcode-visualiser"/></span><div><small>Worked problem / runs locally</small><h1>Two Sum detective</h1></div></header><div className="atlas-question"><small>The question</small><h2>Which two tiles make {data.target} together?</h2><p>A tile cannot be used twice. A second tile with the same number is allowed.</p></div>
        <form className="sample-strip practice-form" onSubmit={e=>{e.preventDefault();const parts=numbers.split(',').map(s=>s.trim());if(!/^-?\d+$/.test(target)||parts.length<2||parts.length>10||[target,...parts].some(s=>!/^[-]?\d{1,5}$/.test(s))){setError('Use 2–10 comma-separated integers and an integer target (up to 5 digits each).');return;}setError('');select(null);setData({values:parts.map(Number),target:Number(target)});}}><label>Number tiles<input value={numbers} onChange={e=>setNumbers(e.target.value)} maxLength={80}/></label><label>Target<input value={target} onChange={e=>setTarget(e.target.value)} maxLength={6}/></label><button className="studio-action">Use these tiles</button></form>{error&&<p role="alert">{error}</p>}
        <div className="atlas-board"><StepWalk key={JSON.stringify(data)} steps={steps}>{s=><><div className="step-caption-box"><h3>{s.title}</h3><p>{s.explanation}</p></div><BenchScene lanes={s.lanes} selected={selected} onSelect={select}/></>}</StepWalk><aside className="atlas-aside"><small>Why it works</small><h2>Remember the missing partner</h2><p>For each number, subtract it from the target. If that partner appeared earlier, you have two different positions. Checking before storing is what makes repeated numbers work correctly.</p><h3>Completed example</h3><output>{pair?`Positions ${pair.join(' and ')}`:'No pair'}</output></aside></div></div></main>;
}
PairBench.propTypes={onBack:PropTypes.func.isRequired};

export function FitBench({cluster,onBack}){
    const [last,setLast]=useState(cluster?10:11),[selected,select]=useState(0);
    const points=useMemo(()=>cluster?[[1,2],[2,3],[2.5,2],[4,8],[4.5,9],[5,last]]:[[1,2],[2,5],[3,6],[4,9],[5,last]],[last,cluster]);
    const steps=useMemo(()=>cluster?clusterSteps(points):regressionSteps(points),[points,cluster]);
    return <LessonBoard studio="Machine learning" back={onBack} icon={cluster?'k_means':'linear_regression'} title={cluster?'Find two clusters':'Fit a prediction line'} question={cluster?'Where should two groups meet?':'Can item count predict the amount paid?'} intro="Move the last observation to record another run. Each dot is measured data, not an animation placeholder." why={cluster?'Small dots are fixed observations. Each large ring moves to the average of its own group. Stop when all assignments stay the same.':'The gold line predicts a receipt total. A vertical gap is the difference between a measurement and its prediction. The fitted line minimizes the sum of squared gaps.'} result={steps.at(-1).explanation} tools={<label className="plot-input">{cluster?'Last location height':'Last receipt total'}: <b>{last}</b><input type="range" min="1" max="14" value={last} onChange={e=>setLast(+e.target.value)}/></label>}>
        <StepWalk key={last} steps={steps}>{(s,i,p)=><><div className="step-caption-box"><h3>{s.title}</h3><p>{s.explanation}</p></div><FitPlot points={points} frame={s} previous={steps[i-1]} playback={p} cluster={cluster} selected={selected} select={select}/><div className="bench-lanes"><strong>Inspect a dot</strong>{points.map((p,i)=><button aria-pressed={i===selected} key={i} onClick={()=>select(i)}>{p.join(', ')}</button>)}</div><p className="bench-detail">Dot {selected+1}: ({points[selected].join(', ')}){s.assignment?` · group ${s.assignment[selected]+1}`:s.line?` · fitted value ${(s.line[0]*points[selected][0]+s.line[1]).toFixed(2)}`:''}</p></>}</StepWalk>
    </LessonBoard>;
}
FitBench.propTypes={cluster:PropTypes.bool,onBack:PropTypes.func.isRequired};
