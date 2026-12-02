import {useMemo,useState} from 'react';
import {Link,Navigate,useParams} from 'react-router-dom';
import {ArrowRight,Layers} from 'lucide-react';
import PropTypes from 'prop-types';
import {networkMovie,stacks} from '../data/systemMovies';
import LessonBoard from '../components/LessonBoard';
import MovieWalk from '../components/MovieWalk';
import StudioIcon from '../components/StudioIcon';

function StackLesson({stack}){
    const steps=useMemo(()=>networkMovie(stack.nodes,stack.legs),[stack]),[inspection,setInspection]=useState(null),[take,setTake]=useState({index:0,n:0});
    const component=stack.nodes.find(n=>n.id===inspection);
    return <LessonBoard studio="Tech stacks" back="/tech-stacks" title={stack.name} icon="tech-stacks" question={stack.question} intro="Follow the labeled envelope. Each stop names the sender, receiver and the work being handed over." why={stack.why} result={steps.at(-1).explanation} aside={<><h3>Inspect a component</h3><div className="movie-controls">{stack.nodes.map(n=><button className="lab-secondary" key={n.id} aria-pressed={inspection===n.id} onClick={()=>{setInspection(n.id);const i=stack.legs.findIndex(([a,b])=>a===n.id||b===n.id);setTake(t=>({index:i+1,n:t.n+1}));}}>{n.label}</button>)}</div>{component&&<p role="status">{component.role}</p>}</>}>
        <MovieWalk key={take.n} steps={steps} initialIndex={take.index}/>
    </LessonBoard>;
}
StackLesson.propTypes={stack:PropTypes.object.isRequired};
export default function TechStacksVisualiser(){const {stackId}=useParams(),stack=stacks.find(s=>s.id===stackId);
    if(stackId)return stack?<StackLesson key={stackId} stack={stack}/>:<Navigate replace to="/tech-stacks"/>;
    return <main className="atlas-page"><div className="atlas-width"><header className="atlas-head"><span className="atlas-symbol"><Layers/></span><div><small>VisualWave / Systems studio</small><h1>Tech stack movies</h1><p>Choose a job, then trace what moves between the tools that do it.</p></div></header><div className="atlas-cards">{stacks.map(s=><Link to={'/tech-stacks/'+s.id} key={s.id} className="atlas-card"><span className="atlas-symbol"><StudioIcon name={s.nodes[0].kind}/></span><h3>{s.name}</h3><p>{s.question}</p><b>Trace {s.legs.length} handoffs <ArrowRight size={15}/></b></Link>)}</div></div></main>;
}
