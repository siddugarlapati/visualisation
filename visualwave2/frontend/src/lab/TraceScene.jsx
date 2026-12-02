import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import gsap from 'gsap';

const ink = '#eefaff', mint = '#59e4bf', blue = '#77aaff';
function label(group, text, y, color) {
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 96;
    const ctx = canvas.getContext('2d'); ctx.font = '600 46px system-ui'; ctx.textAlign = 'center';
    ctx.fillStyle = color; ctx.fillText(text, 256, 65, 490);
    const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({map, depthTest:false}));
    sprite.position.y = y; sprite.scale.set(3.5, .66, 1); group.add(sprite);
}
function dispose(group) {
    group.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); });
}

function solid(group, geometry, color, x, y, z) {
    const mesh = new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color,roughness:.38,metalness:.25}));
    mesh.position.set(x,y,z); group.add(mesh); return mesh;
}

function countTray(group, name, count, oldCount, motion) {
    solid(group,new RoundedBoxGeometry(2.9,.16,1.9,3,.07),0x396579,0,-.40,0);
    const coins = name==='coins';
    for (let i=0; i<count; i++) {
        const piece = solid(group,coins ? new THREE.CylinderGeometry(.26,.26,.13,32) : new RoundedBoxGeometry(.48,.46,.48,2,.025),coins ? 0xffc34c : 0xe9a665,
            (i%4-1.5)*.61,(coins ? -.24 : -.08)+Math.floor(i/8)*(coins ? .15 : .46),(Math.floor(i/4)%2-.5)*.72);
        if (motion && i>=oldCount) motion.from(piece.position,{y:1.3,duration:.45,ease:'bounce.out'},(i-oldCount)*.07);
    }
    label(group,name,1.46,mint); label(group,`${count} ${coins ? count===1?'coin':'coins' : count===1?'box':'boxes'}`,.86,ink);
}

function switches(group,count) {
    solid(group,new RoundedBoxGeometry(2.9,.2,1,3,.06),0x395366,0,-.4,0);
    [4,2,1].forEach((weight,i)=>{
        const on = (count & weight)!==0;
        const bulb = solid(group,new THREE.SphereGeometry(.25,16,12),on ? 0xffcf52 : 0x4b6475,(i-1)*.88,.05,0);
        if (on) bulb.material.emissive.setHex(0xa3761c);
        label(bulb,`${weight}: ${on?'on':'off'}`,.55,ink); bulb.children[0].scale.multiplyScalar(.6);
    });
    label(group,`lights = ${count}`,1.48,mint);
}

function monitor(group, frame, motion) {
    solid(group,new THREE.BoxGeometry(1,.13,.6),0x638395,0,-.48,0);
    solid(group,new THREE.BoxGeometry(.22,.42,.24),0x638395,0,-.24,0);
    solid(group,new RoundedBoxGeometry(2.65,1.25,.21,3,.08),frame.printed ? 0xf2b747 : 0x647d90,0,.48,0);
    solid(group,new THREE.BoxGeometry(2.42,1.04,.03),0x122638,0,.48,.12);
    const lastLine = frame.output.trimEnd().split('\n').at(-1);
    label(group,lastLine ? lastLine.slice(0,18) : frame.output ? '(blank line)' : '—',.48,ink);
    label(group,'screen',1.46,'#ffda92');
    if (frame.printed && motion) motion.from(group.scale,{x:.9,y:.9,z:.9,duration:.35},.18);
}

export default function TraceScene({frame, lang, propName, spotlight}) {
    const host = useRef(null), api = useRef(null);
    const [unavailable,setUnavailable] = useState(false);
    useEffect(() => {
        const el = host.current;
        let renderer;
        try { renderer = new THREE.WebGLRenderer({antialias:true, alpha:true}); }
        catch { setUnavailable(true); return; }
        renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
        el.append(renderer.domElement);
        const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-6,6,4,-4,.1,100);
        camera.position.set(1.8,4.8,17);
        const controls = new OrbitControls(camera, renderer.domElement); controls.enablePan = false;
        controls.minZoom = .6; controls.maxZoom = 2; controls.maxPolarAngle = Math.PI * .54;
        controls.target.set(0,.45,0); controls.update();
        scene.add(new THREE.HemisphereLight(0xe5fdff,0x253767,2.1));
        const light = new THREE.DirectionalLight(0xffffff,3); light.position.set(-4,8,5); scene.add(light);
        const grid = new THREE.GridHelper(60,60,0x304561,0x20344b); grid.position.y = -.6; scene.add(grid);
        let objects = new THREE.Group(), animation, cols = 1, rows = 1;
        const render = () => renderer.render(scene,camera);
        function resize() {
            const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
            const aspect = w/h, width = Math.max(6.8, cols*3.7), height = Math.max(4.5,rows*1.5+2.3,width/aspect);
            camera.left = -height*aspect/2; camera.right = -camera.left; camera.top = height/2; camera.bottom = -camera.top;
            camera.updateProjectionMatrix(); renderer.setSize(w,h); render();
        }
        const observer = new ResizeObserver(resize); observer.observe(el); controls.addEventListener('change',render);
        const loss = () => setUnavailable(true); renderer.domElement.addEventListener('webglcontextlost',loss);
        api.current = (f, language, propName, focus) => {
            const prev = f.before;
            animation?.kill(); scene.remove(objects); dispose(objects); objects = new THREE.Group(); scene.add(objects);
            const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
            animation = gsap.timeline({paused:true,onUpdate:render});
            const entries = [...Object.entries(f.cells), [null, f.output]];
            cols = Math.min(entries.length, el.clientWidth < 500 ? 2 : 4); rows = Math.ceil(entries.length/cols);
            const positions = new Map();
            entries.forEach(([name,value],i) => {
                const g = new THREE.Group(); objects.add(g);
                const count = Math.min(cols, entries.length - Math.floor(i/cols)*cols);
                const row = Math.floor(i/cols)-(rows-1)/2;
                g.position.set((i%cols-(count-1)/2)*3.65, -row*.9, row*2.7);
                positions.set(name,g.position);
                if(name && name===focus){const ring=solid(g,new THREE.TorusGeometry(1.38,.04,8,48),0xffc34c,0,-.46,0);ring.rotation.x=Math.PI/2;}
                if (name===null) { monitor(g,f,motion && animation); return; }
                if (name===propName && name==='lights' && /^[0-7]$/.test(value)) { switches(g,Number(value)); return; }
                if (name===propName && name!=='lights' && /^(?:[0-9]|1[0-2])$/.test(value)) {
                    countTray(g,name,Number(value),Number(prev?.cells[name]) || 0,motion && animation); return;
                }
                const changed = value !== prev?.cells[name];
                const target = f.links?.find(([from])=>from===name)?.[1];
                const array = !target && Array.isArray(f.items?.[name]) ? f.items[name] : null;
                const items = array?.length ? array : [value];
                const origins = (Array.isArray(prev?.items?.[name]) ? prev.items[name] : []).map((v,j)=>({v,j}));
                items.forEach((v,j) => {
                    const width = Math.min(1.8,2.8/items.length), isPtr = /^0x[\da-f]+$/i.test(v);
                    const geo = isPtr || target ? new THREE.CylinderGeometry(.68,.8,.52,24) : new RoundedBoxGeometry(width*.9,.85,1,3,.1);
                    const mat = new THREE.MeshStandardMaterial({color:changed ? 0x19a993 : 0x4173ba, roughness:.28, metalness:.28});
                    const mesh = new THREE.Mesh(geo,mat); mesh.position.x = (j-(items.length-1)/2)*width; g.add(mesh);
                    if (array?.length) {
                        label(mesh,v.slice(0,10),.7,ink); mesh.children[0].scale.multiplyScalar(.55);
                        if (!value.startsWith('{')) { label(mesh,`[${j}]`,0,'#ffffff'); mesh.children[1].scale.multiplyScalar(.46); }
                    }
                    if (motion && changed) {
                        const match = origins.findIndex(o=>o.v===v);
                        if (match>=0) {
                            const old = origins.splice(match,1)[0].j;
                            const oldCount = prev.items[name].length;
                            const oldX = (old-(oldCount-1)/2)*Math.min(1.8,2.8/oldCount);
                            animation.from(mesh.position,{x:oldX,duration:.45,ease:'power2.inOut'},0);
                        } else animation.from(mesh.scale,{x:.6,y:.35,z:.6,duration:.4,ease:'back.out(1.4)'},j*.035);
                    }
                });
                label(g,name,1.55,changed ? mint : blue);
                if (!array?.length) label(g,target ? `${language==='c'?'address of':'same as'} ${target}` : value.length > 18 ? value.slice(0,16)+'…' : value,.83,ink);
            });
            for (const [from,to] of f.links || []) {
                const a = positions.get(from), b = positions.get(to); if (!a || !b) continue;
                const dir = b.clone().sub(a); if (dir.length() < 2) continue;
                const length = dir.length()-1.9; dir.normalize(); objects.add(new THREE.ArrowHelper(dir,a.clone().addScaledVector(dir,.95),length,0xfbbf66,.35,.24));
            }
            if (propName==='coins' && f.printed && positions.has('coins') && f.printed.trim()===f.cells.coins) {
                const a=positions.get('coins'), b=positions.get(null), dir=b.clone().sub(a).normalize();
                objects.add(new THREE.ArrowHelper(dir,a.clone().addScaledVector(dir,1.42),Math.max(.3,a.distanceTo(b)-2.8),0xffcb6c,.23,.16));
                if(motion){const copy=solid(objects,new THREE.SphereGeometry(.12,16,10),0xffdf85,a.x,.55,a.z);animation.to(copy.position,{x:b.x,z:b.z,duration:.85,ease:'sine.inOut'},0);animation.to(copy.scale,{x:0,y:0,z:0,duration:.15},.8);}
            }
            resize();
            if (motion) animation.play();
        };
        return () => { api.current=null; observer.disconnect(); animation?.kill(); controls.dispose(); dispose(scene); renderer.domElement.removeEventListener('webglcontextlost',loss); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); };
    }, []);
    useEffect(() => { if (frame) api.current?.(frame,lang,propName,spotlight); },[frame,lang,propName,spotlight]);
    return <div ref={host} className="trace-canvas" aria-hidden="true">{unavailable && <span>3D is unavailable on this device. Follow the same steps in the values below.</span>}</div>;
}
TraceScene.propTypes = {frame:PropTypes.object.isRequired,lang:PropTypes.string.isRequired,propName:PropTypes.string,spotlight:PropTypes.string};
