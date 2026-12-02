import workerSource from './worker.js?raw';
import cTracer from './cRuntime.js?raw';
import pyTracer from './trace.py?raw';
import { instrumentC } from './cTrace.js';

const frameHTML = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; connect-src 'none'"><script>
onmessage = e => {
  if (e.source !== parent || !e.ports[0]) return;
  onmessage = null;
  const port = e.ports[0], worker = new Worker(URL.createObjectURL(new Blob([e.data.worker], {type:'text/javascript'})));
  worker.onmessage = e => { worker.terminate(); port.postMessage(e.data); };
  worker.onerror = e => { worker.terminate(); port.postMessage({error:e.message || 'Runtime could not start.',steps:[],output:''}); };
  worker.postMessage(e.data.job);
};</script>`;

const short = (s,max) => typeof s==='string' && s.length<=max;
function validFrame(s) {
    const cells = s?.cells;
    return cells && typeof cells === 'object' && !Array.isArray(cells) && Object.keys(cells).length<=14 && Object.entries(cells).every(([k,v])=>short(k,512) && short(v,512)) &&
        Number.isSafeInteger(s.call) && s.call>0 && Number.isInteger(s.line) && s.line>0 && short(s.scope,512) && short(s.output,4096) &&
        (!s.stack || Array.isArray(s.stack) && s.stack.length<=8 && s.stack.every(k=>short(k,512))) &&
        (!s.links || Array.isArray(s.links) && s.links.length<=100 && s.links.every(pair=>Array.isArray(pair) && pair.length===2 && pair.every(k=>Object.hasOwn(cells,k)))) &&
        (!s.items || typeof s.items==='object' && Object.entries(s.items).every(([k,v])=>Object.hasOwn(cells,k) && Array.isArray(v) && v.length<=6 && v.every(x=>short(x,512))));
}

export async function runProgram(lang, source, input, signal) {
    if (!['python','c'].includes(lang) || !source.trim() || source.length > 8000 || input.length > 2048) throw Error('Enter up to 8,000 characters of code and 2,048 characters of input.');
    const paths = lang === 'c' ? ['picoc.mjs'] : ['pyodide.js','pyodide.asm.js','pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json'];
    const dir = lang === 'c' ? 'picoc-web-1.1.0' : 'pyodide-0.28.3';
    const assets = Object.fromEntries(await Promise.all(paths.map(async name => {
        const res = await fetch(`${import.meta.env.BASE_URL}lab-runtime/${dir}/${name}`, {signal:AbortSignal.any([signal,AbortSignal.timeout(45000)])});
        if (!res.ok || res.headers.get('content-type')?.includes('text/html')) throw Error('Language tools could not load. Refresh and try again.');
        return [name, await res.arrayBuffer()];
    })));
    signal.throwIfAborted();
    const job = {lang, assets, input, program:lang === 'c' ? instrumentC(source) : source, tracer:lang === 'c' ? cTracer : pyTracer};
    const frame = document.createElement('iframe');
    frame.sandbox = 'allow-scripts'; frame.hidden = true; frame.title = 'Isolated language runtime';
    const {port1, port2} = new MessageChannel();
    let timer, abort;
    try {
        return await new Promise((resolve,reject) => {
            abort = () => reject(new DOMException('Run stopped.', 'AbortError'));
            timer = setTimeout(() => reject(Error('Run timed out. Try fewer iterations or a smaller input.')), 12000);
            signal.addEventListener('abort', abort, {once:true});
            port1.onmessage = ({data}) => {
                if (!Array.isArray(data?.steps) || data.steps.length > 240 || !short(data.output,4096) || data.error!=null && !short(data.error,1024) || !data.steps.every(validFrame)) return reject(Error('Invalid runtime response.'));
                resolve({...data, steps:data.steps.map(({line,call,scope,stack,cells,links,items,output})=>({line,call,scope,stack,cells,links,items,output}))});
            };
            frame.onload = () => frame.contentWindow.postMessage({worker:workerSource, job}, '*', [port2, ...Object.values(assets)]);
            frame.srcdoc = frameHTML;
            document.body.append(frame);
        });
    } finally {
        clearTimeout(timer); signal.removeEventListener('abort',abort); port1.close(); port2.close(); frame.remove();
    }
}
