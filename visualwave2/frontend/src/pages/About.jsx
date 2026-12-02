import {Link} from 'react-router-dom';
import {ArrowRight} from 'lucide-react';
import StudioIcon from '../components/StudioIcon';

export default function About(){
    return <main className="atlas-page"><div className="atlas-width"><header className="atlas-head"><span className="atlas-symbol"><StudioIcon name="lesson"/></span><div><small>Anurag University / About the project</small><h1>How to learn with VisualWave</h1><p>Choose a question, follow one object, then change an input and compare the result.</p></div></header>
        <section className="atlas-question"><small>A first example</small><h2>When does a number actually reach the screen?</h2><p>A Python program can remember five coins without displaying anything. Take three steps and watch exactly when the monitor changes.</p><Link className="home-cta" to="/programming/python/variables">Try the coin lesson <ArrowRight size={16}/></Link></section>
        <h2 className="atlas-section">Three ways to investigate</h2><div className="atlas-cards">{[
            ['cpp','Change the operation','In C++, move a parcel instead of copying it. Follow its owner and inspect both containers.','/concept-visualiser/cpp/cpp_move_semantics'],
            ['nlp-visualiser','Change the sentence','Mark a word, follow its comparison form, and compare it with the meaning of the complete sentence.','/nlp-visualiser'],
            ['ml-visualiser','Change an observation','Move one dot in the line-fitting or clustering experiment. The model is recalculated from your data.','/ml-visualiser'],
        ].map(([icon,title,text,path])=><Link className="atlas-card" to={path} key={path}><span className="atlas-symbol"><StudioIcon name={icon}/></span><h3>{title}</h3><p>{text}</p><b>Open studio <ArrowRight size={15}/></b></Link>)}</div>
        <details className="atlas-disclosure"><summary>Where do the pictures and answers come from?</summary><p className="my-3">Python and C lessons replay program traces. C++ experiments are models paired with complete example programs. ML practice plots calculate from the visible points. Generated guides and live sentence translations use the configured services and are labeled separately from built-in examples.</p></details>
    </div></main>;
}
