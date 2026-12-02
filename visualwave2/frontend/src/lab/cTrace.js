import { parser } from '@lezer/cpp';

// Instrument syntax-tree statement boundaries; never evaluate a learner's expression twice.
export function instrumentC(code) {
    const edits = [];
    const text = n => code.slice(n.from, n.to);
    const insert = (at, s) => edits.push([at, s]);
    const children = n => { const a = []; for (let c = n.firstChild; c; c = c.nextSibling) a.push(c); return a; };
    const tag = `VW${Math.random().toString(36).slice(2)}:`;
    const counter = tag.slice(0,-1) + "_calls", call = counter + "_here";
    function declarations(node, vars) {
        const type = node.getChild('PrimitiveType');
        for (const init of children(node)) {
            const d = init.name === 'InitDeclarator' ? init.firstChild : init;
            const id = d.name === 'Identifier' ? d : d.getChild('Identifier');
            if (!id) continue;
            const name = text(id);
            delete vars[name]; // A new declaration can shadow an observable outer variable.
            if ((init.name !== 'InitDeclarator' && node.name !== 'ParameterDeclaration') || !type) continue;
            if (d.name === 'Identifier' && /^(int|short|long|char|float|double)$/.test(text(type)))
                vars[name] = { format: '%g', args: [`(double)${name}`] };
            if (d.name === 'PointerDeclarator') vars[name] = { format: '%p', args: [name] };
            if (d.name === 'ArrayDeclarator' && text(type) === 'char' && init.lastChild.name === 'String') {
                // Include the end marker; never read beyond the actual array, even after edits.
                const args = Array.from({length:6}, (_,i)=>`(${i}<sizeof(${name})?(int)(unsigned char)${name}[${i}]:-1)`);
                vars[name] = {format:'chars[%d,%d,%d,%d,%d,%d]', args};
            }
            const size = Number(d.getChild('Number') && text(d.getChild('Number')));
            if (d.name === 'ArrayDeclarator' && size > 0 && init.lastChild.name === 'InitializerList') {
                const args = Array.from({length: Math.min(size, 6)}, (_, i) => `(double)${name}[${i}]`);
                vars[name] = { format: `[${args.map(() => '%g').join(', ')}${size > 6 ? ', …' : ''}]`, args };
            }
        }
    }
    function walk(node, vars, scope) {
        const kind = node.name;
        if (kind === 'FunctionDefinition') scope = text(node.getChild('FunctionDeclarator')?.getChild('Identifier') || node).slice(0, 48);
        if (['CompoundStatement', 'ForStatement', 'FunctionDefinition'].includes(kind)) vars = Object.assign(Object.create(null), vars);
        const parent = node.parent?.name;
        if (kind === 'CompoundStatement' && parent === 'FunctionDefinition') insert(node.from+1, ` int ${call}=++${counter}; `);
        const statement = scope && (kind.endsWith('Statement') || kind === 'Declaration') && kind !== 'CompoundStatement' && kind !== 'CaseStatement';
        const body = statement && node.parent?.lastChild?.from === node.from && /^(For|While|If)Statement$/.test(parent);
        const naked = statement && /^(If|While|Do|For)Statement$/.test(parent) && kind !== 'Declaration';
        const record = statement && (parent === 'CompoundStatement' || parent === 'CaseStatement' || naked || body);
        const after = kind === 'Declaration' || kind === 'ExpressionStatement';
        if (kind === 'Declaration' && ['CompoundStatement','ForStatement','CaseStatement'].includes(parent) || kind === 'ParameterDeclaration' && scope) declarations(node, vars);
        if (kind === 'ExpressionStatement' && /^free\s*\(/.test(text(node))) {
            for (const k of Object.keys(vars)) if (vars[k].format === '%p') delete vars[k];
        }
        if (record) {
            const fields = Object.entries(vars).slice(-10);
            const line = code.slice(0, node.from).split('\n').length;
            const format = `${tag}${line}\t%d\t${scope}` + fields.map(([k,v]) => `\t${k}@%p=${v.format}`).join('');
            const args = fields.flatMap(([k,v]) => [`&${k}`, ...v.args]);
            const emit = ` fflush(stdout); fprintf(stderr,"${format}\\n",${call}${args.length ? ','+args.join(',') : ''}); `;
            if (naked) insert(node.from, '{');
            if (!after) insert(node.from, emit);
            for (const c of children(node)) walk(c, vars, scope);
            if (after) insert(node.to, emit);
            if (naked) insert(node.to, '}');
            return;
        }
        for (const c of children(node)) walk(c, vars, scope);
    }
    walk(parser.parse(code).topNode, Object.create(null), '');
    let result = '', cursor = 0;
    for (const [at, s] of edits.sort((a,b) => a[0]-b[0])) { result += code.slice(cursor, at) + s; cursor = at; }
    return { source: `#include <stdio.h>\nstatic int ${counter}=0;\n` + result + code.slice(cursor), tag };
}
