/* global importScripts, loadPyodide */
// A classic worker inside an opaque-origin iframe. All runtime bytes arrive from the app.
self.onmessage = async ({data: {lang, assets, program, input, tracer}}) => {
    const jsURL = b => URL.createObjectURL(new Blob([b], {type:'text/javascript'}));
    try {
        let result;
        if (lang === 'python') {
            importScripts(jsURL(assets['pyodide.js']), jsURL(assets['pyodide.asm.js']));
            self.fetch = async url => {
                const key = String(url).split('/').pop();
                if (!Object.hasOwn(assets,key)) throw Error('This lab has no network access.');
                return new Response(assets[key], {headers:{'Content-Type':key.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream'}});
            };
            const py = await loadPyodide({indexURL:'https://lab.invalid/', lockFileContents:new TextDecoder().decode(assets['pyodide-lock.json']), jsglobals:Object.create(null)});
            py.runPython(tracer);
            result = JSON.parse(await py.globals.get('visualwave_run')(program, input));
        } else {
            const { default:Pico } = await import(jsURL(assets['picoc.mjs']));
            const { runC } = await import(jsURL(tracer));
            result = await runC(Pico, program, input);
        }
        self.postMessage(result);
    } catch (e) { self.postMessage({steps:[], output:'', error:String(e.message || e).slice(0,500)}); }
};
