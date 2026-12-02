import {useEffect,useRef,useState} from 'react';
import PropTypes from 'prop-types';
import * as T from 'three';
import gsap from 'gsap';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {GSAPEngine} from '../engine/gsap_engine';

export default function ConceptScene({frames,index,playback={}}){
    const host=useRef(null),seek=useRef(null),fit=useRef(null),motion=useRef(null);const [failed,setFailed]=useState(false),[drawingError,setDrawingError]=useState('');
    useEffect(()=>{
        const el=host.current;let renderer;
        try{renderer=new T.WebGLRenderer({antialias:true,alpha:true});}catch{setFailed(true);return;}
        renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));el.append(renderer.domElement);
        const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.1,180);camera.position.set(0,5,23);
        const controls=new OrbitControls(camera,renderer.domElement);controls.minDistance=5;controls.maxDistance=60;
        const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room);scene.environment=env.texture;room.dispose();pmrem.dispose();
        scene.add(new T.HemisphereLight(0xffffff,0x7a8d9c,2));const sun=new T.DirectionalLight(0xffffff,2.4);sun.position.set(3,10,9);scene.add(sun);
        let engine,context,previous=-1,autoFrame=true,watched=null;
        const marker=new T.Mesh(new T.TorusGeometry(1.02,.055,8,48),new T.MeshBasicMaterial({color:0xffbf58}));marker.rotation.x=1.07;marker.visible=false;scene.add(marker);
        const origin=new T.Vector3(),progress={t:1};let cursorTween;
        const watchedObject=calls=>{for(const [op,a,b] of [...calls].reverse()){
            const cell=engine.arrays?.[a]?.cells?.[Number.isInteger(b)?b:0];
            const id=op==='graphConnect'||op==='traceConnection'?b:op.startsWith('array')||op==='createArrayAPI'?cell:a;
            if(typeof id==='string'&&engine.objects[id]?.group)return engine.objects[id].group;
        }return null;};
        const fitModel=()=>{
            const objects=Object.values(engine?.objects||{}).filter(o=>o.group);if(!objects.length)return;
            const bounds=new T.Box3().setFromPoints(objects.map(o=>o.group.position)),center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
            const dist=Math.max(7,(size.y+5)/(2*Math.tan(Math.PI*camera.fov/360)),(size.x+6)/(2*camera.aspect*Math.tan(Math.PI*camera.fov/360)))+size.z*.6;
            center.y-=.35;controls.target.copy(center);camera.position.copy(center).addScaledVector(new T.Vector3(0,.16,1).normalize(),dist);controls.update();
        };
        fit.current=()=>{autoFrame=true;fitModel();};controls.addEventListener('start',()=>{autoFrame=false;});
        const fresh=()=>{context?.kill();engine?.dispose();watched=null;context=gsap.context(()=>{engine=new GSAPEngine(scene,camera,controls);});};
        motion.current=(speed,paused)=>{for(const tween of context?.getTweens()||[])if(tween.progress()<1){tween.timeScale(speed||1);tween.paused(Boolean(paused));}};
        seek.current=n=>{
            if(!engine||n!==previous+1){fresh();previous=-1;}
            for(let i=previous+1;i<=n;i++){
                context.add(()=>{for(const [cmd,...args] of frames[i].calls)engine[cmd](...args);const target=watchedObject(frames[i].calls);cursorTween?.kill();marker.visible=Boolean(target);
                    if(target){origin.copy(watched?.position||target.position);watched=target;progress.t=0;cursorTween=gsap.to(progress,{t:1,duration:.75,ease:'sine.inOut'});}else watched=null;
                });
                if(i<n || matchMedia('(prefers-reduced-motion: reduce)').matches) for(const tween of context.getTweens()) if(tween.repeat()!==-1)tween.totalProgress(1);
            }
            previous=n;if(autoFrame)fitModel();
        };
        const resize=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);if(autoFrame)fitModel();};
        const obs=new ResizeObserver(resize);obs.observe(el);resize();renderer.setAnimationLoop(()=>{controls.update();engine?.tick();if(watched){marker.position.lerpVectors(origin,watched.position,progress.t);marker.position.y-=.42;}renderer.render(scene,camera);});
        return()=>{seek.current=null;fit.current=null;motion.current=null;renderer.setAnimationLoop(null);obs.disconnect();context?.kill();engine?.dispose();marker.geometry.dispose();marker.material.dispose();controls.dispose();env.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
    },[frames]);
    useEffect(()=>{try{seek.current?.(index);setDrawingError('');}catch{setDrawingError('This phase cannot be drawn. Its explanation is below; use a built-in movie for a verified scene.');}},[frames,index,playback.replay]);
    useEffect(()=>{motion.current?.(playback.speed,playback.paused);},[index,frames,playback.replay,playback.speed,playback.paused]);
    return <>{drawingError&&<p role="alert" className="movie-inline-error">{drawingError}</p>}<div ref={host} className="concept-view" aria-hidden="true">{failed&&'3D unavailable. Follow the explanation beside this view.'}</div>{!failed&&<div className="bench-key"><span>Gold ring = object to watch · Drag to orbit</span><button onClick={()=>fit.current?.()}>Fit model in view</button></div>}</>;
}
ConceptScene.propTypes={frames:PropTypes.array.isRequired,index:PropTypes.number.isRequired,playback:PropTypes.object};
