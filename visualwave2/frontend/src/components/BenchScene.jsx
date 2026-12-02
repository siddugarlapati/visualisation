import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import gsap from 'gsap';
import StudioIcon from './StudioIcon';

const jade=0x51cfac, amber=0xffc969, navy=0x274659, paper=0xe6eff4;
function mesh(g,geo,color,x,y,z){const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.42,metalness:.12}));m.position.set(x,y,z);g.add(m);return m;}
const box=(g,w,h,d,c,x=0,y=0,z=0)=>mesh(g,new RoundedBoxGeometry(w,h,d,2,.055),c,x,y,z);
const ball=(g,r,c,x,y,z)=>mesh(g,new T.SphereGeometry(r,18,12),c,x,y,z);
function objectModel(kind,tint){
    const g=new T.Group();
    switch(kind){
        case 'badge': {box(g,1.05,.76,.12,paper);box(g,.36,.15,.18,amber,0,.43,0);ball(g,.135,jade,-.24,.08,.08);box(g,.32,.07,.05,navy,.18,.1,.09);box(g,.28,.055,.05,navy,.16,-.04,.09);break;}
        case 'blueprint': {const sheet=box(g,1.2,.84,.1,0x548ce1);sheet.rotation.z=-.13;for(const x of [-.34,.34])box(sheet,.045,.54,.05,paper,x,0,.07);for(const y of [-.24,.24])box(sheet,.7,.045,.05,paper,0,y,.07);box(sheet,.36,.04,.04,paper,.17,.02,.07);break;}
        case 'parcel': box(g,1.13,.79,.72,0xd89156);box(g,.24,.81,.75,amber);box(g,.3,.2,.04,paper,.29,-.12,.37);break;
        case 'key': {const ring=mesh(g,new T.TorusGeometry(.23,.085,10,25),amber,-.32,.12,0);ring.rotation.z=.15;box(g,.74,.12,.15,amber,.18,.12,0);box(g,.12,.23,.14,amber,.45,.02,0);box(g,.1,.18,.14,amber,.24,.04,0);break;}
        case 'lock': case 'unlock': {box(g,.83,.55,.39,kind==='lock'?amber:jade,0,-.13,0);const r=mesh(g,new T.TorusGeometry(.27,.075,8,24,Math.PI),paper,kind==='lock'?0:.18,.18,0);r.rotation.z=kind==='lock'?0:.48;ball(g,.065,navy,0,-.12,.22);break;}
        case 'camera': box(g,1,.58,.45,navy);box(g,.38,.16,.35,paper,-.13,.36,0);mesh(g,new T.CylinderGeometry(.24,.26,.25,24),jade,.15,0,.31).rotation.x=Math.PI/2;ball(g,.14,0x253456,.15,0,.44);break;
        case 'dog': case 'cat': {const c=kind==='dog'?0xd99d6b:0xb1a5cf;ball(g,.37,c,0,.02,0);for(const x of [-.25,.25]){if(kind==='cat')mesh(g,new T.ConeGeometry(.16,.31,4),c,x,.34,0);else box(g,.2,.44,.16,0x8b5c48,x*1.22,.02,.04);ball(g,.044,navy,x*.52,.1,.32);}ball(g,.12,paper,0,-.07,.33);ball(g,.052,navy,0,-.015,.42);break;}
        case 'bell': mesh(g,new T.CylinderGeometry(.13,.39,.42,24),amber,0,.02,0);ball(g,.09,navy,0,-.25,0);ball(g,.08,amber,0,.31,0);break;
        case 'speaker': box(g,.67,.9,.46,navy);for(const [y,r] of [[-.18,.19],[.21,.1]])mesh(g,new T.CylinderGeometry(r,r,.07,20),jade,0,y,.26).rotation.x=Math.PI/2;break;
        case 'stamp':box(g,.92,.18,.62,navy,0,-.25,0);box(g,.35,.42,.35,0xc08355);ball(g,.26,amber,0,.25,0);break;
        case 'filter':mesh(g,new T.CylinderGeometry(.49,.13,.5,4),jade,0,.1,0).rotation.y=Math.PI/4;box(g,.19,.3,.19,amber,0,-.27,0);break;
        case 'alert':mesh(g,new T.ConeGeometry(.45,.72,3),amber,0,.02,0);box(g,.06,.2,.04,navy,0,0,.25);break;
        case 'message':box(g,2.55,1.03,.18,paper);box(g,.08,.85,.06,jade,-1.12,0,.12);break;
        case 'word':case 'ticket':box(g,1.35,.69,.42,tint??jade);box(g,.8,.035,.03,navy,0,-.22,.22);break;
        default:box(g,1.05,.44,.55,jade);break;
    }
    return g;
}
function textSprite(text,width,color='#f2fcff'){
    const c=document.createElement('canvas'),ctx=c.getContext('2d'),font='bold 52px system-ui';ctx.font=font;c.width=Math.max(64,Math.ceil(ctx.measureText(text).width)+20);c.height=76;ctx.font=font;ctx.fillStyle=color;ctx.textAlign='center';ctx.fillText(text,c.width/2,55);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const w=Math.min(width,c.width/145),s=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:false}));s.scale.set(w,w*c.height/c.width,1);return s;
}
function discard(g){g.removeFromParent();g.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();});}

function arrangement(lanes,focus){
    const shown=lanes.map(l=>{const i=Math.max(0,l.items.findIndex(it=>it.id===focus));return l.items.slice(Math.floor(i/6)*6,Math.floor(i/6)*6+6);});
    const widths=shown.map(items=>Math.max(items.some(it=>it.kind==='message')?3.6:2.55,Math.min(3,items.length)*1.65+.4));const width=widths.reduce((a,b)=>a+b,0)+.62*(lanes.length-1)+.65;
    let left=-width/2+.325;const points=new Map();shown.forEach((items,k)=>{const x=left+widths[k]/2;left+=widths[k]+.62;items.forEach((it,i)=>{const row=Math.floor(i/3),count=Math.min(3,items.length-row*3);points.set(it.id,{item:it,lane:k,position:new T.Vector3(x+(i%3-(count-1)/2)*1.64,items.length>3&&row===0?.46:.18,items.length>3?(row-.5)*1.65:0)});});});return {shown,widths,width,points};
}
export default function BenchScene({lanes,previous,playback,selected,onSelect}){
    const host=useRef(null), draw=useRef(null), select=useRef(onSelect);
    const movie=useRef(null);
    const [available,setAvailable]=useState(true);
    useEffect(()=>{select.current=onSelect;},[onSelect]);
    useEffect(()=>{
        const el=host.current; let r;
        try{r=new T.WebGLRenderer({alpha:true,antialias:true});}catch{setAvailable(false);return;}
        r.setPixelRatio(Math.min(devicePixelRatio,1.6));el.append(r.domElement);
        const scene=new T.Scene(), camera=new T.OrthographicCamera(-6,6,3,-3,.1,100);camera.position.set(1.5,5,16);
        const controls=new OrbitControls(camera,r.domElement);controls.enablePan=false;controls.enableZoom=false;controls.minPolarAngle=.55;controls.maxPolarAngle=1.5;controls.target.set(0,.32,0);controls.update();
        scene.add(new T.HemisphereLight(0xffffff,0x8396a4,2.3));const light=new T.DirectionalLight(0xffedd2,3.2);light.position.set(-3,6,5);scene.add(light);
        const grid=new T.GridHelper(60,60,0x355466,0x243e50);grid.position.y=-.53;scene.add(grid);
        const figures=new Map();let platforms=new T.Group(),tl,width=8,depth=1,positions=new Map(),pending=null;
        const render=()=>r.render(scene,camera);
        function resize(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;const aspect=w/h,half=Math.max(1.85,width/aspect/2,depth*.65+1);camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();r.setSize(w,h,false);render();}
        let lastLanes,lastReplay;
        draw.current=(lanes,focus,previous,replay)=>{
            tl?.kill();discard(platforms);platforms=new T.Group();scene.add(platforms);tl=gsap.timeline({paused:true,onUpdate:render});
            movie.current=tl;const phase=lastLanes!==lanes||lastReplay!==replay;lastLanes=lanes;lastReplay=replay;
            const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
            // Show the inspected word's page on long sentences; the HTML inspector always lists every word.
            const layout=arrangement(lanes,focus),{shown,widths}=layout,priorFrame=phase&&previous?arrangement(previous,focus).points:null;width=layout.width;depth=shown.some(a=>a.length>3)?2:1;
            let left=-width/2+.325;const next=new Map();
            lanes.forEach((l,k)=>{const w=widths[k],x=left+w/2;left+=w+.62;
                box(platforms,w,.22,depth===2?3.4:2.1,[0x3b687b,0x396f66,0x706445][k%3],x,-.39,0);
                const title=textSprite(l.label,Math.min(w,3.2),'#bcebdd');title.position.set(x,-.45,depth===2?2:1.4);platforms.add(title);
                const items=shown[k];items.forEach((it,i)=>{const row=Math.floor(i/3),count=Math.min(3,items.length-row*3),xx=x+(i%3-(count-1)/2)*1.64,zz=items.length>3?(row-.5)*1.65:0;
                    const pos=new T.Vector3(xx,items.length>3&&row===0?.46:.18,zz);next.set(it.id,pos);
                    let obj=figures.get(it.id);const old=priorFrame?.get(it.id),prior=priorFrame?old?.position:obj?.position.clone() || positions.get(it.id);
                    const signature=`${it.kind}|${it.label}|${focus===it.id}|${k}`;
                    if(!obj || obj.userData.signature!==signature){if(obj)discard(obj);obj=objectModel(it.kind,[0xb8e3f4,0x9be3bd,0xf4d397][k%3]);obj.userData={id:it.id,signature};if(it.id===focus){const ring=mesh(obj,new T.TorusGeometry(.67,.034,8,50),amber,0,-.4,0);ring.rotation.x=Math.PI/2;}
                        const face=['message','ticket','word'].includes(it.kind),cut=it.kind==='message'?32:22;
                        const tag=textSprite(it.label.length>cut?it.label.slice(0,cut-1)+'…':it.label,face?(it.kind==='message'?2.35:1.3):Math.min(2.35,items.length===1?w:1.55),face?'#102b3f':'#ffffff');tag.position.set(0,face?.04:.95,face?.26:0);obj.add(tag);scene.add(obj);figures.set(it.id,obj);
                    }
                    obj.position.copy(pos);obj.rotation.y=0;obj.scale.setScalar(1);
                    if(motion && (!prior || prior.distanceTo(pos)>.01)){const from=prior || (it.kind==='word'&&priorFrame?.get('clean')?.position) || new T.Vector3(xx,.95,zz);obj.position.copy(from);tl.to(obj.position,{y:Math.max(from.y,pos.y)+.5,duration:.2},0).to(obj.position,{x:pos.x,z:pos.z,duration:.6,ease:'sine.inOut'},.15).to(obj.position,{y:pos.y,duration:.22},.75);}
                    else if(motion&&old&&(old.item.label!==it.label||old.item.kind!==it.kind))tl.from(obj.rotation,{y:1.22,duration:.6,ease:'power2.out'},0);
                });
            });
            if(motion&&priorFrame)for(const [id,old] of priorFrame)if(!next.has(id)){const ghost=objectModel(old.item.kind);ghost.position.copy(old.position);platforms.add(ghost);tl.to(ghost.position,{y:old.position.y+.6,duration:.45},0).to(ghost.scale,{x:0,y:0,z:0,duration:.4},.12);}
            for(const [id,obj] of figures)if(!next.has(id)){discard(obj);figures.delete(id);}positions=next;resize();if(motion)tl.play();
        };
        const ray=new T.Raycaster();const down=e=>{pending=[e.clientX,e.clientY];};const up=e=>{if(!pending||Math.hypot(e.clientX-pending[0],e.clientY-pending[1])>6)return;const rect=el.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);let obj=ray.intersectObjects([...figures.values()],true)[0]?.object;while(obj&&!obj.userData.id)obj=obj.parent;if(obj)select.current(obj.userData.id);};
        const obs=new ResizeObserver(resize);obs.observe(el);controls.addEventListener('change',render);r.domElement.addEventListener('pointerdown',down);r.domElement.addEventListener('pointerup',up);
        return()=>{draw.current=null;movie.current=null;obs.disconnect();tl?.kill();controls.dispose();r.domElement.removeEventListener('pointerdown',down);r.domElement.removeEventListener('pointerup',up);discard(scene);r.dispose();r.forceContextLoss();r.domElement.remove();};
    },[]);
    useEffect(()=>{draw.current?.(lanes,selected,previous,playback?.replay);},[lanes,selected,previous,playback?.replay]);
    useEffect(()=>{movie.current?.timeScale(playback?.speed||1).paused(Boolean(playback?.paused));},[lanes,selected,previous,playback?.replay,playback?.speed,playback?.paused]);
    const all=lanes.flatMap(l=>l.items), inspected=all.find(it=>it.id===selected);
    return <div className="bench"><div className="bench-view" ref={host} aria-hidden="true">{!available&&<span>Use the labeled objects below to explore this step.</span>}</div>
        <div className="bench-key"><span>{available?'3D workbench · drag to orbit':'Object diagram'}</span><span>Choose an object to inspect</span></div>
        <div className="bench-lanes">{lanes.map(l=><div key={l.label}><strong>{l.label}</strong><div>{l.items.length?l.items.map(it=><button key={it.id} aria-pressed={selected===it.id} onClick={()=>onSelect(it.id)}><StudioIcon name={it.kind} size={14}/>{it.label}</button>):<small>Empty</small>}</div></div>)}</div>
        {inspected&&<p className="bench-detail" role="status"><b>{inspected.label}:</b> {inspected.note}</p>}</div>;
}
BenchScene.propTypes={lanes:PropTypes.array.isRequired,previous:PropTypes.array,playback:PropTypes.object,selected:PropTypes.string,onSelect:PropTypes.func.isRequired};
