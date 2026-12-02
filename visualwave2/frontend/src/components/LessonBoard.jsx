import PropTypes from 'prop-types';
import {ArrowLeft} from 'lucide-react';
import {Link} from 'react-router-dom';
import StudioIcon from './StudioIcon';
import '../pages/ProgrammingLab.css';
import './lessonMovies.css';

export default function LessonBoard({studio,back,title,icon,question,intro,why,result,tools,aside,children,controlDock=false}){
    const panel=tools&&<div className="studio-panel movie-tools" id="movie-inputs">{tools}</div>;
    return <main className="lab-shell lesson-shell movie-shell"><div className="lab-width">
        <header className="workshop-head"><div><div className="lesson-crumb">{typeof back==='function'?<button className="back-link" onClick={back}><ArrowLeft size={15}/>{studio}</button>:<Link className="back-link" to={back}><ArrowLeft size={15}/>{studio}</Link>}<span>Interactive lesson</span></div><h1>{title}</h1></div><span className="atlas-symbol"><StudioIcon name={icon} size={29}/></span></header>
        <nav className="board-jumps" aria-label="On this lesson page"><a href="#question">1. Question</a><a href="#walkthrough">2. Walkthrough</a><a href="#why-it-works">3. Why it works</a></nav>
        <div className={controlDock?'lesson-board classic-board':'lesson-board'}><section id="question" className="question-card" aria-labelledby="movie-question"><h2 id="movie-question"><span className="section-number" aria-hidden="true">01</span> The question</h2><p className="lesson-question">{question}</p><p className="question-context">{intro}</p></section>
            {controlDock&&panel}<div id="walkthrough" className="movie-workspace">{children}{!controlDock&&panel}</div>
            <section id="why-it-works" className="studio-panel answer-card" aria-labelledby="movie-why"><h2 id="movie-why"><span className="section-number" aria-hidden="true">03</span> Why it works</h2><p>{why}</p>{result!=null&&<div className="example-result"><h3>Completed example</h3><pre className="program-output">{result}</pre></div>}{tools&&<a className="lab-secondary mt-3" href="#movie-inputs">Change this example</a>}{aside}</section>
        </div></div></main>;
}
LessonBoard.propTypes={studio:PropTypes.string.isRequired,back:PropTypes.oneOfType([PropTypes.func,PropTypes.string]).isRequired,title:PropTypes.string.isRequired,icon:PropTypes.string,question:PropTypes.string.isRequired,intro:PropTypes.string.isRequired,why:PropTypes.string.isRequired,result:PropTypes.node,tools:PropTypes.node,aside:PropTypes.node,children:PropTypes.node,controlDock:PropTypes.bool};
