import {useEffect,useMemo,useRef,useState} from 'react';
import PropTypes from 'prop-types';
import * as THREE from 'three';
import gsap from 'gsap';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {GSAPEngine} from '../engine/gsap_engine';
import {initBackground} from '../engine/background';
import {classicColor,classicFrame} from '../data/classicDsa';

const key=id=>`item:${id}`;
const at=a=>({x:a.x,y:a.y,z:a.z||0});
const different=(a,b)=>a.x!==b.x || a.y!==b.y || (a.z||0)!==(b.z||0);
function dispose(root){
    root.traverse(o=>{if(!o.isSprite)o.geometry?.dispose();for(const m of [o.material].flat()){m?.map?.dispose();m?.dispose();}});
    root.clear();
}

function draw(engine, frame, before, reduced){
    const actors=new Map(frame.actors.map(a=>[a.id,a])), old=new Map((before?.actors||[]).map(a=>[a.id,a]));
    const union=[...frame.actors,...[...old.values()].filter(a=>!actors.has(a.id))];
    const name=(id,text,x,y,z=0)=>{
        const group=new THREE.Group();group.position.set(x,y,z);engine._addSpriteLabel(group,text,-.5,.85);
        engine.scene.add(group);engine.objects[id]={id,group,type:'label'};
    };
    // Construct the native playground objects at the previous stop. Settle their factory
    // entrance tweens first, so a seek or replay never inherits an unfinished operation.
    const setup=gsap.context(()=>{
        engine.tl=gsap.timeline();engine.arrays={};
        for(const a of union.filter(a=>['rack','channel','peg','caption'].includes(a.kind))){
            if(a.kind==='caption')name(key(a.id),a.label,a.x,a.y);
            else if(a.kind==='channel'){engine.createQueue(key(a.id),a.x,a.y);engine.objects[key(a.id)].group.scale.x=a.width;}
            else engine.createStack(key(a.id),a.x,a.y);
            if(a.label && a.kind!=='caption')name(`title:${a.id}`,a.label,a.x,a.y-.95);
        }
        for(const a of union){
            const id=key(a.id),p=at(old.get(a.id)||a);if(engine.objects[id])continue;
            if(a.kind==='plate'||a.kind==='disk'){
                const peg=a.kind==='disk'?union.find(t=>t.kind==='peg'&&t.x===a.x)?.id:null;
                engine.stackPush(key(peg||a.holder||'@stack'),id,a.label);
            }else if(a.kind==='customer')engine.queueEnqueue(key(a.holder||'@queue'),id,a.label,false);
            else if(a.kind==='link')engine.createListNode(id,a.label,p.x,p.y);
            else if(a.kind==='station')engine.createSphereNode(id,a.label,p);
            else engine.createRoundedCube(id,a.label,p,true);
        }
        engine.tl.totalProgress(1);
    });
    for(const t of setup.getTweens())t.totalProgress(1);setup.kill();engine.tl.kill();
    for(const a of union){
        const obj=engine.objects[key(a.id)],g=obj.group;g.position.copy(at(old.get(a.id)||a));
        // A GSAP `from` tween owns a zero-scale startAt. The settled snapshot must be visible on seek.
        g.scale.set(a.kind==='channel'?a.width:1,1,1);g.rotation.set(0,0,0);g.userData.actorId=a.id;
        if(a.kind==='disk')obj.mesh.scale.x=a.width/1.3;
        if(['plate','disk','customer'].includes(a.kind))for(const child of g.children)if(child.isSprite){child.position.set(0,.01,.85);child.scale.multiplyScalar(.85);}
        if(a.id.startsWith('bucket'))g.scale.set(1.35,.7,1);
        if(a.tag && !frame.pointers.some(([,id])=>id===a.id)){
            const fixed=/^\[\d+\]$|^buffer \d+$/.test(a.tag);
            if(fixed && actors.has(a.id))name(`slot:${a.id}`,a.tag,a.x,a.y-1);
            else if(!fixed)engine._addSpriteLabel(g,a.tag,a.kind==='station'||a.kind==='plate'?.6:1.35,.72);
        }
        const color=classicColor(frame,a.id);if(color!==null){const mesh=obj.mesh||obj.core||g.children.find(c=>c.isMesh);
            if(mesh?.material?.color){mesh.material.color.setHex(color);mesh.material.emissive?.setHex(color);}}
    }
    const timeline=gsap.timeline({paused:true});engine.tl=timeline;
    const effects=gsap.context(()=>{
        if(frame.topic==='bubble_sort' && frame.focus.length===2){const [a,b]=frame.focus.map(id=>actors.get(id));
            const comparison=frame.phase==='Compare'?`${a.label} ? ${b.label}`:`${a.label} ${Number(a.label)>Number(b.label)?'>':'≤'} ${b.label}`;
            name('@comparison',comparison,(a.x+b.x)/2,Math.max(a.y,b.y)+2.65);}
        for(const l of frame.links){if(l.a===l.b){const a=actors.get(l.a);name(`loop:${l.a}`,`↻ ${l.label||'self'}`,a.x+1.3,a.y+.55);continue;}
            // Keep existing roads lit while only the active traversal travels along one.
            if(before?.links.some(e=>e.a===l.a&&e.b===l.b)){
                const built=gsap.context(()=>engine.connect(key(l.a),key(l.b),l.directed!==false));
                for(const t of built.getTweens())t.totalProgress(1);built.kill();
            }else engine.connect(key(l.a),key(l.b),l.directed!==false);
            const conn=engine.connections.at(-1);if(l.label&&conn){const p=conn.mesh.geometry.parameters.path.getPoint(.5);name(`weight:${l.a}:${l.b}`,l.label,p.x,p.y+.4,p.z);conn.labelId=`weight:${l.a}:${l.b}`;}
        }
        if(frame.trail){const [a,b]=frame.trail;engine.highlightEdge(key(a),key(b),0xffdf36);engine.traceConnection(key(a),key(b));}
        const moved=frame.actors.filter(a=>old.has(a.id)&&different(old.get(a.id),a));
        const [one,two]=moved;
        const swap=moved.length===2&&one.y===two.y&&old.get(one.id).x===two.x&&old.get(two.id).x===one.x;
        if(swap)engine.swap(key(one.id),key(two.id),1.2,one.x,two.x);
        for(const a of union){const obj=engine.objects[key(a.id)],g=obj.group,prev=old.get(a.id);
            if(!actors.has(a.id)){timeline.to(g.position,{y:g.position.y+1.5,duration:.35},0).to(g.scale,{x:0,y:0,z:0,duration:.32},.2);continue;}
            if(!prev){timeline.from(g.scale,{x:.05,y:.05,z:.05,duration:.5,ease:'back.out(1.7)'},0);continue;}
            if(!different(prev,a)||swap&&moved.includes(a))continue;
            if(a.kind==='disk'){const top=Math.max(...union.filter(t=>t.kind==='disk').map(t=>t.y))+2.3;
                timeline.to(g.position,{y:top,duration:.3},0).to(g.position,{x:a.x,duration:.55,ease:'power2.inOut'},.3).to(g.position,{y:a.y,duration:.35},.85);
            }else timeline.to(g.position,{...at(a),duration:.85,ease:'power2.inOut'},0);
        }
        for(const [pointer,id] of frame.pointers){
            const target=engine.objects[key(id)].group, start=target.position.clone(),dest=actors.get(id);
            target.position.copy(at(dest));engine.arrays[pointer]={cells:[key(id)]};engine.arrayMovePointer(pointer,0,pointer);target.position.copy(start);
            const p=engine.objects[`ptr_${pointer}`],label=p.group.children.find(c=>c.isSprite);
            const priorPointer=before?.pointers.find(([name])=>name===pointer),from=old.get(priorPointer?.[1])||dest;
            p.group.position.set(from.x,from.y+p.yOffset,(from.z||0)+.5);
            label.position.y=p.yOffset>0?1.5:-1.55;label.material.depthTest=false;label.renderOrder=2;
        }
        if(frame.focus.length<=2)for(const id of frame.focus){const color=classicColor(frame,id);if(color!==null)engine.highlight(key(id),color,.3);}
    });
    // The classic engine starts some effects outside its timeline (notably highlight beams).
    // Put those under the same pause/speed/replay clock as the operation itself.
    for(const anim of effects.data)if(anim.parent===gsap.globalTimeline && anim!==timeline)timeline.add(anim,0);
    if(reduced)timeline.totalProgress(1);else timeline.play();
    return ()=>{timeline.kill();effects.kill();};
}

export default function ClassicDSAStage({topic,steps,index,playback,inspect}){
    const frames=useMemo(()=>steps.map(f=>classicFrame(topic,f)),[steps,topic]);
    const host=useRef(null),api=useRef(null);const [failed,setFailed]=useState(false);
    useEffect(()=>{
        const el=host.current;let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}catch{setFailed(true);return;}
        renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;el.append(renderer.domElement);
        const scene=new THREE.Scene(),background=initBackground(scene),camera=new THREE.PerspectiveCamera(50,1,.1,1000);
        const room=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer),env=pmrem.fromScene(room,.04);scene.environment=env.texture;scene.environmentIntensity=.8;room.dispose();pmrem.dispose();
        const sun=new THREE.DirectionalLight(0xffffff,1.5);sun.position.set(10,15,10);sun.castShadow=true;const fill=new THREE.DirectionalLight(0x88bbff,.6);fill.position.set(-10,8,5);scene.add(sun,fill,new THREE.AmbientLight(0x334466,.7));
        const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));composer.addPass(new UnrealBloomPass(new THREE.Vector2(1,1),.35,.6,.85));
        const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.05;controls.minDistance=4;controls.maxDistance=120;
        const layer=new THREE.Group();scene.add(layer);layer.environment=env.texture;
        const engine=new GSAPEngine(scene,camera,controls);engine.scene=layer;engine.particles.instancedMesh.visible=false;
        const bound=new THREE.Box3();for(const f of frames){for(const a of f.actors)bound.expandByPoint(new THREE.Vector3(a.x,a.y,a.z||0));for(const [ptr,id] of f.pointers){const a=f.actors.find(n=>n.id===id);if(a)bound.expandByPoint(new THREE.Vector3(a.x,a.y+(['MID','pivot','k'].includes(ptr)?-3.8:['R','j'].includes(ptr)?5:3.6),1));}}if(bound.isEmpty())bound.expandByPoint(new THREE.Vector3());
        layer.position.y=2-bound.min.y;const center=bound.getCenter(new THREE.Vector3());center.y+=layer.position.y+.75;const size=bound.getSize(new THREE.Vector3());let fitted=true,dirty=true,visible=true,stop;
        const fit=()=>{const distance=Math.max(9,(size.x+5.5)/(camera.aspect*.85),(size.y+6.5)/.85);controls.target.copy(center);camera.position.copy(center).add(new THREE.Vector3(0,7,26).normalize().multiplyScalar(distance));controls.update();};
        controls.addEventListener('start',()=>{fitted=false;});
        const resize=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);composer.setSize(w,h);background.resize(w,h);if(fitted)fit();dirty=true;};
        const obs=new ResizeObserver(resize);obs.observe(el);resize();
        const clear=()=>{stop?.();engine.tl?.kill();engine._disposeAll();dispose(layer);};
        const reduced=matchMedia('(prefers-reduced-motion: reduce)');let currentFrame;
        const ray=new THREE.Raycaster();let down;
        const press=e=>{down=[e.clientX,e.clientY];};
        const pick=e=>{if(!inspect||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;const r=el.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);let o=ray.intersectObjects(layer.children,true)[0]?.object;while(o&&!o.userData.actorId)o=o.parent;const a=currentFrame?.actors.find(a=>a.id===o?.userData.actorId);if(a)inspect(a.id);};
        el.addEventListener('pointerdown',press);el.addEventListener('pointerup',pick);
        controls.addEventListener('change',()=>{dirty=true;});
        api.current={draw:n=>{clear();currentFrame=frames[n];stop=draw(engine,currentFrame,frames[n-1],reduced.matches);dirty=true;},clock:(speed,paused)=>{engine.tl?.timeScale(speed);if(!reduced.matches)engine.tl?.paused(paused);},fit:()=>{fitted=true;fit();dirty=true;}};
        const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;dirty=true;});visibility.observe(el);
        renderer.setAnimationLoop(ms=>{if(!visible||document.hidden)return;controls.update();if(reduced.matches&&!dirty)return;background.update(reduced.matches?0:ms/1000);if(engine.connections.length||engine.billboards.length)engine.tick();composer.render();dirty=false;});
        return()=>{api.current=null;renderer.setAnimationLoop(null);visibility.disconnect();obs.disconnect();el.removeEventListener('pointerdown',press);el.removeEventListener('pointerup',pick);clear();engine.dispose();controls.dispose();composer.passes.forEach(p=>p.dispose?.());composer.dispose();env.dispose();dispose(scene);renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
    },[frames,inspect]);
    useEffect(()=>{api.current?.draw(index);},[frames,index,playback.replay]);
    useEffect(()=>{api.current?.clock(playback.speed,playback.paused);},[frames,index,playback.speed,playback.paused,playback.replay]);
    return <div className="classic-theater"><div className="classic-screen" ref={host} aria-hidden="true"/>{failed&&<p role="status">3D is unavailable on this device. Follow the operation log and values below.</p>}<div className="classic-key"><span>Inspect</span><span>{topic==='stack'||topic==='tower_of_hanoi'?'Stacked blocks':'Exchange or remove'}</span><span>Confirmed</span><button type="button" onClick={()=>api.current?.fit()}>Fit view</button></div></div>;
}
ClassicDSAStage.propTypes={topic:PropTypes.string.isRequired,steps:PropTypes.array.isRequired,index:PropTypes.number.isRequired,playback:PropTypes.object.isRequired,inspect:PropTypes.func};
