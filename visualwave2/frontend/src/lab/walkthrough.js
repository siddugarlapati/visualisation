// Compare locals within the same invocation: n in a recursive child is not its parent's n.
// Output, in contrast, is shared by the entire run. Compute both BEFORE selecting guided stops.
export function withContext(steps) {
    const calls = new Map();
    let output = '';
    return steps.map(frame => {
        const before = calls.get(frame.call) || null;
        calls.set(frame.call, {cells:frame.cells, items:frame.items});
        const printed = frame.output.slice(output.length);
        output = frame.output;
        return {...frame, before, printed};
    });
}

export function changedValues(frame) {
    const previous = frame.before?.cells || {};
    return Object.entries(frame.cells).flatMap(([name, now]) => {
        const seen = Object.hasOwn(previous, name);
        return seen && previous[name] === now ? [] : [{name, was:seen ? previous[name] : null, now}];
    });
}

export function stopTitle(frame, changes) {
    if (frame.printed) return 'Show a result on the screen';
    const link = frame.links?.find(([from]) => changes.some(c => c.name === from));
    if (link) return `Connect ${link[0]} to ${link[1]}`;
    if (changes.length === 1) return `${changes[0].was === null ? 'Remember' : 'Update'} ${changes[0].name}`;
    if (changes.length) return 'Look at the values in use';
    return 'Follow the next instruction';
}

export function pictureKey(frame, lang, propName) {
    if (propName==='lights' && /^[0-7]$/.test(frame.cells.lights || '')) return 'Each lamp is one switch. Add the labels on the lit lamps (4, 2, 1) to get the number stored in lights.';
    if (propName && propName!=='lights' && /^(?:[0-9]|1[0-2])$/.test(frame.cells[propName] || '')) return propName==='coins' ? 'Each gold disk stands for one coin. The monitor stays blank until the program prints.' : `Each parcel is one box collected. The pile shows the running ${propName}; watch it grow with each trip.`;
    const link = frame.links?.[0];
    if (link) return lang==='c' ? `The round tag is ${link[0]}. Follow its arrow to find the original ${link[1]} box.` : `The arrow means ${link[0]} is another name for ${link[1]}, not a second collection.`;
    const row = Object.keys(frame.items || {}).find(k=>frame.items[k].length && !frame.cells[k].startsWith('{'));
    if (row) return `Read the row named ${row} from left to right. [0] means its first spot, [1] its second. The monitor shows printed text.`;
    if (frame.stack?.length>1) return `These labels belong to this call of ${frame.scope}. A helper has its own names, even when they are spelled like the caller’s.`;
    return Object.keys(frame.cells).length ? 'A labeled block is a value the program remembers. The monitor is separate: only printed text appears there.' : 'No local value is displayed at this stop. Watch the instruction and the monitor for its effect.';
}
