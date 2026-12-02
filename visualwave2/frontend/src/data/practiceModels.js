export function twoSum(values,target){
    const memory=new Map(),steps=[];
    const item=(id,label,note)=>({id,kind:'ticket',label,note});
    function record(title,explanation,i,answer=[]){steps.push({title,explanation,lanes:[{label:'Unread',items:values.slice(i).map((v,j)=>item(`i${i+j}`,String(v),`Input position ${i+j}`))},{label:'Remembered',items:[...memory].map(([v,j])=>item(`i${j}`,String(v),`Stored at position ${j}`))},{label:'Pair',items:answer.map(j=>item(`answer${j}`,String(values[j]),`Position ${j} participates in the answer.`))}]});}
    record('Read the target',`Find two different positions whose values add up to ${target}.`,0);
    for(let i=0;i<values.length;i++){const v=values[i],need=target-v;
        record(`Look for ${need}`,`${target} − ${v} = ${need}. Check the remembered tray before storing the current tile.`,i);
        if(memory.has(need)){const pair=[memory.get(need),i];record('Return the pair',`${need} + ${v} = ${target}. The matching positions are ${pair.join(' and ')}.`,i+1,pair);return {steps,pair};}
        if(!memory.has(v))memory.set(v,i);record(`Remember ${v}`,`No earlier ${need} was available. Keep the first position for ${v} and move on.`,i+1);
    }
    record('No matching pair','Every tile has been checked. No two different positions reach the target.',values.length);return {steps,pair:null};
}

export function regressionSteps(points){
    const x=points.reduce((a,p)=>a+p[0],0)/points.length,y=points.reduce((a,p)=>a+p[1],0)/points.length;
    const slope=points.reduce((a,p)=>a+(p[0]-x)*(p[1]-y),0)/points.reduce((a,p)=>a+(p[0]-x)**2,0),b=y-slope*x;
    const loss=(m,c)=>points.reduce((a,[x,y])=>a+(y-(m*x+c))**2,0);
    return [{title:'Plot the receipts',explanation:'Each dot is one observed receipt. Its horizontal position is the item count and its height is the total paid.'},
        {title:'Try one flat prediction',explanation:`Predict the average, ${y.toFixed(2)}, for every receipt. The dashed gaps show missed amounts. Total squared error: ${loss(0,y).toFixed(2)}.`,line:[0,y]},
        {title:'Fit the line',explanation:`Tilt and shift the line to minimize those squared gaps. Prediction = ${slope.toFixed(2)} × items + ${b.toFixed(2)}. Total squared error: ${loss(slope,b).toFixed(2)}.`,line:[slope,b]},
        {title:'Read a prediction',explanation:`At 3 items, the fitted line predicts ${(3*slope+b).toFixed(2)}. This is a model estimate, not an extra receipt.`,line:[slope,b],prediction:3*slope+b}];
}
export function clusterSteps(points){
    let centers=[points[0],points.at(-1)], previous='';const steps=[{title:'Place two meeting points',explanation:'Dots are locations on a map. The two larger rings start at the first and last locations.',centers}];
    for(let n=0;n<16;n++){
        const assignment=points.map(([x,y])=>centers.map(([a,b])=>(a-x)**2+(b-y)**2)).map(([a,b])=>Number(b<a));
        if(assignment.join(',')===previous){steps.push({title:'The groups are stable',explanation:'Every dot still chooses the same nearest ring. No group changes, so this run stops.',centers,assignment});break;}
        previous=assignment.join(',');steps.push({title:`Assign dots · round ${n+1}`,explanation:'Each dot joins its nearest ring. A line connects the dot to the meeting point it chose.',centers,assignment});
        centers=centers.map((old,i)=>{const group=points.filter((_,j)=>assignment[j]===i);return group.length?[0,1].map(k=>group.reduce((sum,p)=>sum+p[k],0)/group.length):old;});
        steps.push({title:'Move the meeting points',explanation:'Each ring slides to the average position of its own group. The next round checks whether any dot should switch groups.',centers,assignment});
    }return steps;
}
