import {useEffect,useRef,useState} from 'react';
import PropTypes from 'prop-types';
import * as T from 'three';
import gsap from 'gsap';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';

const mint=0x72debc,blue=0x80badb,gold=0xffbf58,ink=0x203f54,paper=0xe4f0f2;
function mesh(g,geo,color,x=0,y=0,z=0){const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.36,metalness:.18}));m.position.set(x,y,z);g.add(m);return m;}
const box=(g,w,h,d,c,x=0,y=0,z=0)=>mesh(g,new RoundedBoxGeometry(w,h,d,2,.055),c,x,y,z);
const sphere=(g,r,c,x=0,y=0,z=0)=>mesh(g,new T.SphereGeometry(r,20,14),c,x,y,z);
const disk=(g,w,h,c,x=0,y=0,z=0)=>mesh(g,new T.CylinderGeometry(w/2,w/2,h,32),c,x,y,z);
function label(g,text,max,y,z,color='#f1fbff',back=false){if(!text)return;const c=document.createElement('canvas'),ctx=c.getContext('2d'),font='650 50px system-ui';ctx.font=font;c.width=Math.ceil(ctx.measureText(text).width)+22;c.height=74;ctx.font=font;ctx.textAlign='center';if(back){ctx.fillStyle='#163449';ctx.beginPath();ctx.roundRect(0,0,c.width,c.height,14);ctx.fill();}ctx.fillStyle=color;ctx.fillText(text,c.width/2,54);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthTest:false}));const w=Math.min(max,c.width/119);s.scale.set(w,w*c.height/c.width,1);s.position.set(0,y,z);s.renderOrder=4;g.add(s);}
function figure(a,active){const g=new T.Group(),c=active?gold:a.dim?0x536a7a:a.done?mint:blue;let ly=.06,lz=.5,lc='#102d3d',max=1.45;
    switch(a.kind){
        case 'peg':box(g,3.65,.15,.95,ink);disk(g,.14,3.5,0x7495a4,0,1.72);ly=-.45;lc='#b9e6e2';break;
        case 'disk':case 'plate':disk(g,a.width||2.15,.42,c);ly=.05;lz=.95;break;
        case 'customer':sphere(g,.27,c,0,.3);box(g,.76,.57,.48,c,0,-.13);ly=-.12;break;
        case 'station':sphere(g,.55,c);break;
        case 'bin':box(g,1.7,.65,.85,0x72c9a9);break;
        case 'database':case 'mongodb':case 'postgresql':case 'cache':for(let i=0;i<3;i++)disk(g,1.2,.27,i===1?0x4198ad:c,0,-.34+i*.32);ly=-.96;break;
        case 'frontend':case 'react':case 'html':case 'css':box(g,1.6,.92,.15,ink,0,.19);box(g,1.4,.73,.04,c,0,.19,.09);box(g,.73,.075,.03,ink,-.18,.32,.13);box(g,.47,.06,.03,ink,-.31,.12,.13);box(g,.14,.3,.22,ink,0,-.38);box(g,.8,.12,.5,ink,0,-.55);ly=-.98;break;
        case 'cloud':case 'aws':for(const [x,y,r] of [[-.39,0,.42],[0,.16,.58],[.48,-.02,.39]])sphere(g,r,c,x,y);ly=-.99;break;
        case 'queue':box(g,1.7,.13,.8,ink,0,-.38);for(const x of [-.52,0,.52]){box(g,.43,.52,.18,c,x,-.04);mesh(g,new T.ConeGeometry(.13,.08,3),ink,x,.05,.11).rotation.z=Math.PI;}ly=-.95;break;
        case 'docker':box(g,1.52,.8,.76,c);for(let x=-.57;x<=.6;x+=.22)box(g,.07,.69,.05,ink,x,0,.4);ly=-.96;break;
        case 'kubernetes':mesh(g,new T.TorusGeometry(.5,.055,8,6),c);for(let i=0;i<6;i++){const a=i*Math.PI/3;box(g,.07,.52,.12,c,.25*Math.sin(a),.25*Math.cos(a)).rotation.z=-a;}sphere(g,.17,gold);ly=-.96;break;
        case 'security':case 'shield':box(g,.82,.68,.36,c,0,-.13);mesh(g,new T.TorusGeometry(.26,.07,8,24,Math.PI),0xd8edee,0,.22);ly=-.96;break;
        case 'cpu':box(g,1.25,.84,.3,ink);box(g,.76,.5,.08,c,0,0,.19);for(const x of [-.48,-.16,.16,.48]){box(g,.09,.18,.14,gold,x,.46);box(g,.09,.18,.14,gold,x,-.46);}ly=-.96;break;
        case 'model':for(const y of [-.35,.35]){sphere(g,.21,c,-.53,y);box(g,1.01,.065,.085,paper,0,y/2).rotation.z=-Math.atan2(y,1.06);}sphere(g,.27,mint,.53,0);ly=-.96;break;
        case 'git':for(const [x,y] of [[-.32,-.36],[-.32,.38],[.42,.38]])sphere(g,.18,c,x,y);box(g,.075,.72,.075,paper,-.32,0);box(g,.075,.85,.075,paper,.05,.01).rotation.z=-.83;ly=-.96;break;
        case 'package':box(g,1.25,.88,.8,0xda9969);box(g,.22,.9,.84,gold);ly=-.96;break;
        case 'blueprint':box(g,1.2,.88,.13,0x689cd4);for(const x of [-.42,.42])box(g,.04,.58,.02,paper,x,0,.08);for(const y of [-.28,.28])box(g,.88,.04,.02,paper,0,y,.08);ly=-.96;break;
        case 'tile':box(g,1.43,.8,.64,c);break;
        default:for(let i=0;i<3;i++){box(g,1.35,.25,.8,ink,0,i*.29-.29);box(g,.65,.06,.04,c,-.15,i*.29-.29,.42);sphere(g,.047,mint,.41,i*.29-.29,.42);}ly=-.96;
    }
    if(ly<-.7){lc='#fff';max=3.15;}label(g,a.label,max,ly,lz,lc,ly<-.7);if(a.tag)label(g,a.tag,2.25,a.kind==='plate'?.45:.86,.15,'#fff3cb',true);return g;
}
function dispose(g){g.removeFromParent();g.traverse(o=>{if(!o.isSprite)o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();});}
const pos=a=>new T.Vector3(a.x,a.y,a.z||0);
function curve(a,b,arc){const mid=a.clone().lerp(b,.5);mid.y+=arc;mid.z+=.18;return new T.QuadraticBezierCurve3(a,mid,b);}

export default function MovieStage({steps,index,playback,inspect}){
    const host=useRef(null),controller=useRef(null);const [available,setAvailable]=useState(true);
    useEffect(()=>{
        const el=host.current;let renderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:true});}catch{setAvailable(false);return;}renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));el.append(renderer.domElement);
        const scene=new T.Scene(),cam=new T.OrthographicCamera(-6,6,4,-4,.1,150),bounds=new T.Box3();
        for(const f of steps)for(const a of f.actors)bounds.expandByPoint(pos(a));if(bounds.isEmpty())bounds.expandByPoint(new T.Vector3());
        const center=bounds.getCenter(new T.Vector3()),range=bounds.getSize(new T.Vector3());center.y+=.25;cam.position.copy(center).add(new T.Vector3(.8,3,24));const orbit=new OrbitControls(cam,renderer.domElement);orbit.target.copy(center);orbit.enablePan=false;orbit.minZoom=.65;orbit.maxZoom=2.5;orbit.minPolarAngle=.6;orbit.maxPolarAngle=1.55;orbit.update();orbit.saveState();
        scene.add(new T.HemisphereLight(0xfffaf2,0x7293ac,2.2));const light=new T.DirectionalLight(0xffffff,3);light.position.set(-4,7,8);scene.add(light);
        const grid=new T.GridHelper(80,80,0x375466,0x263e50);grid.position.y=bounds.min.y-1.55;scene.add(grid);
        let group=new T.Group(),tl,figs=new Map();const render=()=>renderer.render(scene,cam);
        function resize(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;const asp=w/h,half=Math.max(2.45,(range.y+4.15)/2,(range.x+4.1)/asp/2);cam.top=half;cam.bottom=-half;cam.left=-half*asp;cam.right=half*asp;cam.updateProjectionMatrix();renderer.setSize(w,h,false);render();}
        const observer=new ResizeObserver(resize);observer.observe(el);orbit.addEventListener('change',render);resize();
        const pick=new T.Raycaster();let down;const press=e=>down=[e.clientX,e.clientY];const release=e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;const rect=el.getBoundingClientRect();pick.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),cam);let o=pick.intersectObjects([...figs.values()],true)[0]?.object;while(o&&!o.userData.actor)o=o.parent;if(o)inspect?.(o.userData.actor);};el.addEventListener('pointerdown',press);el.addEventListener('pointerup',release);
        controller.current={speed:s=>tl?.timeScale(s),pause:p=>tl?.paused(p),reset:()=>{orbit.reset();render();},draw(n,speed){
            tl?.kill();dispose(group);group=new T.Group();scene.add(group);figs=new Map();tl=gsap.timeline({paused:true,onUpdate:render});const f=steps[n],before=steps[n-1]?.actors||[], reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
            const byId=new Map(f.actors.map(a=>[a.id,a])),old=new Map(before.map(a=>[a.id,a]));const focus=new Set(f.focus||[]);
            for(const [order,a] of f.actors.entries()){const slot=a.kind==='tile'&&(/^\[\d+\]$/.test(a.tag)||/^buffer \d+$/.test(a.tag));const prev=old.get(a.id);
                const delayed=!slot&&prev&&prev.tag!==a.tag&&f.trail?.[1]===a.id;const g=figure(slot||delayed?{...a,tag:''}:a,focus.has(a.id));g.userData.actor=a;g.position.copy(pos(a));group.add(g);figs.set(a.id,g);
                if(slot){const anchor=new T.Group();anchor.position.copy(pos(a));group.add(anchor);label(anchor,a.tag,2,.86,.1,'#fff3cb',true);}
                if(delayed){const oldTag=new T.Group(),newTag=new T.Group();g.add(oldTag,newTag);label(oldTag,prev.tag,2.25,.86,.15,'#fff3cb',true);label(newTag,a.tag,2.25,.86,.15,'#fff3cb',true);newTag.visible=false;tl.set(oldTag,{visible:false},1.5).set(newTag,{visible:true},1.5);}
                if(!prev){const start=before.length?0:Math.min(order*.085,.8);tl.from(g.scale,{x:.05,y:.05,z:.05,duration:.45},start);tl.from(g.position,{y:a.y+1.15,duration:.65,ease:'power2.out'},start);}
                else if(prev.x!==a.x||prev.y!==a.y||prev.z!==a.z){const src=pos(prev),dest=pos(a),high=a.kind==='disk'?bounds.max.y+1.15:Math.max(src.y,dest.y)+.72;g.position.copy(src);tl.to(g.position,{y:high,z:a.x>=prev.x?.7:-.35,duration:.24,ease:'sine.out'},0).to(g.position,{x:dest.x,duration:.66,ease:'sine.inOut'},.24).to(g.position,{y:dest.y,z:dest.z,duration:.27,ease:'sine.in'},.9);}
                else if(prev.label!==a.label){tl.from(g.rotation,{y:Math.PI*.5,duration:.55},0);}
            }
            if(!reduced)for(const a of before)if(!byId.has(a.id)){const g=figure(a,true);g.position.copy(pos(a));group.add(g);tl.to(g.position,{y:a.y+1.25,duration:.48},0).to(g.scale,{x:0,y:0,z:0,duration:.38},.15);}
            const pipes=[];const up=new T.Vector3(0,1,0);
            for(const e of f.links||[]){const a=figs.get(e.a),b=figs.get(e.b);if(!a||!b)continue;
                if(a===b){const loop=mesh(group,new T.TorusGeometry(.62,.045,6,32),0x91bdc9,a.position.x+.45,a.position.y+.45,0);label(loop,e.label||'loop',1,.74,0,'white',true);continue;}
                const arc=e.arc??((f.links||[]).some(l=>l.a===e.b&&l.b===e.a)?(e.a<e.b?.9:-.9):.18),active=f.trail?.[0]===e.a&&f.trail?.[1]===e.b;
                const geom=new T.BufferGeometry(),points=new Float32Array(25*3);geom.setAttribute('position',new T.BufferAttribute(points,3));const line=new T.Line(geom,new T.LineBasicMaterial({color:active?gold:0x9dc8d2}));line.frustumCulled=false;group.add(line);
                const tip=e.directed!==false?mesh(group,new T.ConeGeometry(.12,.31,10),active?gold:0xaacfd1):null,anchor=new T.Group();group.add(anchor);label(anchor,e.label,1,.24,.1,'#e1f9fb',true);
                pipes.push(()=>{const c=curve(a.position,b.position,arc);for(let j=0;j<=24;j++)c.getPoint(j/24).toArray(points,j*3);geom.attributes.position.needsUpdate=true;if(tip){tip.position.copy(c.getPoint(.71));tip.quaternion.setFromUnitVectors(up,c.getTangent(.71));}anchor.position.copy(c.getPoint(.5));});}
            const draw=()=>{for(const pipe of pipes)pipe();render();};tl.eventCallback('onUpdate',draw);
            const [from,to,payload]=f.trail||[],a=byId.get(from)||old.get(from),b=byId.get(to)||old.get(to);
            if(a&&b&&from!==to){const road=f.links?.find(l=>l.a===from&&l.b===to);const arc=road?(road.arc??(f.links.some(l=>l.a===to&&l.b===from)?(from<to?.9:-.9):.18)):.68;const c=curve(pos(a),pos(b),arc);const packet=new T.Group();if(f.phase==='Handoff'){box(packet,.68,.45,.18,gold);const flap=mesh(packet,new T.ConeGeometry(.27,.17,3),0xa65f23,0,.02,.12);flap.rotation.z=Math.PI;}else mesh(packet,new T.OctahedronGeometry(.19),gold);label(packet,payload||'signal',2.8,.48,.1,'#fff2b8',true);group.add(packet);const p={t:.13};const move=()=>packet.position.copy(c.getPoint(p.t));move();tl.to(p,{t:.87,duration:1.35,ease:'sine.inOut',onUpdate:move},.16);const receiver=figs.get(to);if(receiver)tl.to(receiver.scale,{x:1.12,y:1.12,z:1.12,duration:.15,yoyo:true,repeat:1},1.49);}
            else if(focus.size){const a=f.actors.find(it=>focus.has(it.id));if(a){const ring=mesh(group,new T.TorusGeometry((a.width||1.42)*.52,.045,8,40),gold,a.x,a.y-.36,.12);ring.rotation.x=Math.PI*.38;tl.from(ring.scale,{x:1.65,y:1.65,z:1.65,duration:.65,ease:'power2.out'},.12);}}
            tl.timeScale(speed);if(reduced)tl.progress(1);else tl.play();draw();
        }};
        return()=>{controller.current=null;tl?.kill();observer.disconnect();el.removeEventListener('pointerdown',press);el.removeEventListener('pointerup',release);orbit.dispose();dispose(scene);renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
    },[steps,inspect]);
    const {speed,replay,paused}=playback;
    useEffect(()=>{controller.current?.draw(index,1);},[steps,index,replay,inspect]);
    useEffect(()=>{controller.current?.speed(speed);controller.current?.pause(paused);},[steps,index,replay,speed,paused]);
    return <div className="movie-theater"><div className="movie-screen" ref={host} aria-hidden="true">{!available&&'3D is unavailable. The phase and exact state are shown below.'}</div><div className="movie-legend"><span><i/> Gold = current action</span>{steps[index].actors.some(a=>a.dim)&&<span>Dim = ruled out</span>}{steps[index].actors.some(a=>a.done)&&<span>Mint = marked</span>}<span>Drag to orbit</span><button onClick={()=>controller.current?.reset()}>Reset view</button></div></div>;
}
MovieStage.propTypes={steps:PropTypes.array.isRequired,index:PropTypes.number.isRequired,playback:PropTypes.object.isRequired,inspect:PropTypes.func};
