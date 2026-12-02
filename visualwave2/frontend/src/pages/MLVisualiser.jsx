import {useEffect,useMemo,useRef,useState} from 'react';
import {Link,Navigate,useNavigate,useParams} from 'react-router-dom';
import {ArrowRight,Brain,Upload} from 'lucide-react';
import PropTypes from 'prop-types';
import {API_URL} from '../services/api';
import {parseDrawCalls} from '../engine/visualCalls';
import {mlMovie,mlTopics} from '../data/mlMovies';
import StudioIcon from '../components/StudioIcon';
import LessonBoard from '../components/LessonBoard';
import MovieWalk from '../components/MovieWalk';
import ConceptWalk from '../components/ConceptWalk';
import {FitBench} from '../components/PracticeBench';

async function responseData(res){const data=await res.json().catch(()=>null);if(!res.ok)throw Error(typeof data?.detail==='string'?data.detail:'The service could not complete this request. Your local movies are still available.');if(!data)throw Error('The service returned no usable response.');return data;}
function GeneratedGuides(){
    const [type,setType]=useState('linear_regression'),[file,setFile]=useState(null),[column,setColumn]=useState(''),[uploaded,setUploaded]=useState(null),[guide,setGuide]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
    const req=useRef(null);useEffect(()=>()=>req.current?.abort(),[]);
    async function submit(e){e.preventDefault();req.current?.abort();const controller=new AbortController();req.current=controller;setBusy(true);setError('');setGuide(null);
        try{const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(60000)]);let dataset=uploaded;
            if(file&&!dataset){if(file.size>8*1024*1024||!(/\.(csv|json)$/i.test(file.name)))throw Error('Choose a CSV or JSON file of 8 MiB or less.');const body=new FormData();body.append('file',file);if(column.trim())body.append('target_column',column.trim());dataset=await responseData(await fetch(`${API_URL}/upload-dataset`,{method:'POST',body,signal}));if(!Array.isArray(dataset.data)||!dataset.analysis)throw Error('The dataset could not be read.');if(!signal.aborted)setUploaded(dataset);}
            const points=[{x:1,y:2,label:0},{x:2,y:3,label:0},{x:3,y:4,label:0},{x:5,y:9,label:1},{x:6,y:10,label:1},{x:7,y:11,label:1}];
            const params=dataset?{data:dataset.data,algorithm_suggestion:dataset.analysis.algorithm_suggestion,is_reduced:dataset.analysis.is_reduced,feature_names:dataset.analysis.feature_names}:{data:type==='multiple_regression'?points.map((p,i)=>({x1:p.x,x2:i%3,y:p.y})):points,k:type==='knn'?3:2,test_point:{x:4,y:6},eps:2,min_samples:2,n_components:2,n_trees:3,n_estimators:3,max_depth:2};
            const data=await responseData(await fetch(`${API_URL}/ml-generate`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({algorithm:dataset?'custom_dataset':type,params}),signal}));
            if(!Array.isArray(data.steps)||!data.steps.length||data.steps.length>80)throw Error('The provider did not return a complete guide.');
            const frames=data.steps.map((s,i)=>{if(typeof s.explanation!=='string'||!s.explanation.trim())throw Error('Missing step explanation.');return {title:`Phase ${i+1}`,explanation:s.explanation,python_code:typeof s.python_code==='string'?s.python_code:'',calls:parseDrawCalls(s.code)};});
            if(!signal.aborted)setGuide({frames,name:dataset?file.name:mlTopics.find(t=>t.id===type).name,info:data.downsampling_info});
        }catch(e){if(!controller.signal.aborted)setError(e.name==='TimeoutError'?'The provider took too long. Retry or open a local experiment.':e.message);}
        finally{if(req.current===controller)setBusy(false);}
    }
    if(guide)return <LessonBoard studio="Machine learning" back={()=>setGuide(null)} title={guide.name} icon="ml-visualiser" question={`How does the generated model illustrate ${guide.name}?`} intro={guide.info||'Generated explanation. Read each phase beside its drawing.'} why={guide.frames.at(-1).explanation}><ConceptWalk frames={guide.frames}/></LessonBoard>;
    return <main className="atlas-page"><div className="atlas-width"><Link className="studio-back" to="/ml-visualiser">← Machine learning</Link><header className="atlas-head"><span className="atlas-symbol"><Upload/></span><div><small>Optional AI studio</small><h1>Generate a dataset guide</h1><p>Choose an algorithm for the sample data or upload your own CSV or JSON.</p></div></header><section className="atlas-disclosure"><form onSubmit={submit}><label>Algorithm<select value={type} disabled={busy||Boolean(file)} onChange={e=>setType(e.target.value)}>{mlTopics.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label><label>Optional CSV / JSON<input type="file" accept=".csv,.json" disabled={busy} onChange={e=>{setFile(e.target.files?.[0]||null);setUploaded(null);setError('');}}/></label>{file&&<label>Target column (optional)<input value={column} disabled={busy} onChange={e=>{setColumn(e.target.value);setUploaded(null);}}/></label>}<button className="studio-action" disabled={busy}>{busy?'Preparing guide…':error?'Retry guide':'Generate guide'}</button>{busy&&<button type="button" onClick={()=>{req.current?.abort();req.current=null;setBusy(false);}}>Cancel</button>}</form>{error&&<p className="studio-error" role="alert">{error} <Link to="/ml-visualiser/linear_regression">Open a local lesson →</Link></p>}</section></div></main>;
}
function LocalModel({topic}){const [x,setX]=useState(['logistic_regression','svm','gmm'].includes(topic.id)?6:4),movie=useMemo(()=>mlMovie(topic.id,x),[topic,x]);
    return <LessonBoard studio="Machine learning" back="/ml-visualiser" title={topic.name} icon={topic.id} question={topic.question} intro="This is a small, calculated example. Watch the value enter the model and follow the evidence that produces the answer." why={topic.why} result={movie.result} tools={<label>{({pca:'Last observation height',dbscan:'Neighborhood setting',gradient_descent:'Starting weight',neural_network:'Input activation',multiple_regression:'Number of items'})[topic.id]||'Input value'}: {x}<input type="range" min="1" max="7" value={x} onChange={e=>setX(+e.target.value)}/></label>}><MovieWalk steps={movie.steps} key={x}/></LessonBoard>;
}
LocalModel.propTypes={topic:PropTypes.object.isRequired};
export default function MLVisualiser(){const {modelId}=useParams(),navigate=useNavigate(),t=mlTopics.find(t=>t.id===modelId);
    if(modelId==='generated')return <GeneratedGuides/>;
    if(modelId&&!t)return <Navigate replace to="/ml-visualiser"/>;
    if(t)return ['linear_regression','k_means'].includes(t.id)?<FitBench cluster={t.id==='k_means'} onBack={()=>navigate('/ml-visualiser')}/>:<LocalModel topic={t} key={t.id}/>;
    return <main className="atlas-page"><div className="atlas-width"><header className="atlas-head"><span className="atlas-symbol"><Brain/></span><div><small>VisualWave / Prediction studio</small><h1>Machine learning</h1><p>Watch data become a decision. Every lesson below runs locally; AI generation and custom datasets are optional.</p></div></header><div className="atlas-features"><Link to="/ml-visualiser/linear_regression"><StudioIcon name="linear_regression"/><strong>Fit a prediction line</strong><span>Follow the error from each receipt</span><ArrowRight/></Link><Link to="/ml-visualiser/k_means"><StudioIcon name="k_means"/><strong>Find two clusters</strong><span>Watch the meeting points move</span><ArrowRight/></Link></div><h2 className="atlas-section">Model movies</h2><div className="atlas-cards">{mlTopics.map(t=><Link className="atlas-card" key={t.id} to={'/ml-visualiser/'+t.id}><span className="atlas-symbol"><StudioIcon name={t.id}/></span><h3>{t.name}</h3><p>{t.question}</p><b>Open experiment <ArrowRight size={15}/></b></Link>)}</div><Link to="/ml-visualiser/generated" className="studio-back mt-4"><Upload size={16}/> Generate an AI guide or upload a dataset</Link></div></main>;
}
