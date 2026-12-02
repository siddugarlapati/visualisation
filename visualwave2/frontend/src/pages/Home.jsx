import {useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight,Package} from 'lucide-react';
import {studios} from '../data/studios';
import StudioIcon from '../components/StudioIcon';

export default function Home(){
    const [handed,setHanded]=useState(false);
    return <main className="atlas-page"><div className="atlas-width"><header className="home-lab"><div><small>VisualWave / Interactive learning studios</small><h1>Change one thing.<br/>See what happens.</h1><p>Follow a value, a word or a request through a real example. Pause at the change and find out why it happened.</p><Link className="home-cta" to="/programming/python/variables">Try your first lesson <ArrowRight size={16}/></Link></div>
        <div className="parcel-preview"><small>Try it here · ownership</small><div className="parcel-shelf"><div className={'demo-parcel '+(handed?'handed':'')}><Package size={40}/></div><span>Owner A</span><span>Owner B</span></div><p aria-live="polite">{handed?'B now holds the same parcel. No duplicate was made.':'A holds one parcel. B has nothing yet.'}</p><button onClick={()=>setHanded(!handed)}>{handed?'Pass it back':'Hand over the parcel'} <ArrowRight size={15}/></button></div></header>
        <div className="atlas-features"><Link to="/nlp-visualiser"><StudioIcon name="nlp-visualiser"/><strong>Inside a sentence</strong><span>Touch a word and trace its form</span><ArrowRight/></Link><Link to="/concept-visualiser/cpp"><StudioIcon name="containers"/><strong>Inside a C++ object</strong><span>Eight experiments in types and ownership</span><ArrowRight/></Link></div>
        <h2 className="atlas-section">Choose a studio</h2><div className="atlas-cards">{studios.map(([path,name,desc],i)=><Link to={path} key={path} className="atlas-card"><div className="card-top"><span className="atlas-symbol"><StudioIcon name={path.slice(1)}/></span><small>Studio {String(i+1).padStart(2,'0')}</small></div><h3>{name}</h3><p>{desc}</p><b>Explore <ArrowRight size={15}/></b></Link>)}</div><Link to="/about" className="studio-back mt-6">About VisualWave</Link></div></main>;
}
