export async function runC(Pico, { source, tag }, stdin) {
    const steps = [], bytes = new TextEncoder().encode(stdin);
    let offset = 0, output = '', errors = '', error = '';
    const runtime = await Pico({
        stdin: () => bytes[offset++] ?? null,
        printErr: s => {
            if (!s.startsWith(tag)) { errors = (errors + s + '\n').slice(-1000); return; }
            if (steps.length >= 240) throw Error('Step limit reached (240). Try a smaller input.');
            const [line, call, scope, ...fields] = s.slice(tag.length).split('\t');
            const entries = fields.map(f => f.match(/^([^@]+)@([^=]+)=(.*)$/)).filter(Boolean);
            const links = entries.flatMap(([,k,,v]) => entries.filter(([,other,addr]) => other !== k && addr === v).map(([,other]) => [k,other]));
            const items = Object.fromEntries(entries.filter(e=>e[3].startsWith('[')).map(([,k,,v])=>[k,v.slice(1,-1).split(', ').slice(0,6)]));
            for (const e of entries.filter(e=>e[3].startsWith('chars['))) {
                const chars = e[3].slice(6,-1).split(',').map(Number).filter(n=>n>=0);
                items[e[1]] = chars.map(n=>n===0 ? '\\0' : n>=32 && n<=126 ? String.fromCharCode(n) : `0x${n.toString(16)}`);
                e[3] = items[e[1]].join(' ');
            }
            steps.push({ line: Number(line), call:Number(call), scope, links, items, cells: Object.fromEntries(entries.map(([,k,,v]) => [k,v])), output });
        },
    });
    // PicoC buffers partial lines. Capture stdout bytes at each fflush, including text without a newline.
    const stream = runtime.FS.getStream(1), decoder = new TextDecoder();
    stream.stream_ops = { ...stream.stream_ops, write(_stream, buffer, start, length) {
        if (output.length + length > 4096) throw Error('Output limit reached (4096 characters).');
        output += decoder.decode(buffer.subarray(start, start + length), {stream:true}); return length;
    } };
    runtime.FS.writeFile('/lesson.c', source);
    try {
        const status = runtime.callMain(['lesson.c']);
        if (status) {
            const diagnostic = (errors || output).match(/lesson\.c:(\d+):(\d+) ([^\n]+)/);
            error = diagnostic ? `Line ${Math.max(1, Number(diagnostic[1])-2)}: ${diagnostic[3]}` : `Program exited with status ${status}.`;
            if (diagnostic) output = steps.at(-1)?.output || '';
        }
    } catch (e) { error = e.message || String(e); }
    return { steps, output, error: error || errors || null };
}
