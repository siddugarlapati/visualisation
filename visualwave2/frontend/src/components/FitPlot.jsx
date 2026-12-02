import {useLayoutEffect,useRef} from 'react';
import PropTypes from 'prop-types';
import gsap from 'gsap';

const X=x=>50+x*71,Y=y=>217-y*13,colors=['#53e0ba','#ffbe64'];
export default function FitPlot({points,frame,previous,playback,selected,select,cluster}){
    const svg=useRef(null),movie=useRef(null);const {replay,speed,paused}=playback;
    useLayoutEffect(()=>{
        const el=svg.current,tl=gsap.timeline({paused:true});movie.current=tl;
        if(!previous)el.querySelectorAll('.observation').forEach((dot,i)=>tl.from(dot,{attr:{r:0},duration:.32},i*.1));
        if(frame.line){const [m,b]=frame.line,prior=previous?.line;tl.fromTo(el.querySelector('.fitted-line'),{attr:{x2:X(prior?5:1),y1:Y(prior?prior[0]+prior[1]:m+b),y2:Y(prior?prior[0]*5+prior[1]:m+b)}},{attr:{x2:X(5),y1:Y(m+b),y2:Y(5*m+b)},duration:.85},0);
            el.querySelectorAll('.gap').forEach((g,i)=>{const [x,y]=points[i];tl.fromTo(g,{attr:{y2:Y(prior?prior[0]*x+prior[1]:y)}},{attr:{y2:Y(m*x+b)},duration:.85},0);});}
        if(frame.centers){el.querySelectorAll('.center').forEach((c,i)=>{const [x,y]=frame.centers[i],[a,b]=previous?.centers?.[i]||[x,y];tl.fromTo(c,{attr:{cx:X(a),cy:Y(b),r:previous?13:0}},{attr:{cx:X(x),cy:Y(y),r:13},duration:.85},0);});
            el.querySelectorAll('.membership').forEach((line,i)=>{const target=frame.assignment[i],[x,y]=frame.centers[target],old=previous?.assignment?.[i];const [a,b]=old==null?points[i]:previous.centers[old];tl.fromTo(line,{attr:{x2:X(a),y2:Y(b)}},{attr:{x2:X(x),y2:Y(y)},duration:.85},0);});}
        if(frame.prediction!=null)tl.from(el.querySelector('.prediction'),{attr:{r:0},duration:.5},.3);
        if(matchMedia('(prefers-reduced-motion: reduce)').matches)tl.progress(1);else tl.play();return()=>{tl.kill();movie.current=null;};
    },[frame,previous,replay,points]);
    useLayoutEffect(()=>{movie.current?.timeScale(speed).paused(paused);},[frame,previous,replay,speed,paused]);
    return <svg ref={svg} className="plot-view" viewBox="0 0 465 260" role="img" aria-label={frame.title}>
        <g stroke="#375369">{[0,4,8,12,16].map(n=><g key={n}><path d={`M45 ${Y(n)} H440`}/><text x="34" y={Y(n)+4} fill="white" stroke="none" textAnchor="end">{n}</text></g>)}</g>{[1,2,3,4,5].map(n=><text key={n} x={X(n)} y="236" fill="white" textAnchor="middle">{n}</text>)}<text x="235" y="254" textAnchor="middle" fill="#b4d7df">{cluster?'Horizontal map position →':'Number of items →'}</text><text transform="translate(12 117) rotate(-90)" textAnchor="middle" fill="#b4d7df">{cluster?'Map height':'Receipt total'}</text>
        {frame.line&&<><line className="fitted-line" x1={X(1)} x2={X(5)} y1={Y(frame.line[0]+frame.line[1])} y2={Y(5*frame.line[0]+frame.line[1])} stroke="#ffd37d" strokeWidth="3"/>{points.map(([x,y],i)=><line className="gap" key={i} x1={X(x)} x2={X(x)} y1={Y(y)} y2={Y(frame.line[0]*x+frame.line[1])} stroke="white" strokeDasharray="3 3"/>)}</>}
        {frame.assignment?.map((c,i)=><line className="membership" key={i} x1={X(points[i][0])} y1={Y(points[i][1])} x2={X(frame.centers[c][0])} y2={Y(frame.centers[c][1])} stroke={colors[c]}/>)}{points.map(([x,y],i)=><circle className="observation" key={i} cx={X(x)} cy={Y(y)} r={i===selected?8:6} fill={colors[frame.assignment?.[i]||0]} stroke={i===selected?'white':'#183546'} onClick={()=>select(i)}/>)}{frame.centers?.map(([x,y],i)=><circle className="center" key={i} cx={X(x)} cy={Y(y)} r="13" fill="none" stroke={colors[i]} strokeWidth="3"/>)}{frame.prediction!=null&&<circle className="prediction" cx={X(3)} cy={Y(frame.prediction)} r="10" fill="none" stroke="#ffd37d" strokeWidth="3"/>}</svg>;
}
FitPlot.propTypes={points:PropTypes.array.isRequired,frame:PropTypes.object.isRequired,previous:PropTypes.object,playback:PropTypes.object.isRequired,selected:PropTypes.number,select:PropTypes.func,cluster:PropTypes.bool};
