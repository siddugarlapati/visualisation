import {actor,edge,shot} from './dsaMovie.js';

const lesson=(id,name,question,why)=>({id,name,question,why});
export const mlTopics=[
    lesson('linear_regression','Linear Regression','How does a line predict a receipt total?','A least-squares line minimizes the sum of squared vertical errors.'),
    lesson('k_means','K-Means Clustering','Where should two groups meet?','Assign each dot to its closest center, then move each center to its group average.'),
    lesson('multiple_regression','Multiple Regression','Can two features explain a delivery bill?','A plane gives each feature its own coefficient. Here the training observations follow a known linear rule exactly.'),
    lesson('logistic_regression','Logistic Regression','How can a number become a class probability?','A weighted score passes through the sigmoid. Training adjusts the weight and bias to reduce classification loss.'),
    lesson('svm','Support Vector Machine','Why update a separator even after a correct prediction?','A linear SVM penalizes examples inside the margin. A signed margin below one contributes hinge loss.'),
    lesson('pca','Principal Component Analysis','Can we represent a two-dimensional cloud using one coordinate?','Center the points, find the direction of greatest variance, then project each point onto that direction.'),
    lesson('decision_tree','Decision Tree','Which yes/no question best separates these labels?','This depth-one tree chooses a split by weighted Gini impurity. A leaf predicts the majority label among its examples.'),
    lesson('random_forest','Random Forest','What happens when several small trees disagree?','These three one-feature trees train on different bootstrap samples. Their majority vote decides the prediction.'),
    lesson('knn','K-Nearest Neighbors','Which nearby examples vote on an unknown point?','Distance selects neighbors; only the three closest labeled examples vote. The query does not become training data.'),
    lesson('naive_bayes','Naive Bayes','Which class better explains two observed features?','Multiply a prior by the two class-conditional likelihoods, assuming conditional independence. Normalize the two scores.'),
    lesson('dbscan','DBSCAN Clustering','Can nearby points form groups without choosing a group count?','A core point has enough neighbors within ε, counting itself. Connected core neighborhoods grow a cluster; isolated points can remain noise.'),
    lesson('gmm','Gaussian Mixture Model','Must a point belong entirely to just one group?','Each Gaussian gives a likelihood. Responsibilities are normalized weights; the next mean is a weighted average.'),
    lesson('gradient_boosting','Gradient Boosting','What can the next learner fix that the previous one missed?','Each regression stump fits the remaining residuals. Add only a fraction of its correction to the current prediction.'),
    lesson('neural_network','Neural Network','How does a signal pass through a hidden unit?','This forward-pass example uses fixed weights. Multiply inputs by weights, add a bias, apply an activation, and send the result onward.'),
    lesson('gradient_descent','Gradient Descent','How does the slope tell us which way to move?','For loss (w − 3)² the derivative is 2(w − 3). A small step against that slope lowers the loss in this example.'),
];
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const fmt=n=>Number(n.toFixed(3)).toString();
const sigmoid=x=>1/(1+Math.exp(-x));
const token=(id,label,x,y,tag,kind='tile')=>actor(id,label,x,y,kind,tag);
const xs=[1,2,3,5,6,7],ys=[0,0,0,1,1,1];
const samples=(points=xs,labels=ys)=>points.map((x,i)=>token(`p${i}`,x,(x-4)*1.45,.55,`class ${labels[i]}`,'station'));
const query=x=>token('q',`x=${x}`,(x-4)*1.45,-1.5,'query','tile');
const gini=y=>{const p=mean(y);return 2*p*(1-p);};
function stump(data,loss=gini){let best;const keys=[...new Set(data.map(p=>p[0]))].sort((a,b)=>a-b);
    for(let i=1;i<keys.length;i++){const cut=(keys[i-1]+keys[i])/2,l=data.filter(p=>p[0]<=cut).map(p=>p[1]),r=data.filter(p=>p[0]>cut).map(p=>p[1]),score=(l.length*loss(l)+r.length*loss(r))/data.length;
        if(!best||score<best.score)best={cut,score,left:mean(l),right:mean(r)};}
    return best||{cut:keys[0],left:mean(data.map(p=>p[1])),right:mean(data.map(p=>p[1])),score:0};}
const predict=(tree,x)=>x<=tree.cut?tree.left:tree.right;

export function mlMovie(id,input=4){
    const x=Number(input);if(!Number.isFinite(x)||x<1||x>7)throw Error('Choose a value from 1 to 7.');
    const steps=[];let result='';const add=(phase,title,explanation,actors,focus=[],trail,state=title,links=[])=>steps.push(shot(phase,title,explanation,actors,{focus,trail,state,links}));
    const pipeline=(left,middle,right)=>[token('in',left,-3.8,0,'input','frontend'),token('model',middle,0,.85,'model','model'),token('out',right,3.8,0,'output','frontend')];
    const modelStep=(phase,title,why,left,mid,right,from='in',to='model',payload=left)=>add(phase,title,why,pipeline(left,mid,right),[from,to],[from,to,payload],`${left} → ${mid} → ${right}`,[edge('in','model'),edge('model','out')]);
    if(id==='knn'){
        const actors=[...samples(),query(x)],neighbors=xs.map((v,i)=>({i,d:Math.abs(v-x)})).sort((a,b)=>a.d-b.d||a.i-b.i).slice(0,3);let votes=0;
        add('Observe','Place the query',`The unlabeled query is at ${x}. The six known points keep their labels.`,actors,['q']);
        neighbors.forEach(({i,d},j)=>{votes+=ys[i];add('Measure',`Neighbor ${j+1}: ${xs[i]}`,`Distance |${x} − ${xs[i]}| = ${d}. This point votes for class ${ys[i]}.`,actors,['q',`p${i}`],['q',`p${i}`,`distance ${d}`],`Class 0 votes: ${j+1-votes} · Class 1 votes: ${votes}`);});result=`Class ${Number(votes>=2)} (${3-votes} votes for 0, ${votes} for 1)`;add('Vote','Read the majority',result,actors,neighbors.map(n=>`p${n.i}`));
    }else if(id==='decision_tree'||id==='random_forest'){
        const data=xs.map((v,i)=>[v,ys[i]]),draws=id==='decision_tree'?[[0,1,2,3,4,5]]:[[0,1,1,2,3,5],[0,0,1,3,4,5],[1,2,2,4,5,5]],votes=[];
        add('Train','Read the labeled examples','The number is the feature and the label is the answer to learn.',samples());
        for(const [i,draw] of draws.entries()){const t=stump(draw.map(j=>data[j])),v=Number(predict(t,x)>=.5);votes.push(v);const a=[token('q',x,-3,0,'query'),token('split',`≤ ${fmt(t.cut)}?`,0,1,'test','station'),token('left',Number(t.left>=.5),-1.5,-1,'yes','station'),token('right',Number(t.right>=.5),2,-1,'no','station')];const leaf=x<=t.cut?'left':'right';
            add('Train',`Fit tree ${i+1}`,`Training values: ${draw.map(j=>xs[j]).join(', ')}. The winning cut is ${fmt(t.cut)}; weighted impurity ${fmt(t.score)}.`,a,['split'],['q','split','compare'],`Training rows: ${draw.map(j=>j+1).join(', ')}`,[edge('split','left'),edge('split','right')]);add('Predict',`${x} takes the ${leaf} branch`,`The leaf predicts class ${v}.`,a,[leaf],['split',leaf,`class ${v}`],`Votes so far: ${votes.join(', ')}`,[edge('split','left'),edge('split','right')]);}result=`Class ${Number(mean(votes)>=.5)} · votes [${votes.join(', ')}]`;
    }else if(id==='logistic_regression'||id==='svm'){
        const logistic=id==='logistic_regression';let w=0,b=0;modelStep('Setup','Start with no preference','Center the training feature at 4. The initial weight and bias are both zero.',`x=${x}`,'w=0','?');
        for(let epoch=1;epoch<=4;epoch++){let dw=logistic?0:.05*w,db=0;xs.forEach((v,i)=>{const z=v-4,s=w*z+b,y=ys[i]*2-1;if(logistic){const error=sigmoid(s)-ys[i];dw+=z*error/6;db+=error/6;}else if(y*s<1){dw-=y*z/6;db-=y/6;}});w-=.35*dw;b-=.35*db;const score=w*(x-4)+b;
            const value=logistic?sigmoid(score):score,marks=logistic?[0,1]:[-3,3],X=n=>logistic?(n-.5)*9:n*1.5;
            const actors=[...samples(),token('lo',marks[0],X(marks[0]),-1.7,logistic?'probability':'score'),token('hi',marks[1],X(marks[1]),-1.7,'scale'),token('reading',fmt(value),X(value),-1.1,`query ${x}`,'station')];
            add('Train',`Update ${epoch}`,logistic?`Average the six prediction gradients. With learning rate 0.35 the weight becomes ${fmt(w)}. Watch the query marker on the probability scale.`:`Points inside the unit margin contribute to the hinge gradient. The query marker moves to score ${fmt(score)} after this update.`,actors,['reading'],null,`w = ${fmt(w)} · bias = ${fmt(b)} · ${logistic?'probability':'score'} = ${fmt(value)}`,[{...edge('lo','hi'),directed:false}]);}
        const score=w*(x-4)+b;result=logistic?`P(class 1) = ${fmt(sigmoid(score))}`:`Decision score ${fmt(score)} · class ${Number(score>=0)}`;
    }else if(id==='multiple_regression'){
        // Three non-collinear receipts fix this noiseless plane.
        const items=(8-6)/(2-1),distance=(9-6)/(2-1),base=6-items-distance;
        modelStep('Observe','Compare receipts','One item over one km costs 6. Two items over one km cost 8. One item over two km costs 9.','3 receipts','fit plane','?');
        modelStep('Fit','Separate the two effects','Keeping distance fixed, one extra item adds 2. Keeping items fixed, one extra km adds 3. The remaining base charge is 1.','receipts','1 + 2n + 3d','coefficients');
        result=`Bill = ${base} + ${items}×${x} + ${distance}×2 = ${base+items*x+2*distance}`;modelStep('Predict','Price a two-km delivery',result,`${x} items`,'2 km',String(base+items*x+2*distance),'model','out','bill');
    }else if(id==='pca'){
        const pts=[[1,1],[2,3],[4,3],[5,x]],cx=mean(pts.map(p=>p[0])),cy=mean(pts.map(p=>p[1])),c=pts.map(([a,b])=>[a-cx,b-cy]);const xx=mean(c.map(p=>p[0]**2)),yy=mean(c.map(p=>p[1]**2)),xy=mean(c.map(p=>p[0]*p[1])),theta=Math.atan2(2*xy,xx-yy)/2,dx=Math.cos(theta),dy=Math.sin(theta);const projected=c.map(([a,b])=>a*dx+b*dy);const dots=p=>p.map(([a,b],i)=>token(`p${i}`,String(i+1),a*1.3,b*.95,'','station'));
        add('Observe','Plot four observations',`The last dot is (5, ${x}). The center of all four is (${fmt(cx)}, ${fmt(cy)}).`,dots(pts));add('Center','Subtract the mean','Move the cloud so its average lies at the origin. Distances between dots stay the same.',dots(c));
        add('Project','Keep one direction',`The leading direction is (${fmt(dx)}, ${fmt(dy)}). Drop each dot onto this line to keep its coordinate along the longest spread.`,dots(projected.map(t=>[t*dx,t*dy])),['p3']);result=`Projected coordinates: ${projected.map(fmt).join(', ')}`;
    }else if(id==='naive_bayes'){
        const f=x>=4,spam=.5*(f?4/5:1/5)*3/5,normal=.5*(f?1/5:4/5)*2/5;
        modelStep('Observe','Read two features',`Feature A is ${f?'present':'absent'} (input ≥ 4). Feature B is present. The two classes have equal priors.`,`A:${+f}, B:1`,'prior ½','?');
        modelStep('Likelihood','Score class 1',`In three class-1 messages, A appears three times and B twice. Add-one smoothing gives score ½ × ${f?4:1}/5 × 3/5 = ${fmt(spam)}.`,'features','class 1',fmt(spam),'model','out','score');
        modelStep('Likelihood','Score class 0',`In three class-0 messages, A never appears and B appears once. Score ½ × ${f?1:4}/5 × 2/5 = ${fmt(normal)}.`,'features','class 0',fmt(normal),'model','out','score');result=`P(class 1 | features) = ${fmt(spam/(spam+normal))}`;
    }else if(id==='dbscan'){
        const data=[1,1.4,1.8,4.7,5,5.4,7],eps=.25+x*.12,near=i=>data.map((v,j)=>Math.abs(v-data[i])<=eps?j:-1).filter(j=>j>=0),labels=data.map(()=>-2);let cluster=0;
        const dots=()=>data.map((v,i)=>token(`p${i}`,v,(v-4)*1.6,(i%2)*.85,'','station')).map((a,i)=>({...a,tag:labels[i]===-2?'unseen':labels[i]===-1?'noise':`group ${labels[i]+1}`,done:labels[i]>=0}));
        for(let i=0;i<data.length;i++){if(labels[i]!==-2)continue;const neighbors=near(i);add('Count',`Inspect ${data[i]}`,`Within ε = ${fmt(eps)} there are ${neighbors.length} points including itself; three are needed for a core.`,dots(),neighbors.map(j=>`p${j}`));
            if(neighbors.length<3)labels[i]=-1;else{const q=[i];labels[i]=cluster;while(q.length){const j=q.shift();if(near(j).length<3)continue;for(const k of near(j))if(labels[k]<0){labels[k]=cluster;q.push(k);}}cluster++;}add('Label','Mark the neighborhood','A core expands through density-connected neighbors. A non-core can still join later as a border point.',dots(),[`p${i}`]);}result=`${cluster} clusters · ${labels.filter(v=>v===-1).length} noise points`;
    }else if(id==='gmm'){
        const data=[1,2,3,5,6,7];let mu=[2,6],variance=[2,2],weight=[.5,.5];const resp=v=>{const g=mu.map((m,i)=>weight[i]/Math.sqrt(variance[i])*Math.exp(-((v-m)**2)/(2*variance[i])));return g.map(n=>n/(g[0]+g[1]));};
        const dots=()=>[...samples(data).map(a=>({...a,tag:'observation'})),...mu.map((n,i)=>token(`c${i}`,fmt(n),(n-4)*1.45,-1.15,`mean ${i+1}`,'station'))];
        for(let i=1;i<=3;i++){const r=data.map(resp);add('Expect',`Assign soft weights · ${i}`,`At query ${x}, the current responsibilities are ${resp(x).map(fmt).join(' and ')}. Each pair sums to one.`,dots(),['c0','c1']);const mass=[0,1].map(j=>r.reduce((s,v)=>s+v[j],0));mu=mass.map((n,j)=>data.reduce((s,v,k)=>s+r[k][j]*v,0)/n);variance=mass.map((n,j)=>Math.max(.01,data.reduce((s,v,k)=>s+r[k][j]*(v-mu[j])**2,0)/n));weight=mass.map(n=>n/data.length);add('Maximize','Move both means','Use fractional memberships as weights. The rings move to the new means; variance and mixing weight are updated too.',dots(),['c0','c1']);}result=`Membership at ${x}: ${resp(x).map(fmt).join(' / ')}`;
    }else if(id==='gradient_boosting'){
        const y=[2,3,4,8,10,11],pred=y.map(()=>mean(y));let q=mean(y);modelStep('Baseline','Start with the average','Each sample initially receives the same prediction.',`x=${x}`,'mean',fmt(q));for(let i=1;i<=3;i++){const residual=y.map((v,k)=>v-pred[k]),tree=stump(xs.map((v,k)=>[v,residual[k]]),arr=>mean(arr.map(n=>(n-mean(arr))**2))),correction=.5*predict(tree,x);q+=correction;pred.forEach((_,k)=>pred[k]+=.5*predict(tree,xs[k]));modelStep('Correct',`Add stump ${i}`,`Fit residuals [${residual.map(fmt).join(', ')}]. Split at ${fmt(tree.cut)}. Half the query leaf mean changes its prediction by ${fmt(correction)}.`,`x=${x}`,`cut ${fmt(tree.cut)}`,fmt(q),'model','out','correction');}result=`Prediction after three corrections: ${fmt(q)}`;
    }else if(id==='neural_network'){
        const h=Math.max(0,.5*x-1),out=sigmoid(1.2*h-.5);modelStep('Input','Send the feature',`This fixed network receives x = ${x}. No training occurs during prediction.`,`${x}`,'hidden unit','?');modelStep('Activate','Apply ReLU',`Hidden preactivation = 0.5 × ${x} − 1. ReLU keeps positive values, giving ${fmt(h)}.`,`${x}`,`h=${fmt(h)}`,'?');modelStep('Predict','Activate the output',`Sigmoid(1.2 × ${fmt(h)} − 0.5) = ${fmt(out)}.`,`${x}`,fmt(h),fmt(out),'model','out','activation');result=`Output activation: ${fmt(out)}`;
    }else if(id==='gradient_descent'){
        let w=x;for(let i=0;i<=4;i++){const loss=(w-3)**2,grad=2*(w-3);add(i?'Update':'Setup',`Position w = ${fmt(w)}`,`Loss = (${fmt(w)} − 3)² = ${fmt(loss)}. Gradient ${fmt(grad)}; subtract one quarter of it for the next move.`,[token('min','3',0,-.8,'minimum','station'),token('w',fmt(w),(w-3)*1.6,.75,'weight','tile')],['w'],null,`Loss: ${fmt(loss)}`);if(i<4)w-=.25*grad;}result=`w = ${fmt(w)} · loss = ${fmt((w-3)**2)}`;
    }else throw Error('Choose a supported experiment.');return {steps,result};
}
