import { parse } from 'acorn';

// The model may describe drawings, but it cannot execute JavaScript in the page.
const methods = new Set(`addWeakLearner animateBackprop animateForwardProp animateNodeSplit animateTrainingEpoch arrayCompare arrayDelete arrayHighlight arrayInsert arrayMovePointer arraySwap arrayUpdate assignCluster assignPointToCluster assignProbabilistic bstCompare bstCreateChild bstCreateRoot bstFound bstHighlightDirection bstInserted bstMoveProbe celebrateClusterConvergence celebrateCompletion celebrateSVMConvergence centerData clearNeuralNetwork colorPoint confetti connectLayers createArrayAPI createListNode createListPointer createProbabilityBar createRegionShading createTreeNodeAPI dpAnswer dpHighlight dpInit dpSet dpTransition drawDistanceLine drawEpsilonCircle drawErrorLine expandMargin flashResiduals focusCamera focusGroup glowLine graphConnect graphConnectWeighted graphCreateNode graphHighlight graphHighlightEdge graphPath highlight highlightDecisionPath highlightPoint highlightPrediction highlightTestPoint listDelete listHighlight listInsertAfter listMovePointer listNext markBorderPoint markCorePoint markNearest markNoise markSupportVectors move moveCentroid moveLine projectOntoPC pulse pulseMisclassified resetCamera rotateToEigenbasis setInputValues showAmountOfError showCalculation showClassDistribution showClassificationAccuracy showClusterStats showClusterSummary showCoefficientBars showDataMean showLikelihood showLoss showMajorityVote showMarginIndicator showModelEquation showMultipleEquation showPrediction showProbabilityCalculation showResiduals showTreeVote showVarianceBars showVotingResult spawn3DAxes spawn3DPoint spawnAxes spawnBayesPoint spawnBoostingTree spawnBranch spawnCentroid spawnClassPoint spawnClusterPoint spawnDBSCANPoint spawnDecisionBoundary spawnEigenvector spawnForestTrees spawnGaussian spawnGMMPoint spawnHyperplane spawnKNNPoint spawnLine spawnMarginPlanes spawnNNLayer spawnPCAPoint spawnPoint spawnPointCloud spawnPointsStaggered spawnRegressionPlane3D spawnSVMPoint spawnTreeNode swap treeHighlight treeShake updateDecisionBoundary updateEnsemblePrediction updateGaussian updateHyperplane updateProbabilityBar updateRegionShading updateRegressionModel updateWeight`.split(' '));

function literal(n, depth=0) {
    if (depth > 6 || !n) throw Error('Drawing data is too deeply nested.');
    if (n.type === 'Literal') {
        const v = n.value;
        if (typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= 0xffffff || typeof v === 'boolean' || v === null) return v;
        if (typeof v === 'string' && v.length <= 512 && !(v in Object.prototype) && v !== 'prototype') return v;
    }
    if (n.type === 'UnaryExpression' && n.operator === '-' && n.argument.type === 'Literal' && typeof n.argument.value === 'number') return -literal(n.argument,depth+1);
    if (n.type === 'ArrayExpression' && n.elements.length <= 200) return n.elements.map(a=>literal(a,depth+1));
    if (n.type === 'ObjectExpression' && n.properties.length <= 24) {
        const obj = Object.create(null);
        for (const p of n.properties) {
            const k = p.key?.name ?? p.key?.value;
            if (p.type !== 'Property' || p.kind !== 'init' || p.computed || p.method || typeof k !== 'string' || k in Object.prototype || k === 'prototype') throw Error('Unsupported drawing property.');
            obj[k] = literal(p.value,depth+1);
        }
        return obj;
    }
    throw Error('Expected plain drawing data.');
}

export function parseDrawCalls(source) {
    if (typeof source !== 'string' || source.length > 32000) throw Error('Drawing is too large.');
    const {body} = parse(source,{ecmaVersion:2022});
    if (body.length > 250) throw Error('Too many drawing instructions.');
    const calls = body.filter(s=>s.type!=='EmptyStatement').map(s=>{
        const e = s.expression, c = e?.callee, name = c?.property?.name;
        if (s.type !== 'ExpressionStatement' || e?.type !== 'CallExpression' || c?.type !== 'MemberExpression' || c.computed || c.object.name !== 'viz' || !methods.has(name)) throw Error('Unsupported drawing instruction.');
        const args = e.arguments.map(n=>literal(n));
        if (name==='dpInit' && args.slice(0,2).some(n=>!Number.isInteger(n)||n<0||n>48)) throw Error('Table is too large.');
        return [name,args];
    });
    if(!calls.length)throw Error('No drawing instructions were supplied.');
    return calls.map(([name,args])=>[name,...args]);
}
export function drawCalls(engine,source){
    for(const [name,...args] of parseDrawCalls(source)){
        if(typeof engine[name]!=='function')throw Error('This drawing instruction is not available.');
        engine[name](...args);
    }
}
