import { API_URL } from './api';

export async function generateVisualization(topic) {
    const response = await fetch(`${API_URL}/concept-guide`, {method:'POST', headers:{'Content-Type':'application/json'},body:JSON.stringify({topic}),signal:AbortSignal.timeout(45000)});
    const guide = await response.json().catch(()=>null);
    if (!response.ok || !Array.isArray(guide?.steps) || !guide.steps.length) throw Error(typeof guide?.detail === 'string' ? guide.detail : 'The AI guide is unavailable. Choose a built-in lesson or try again later.');
    return {id:'ai_'+Date.now(),title:topic,desc:guide.steps[0].explanation,code:guide.code,isAIGenerated:true,
        frames:guide.steps.map((s,i)=>({title:s.title,explanation:s.explanation,calls:[['reset'],['createArrayAPI',`stage${i}`,s.items],['arrayHighlight',`stage${i}`,s.focus,0x10b981]]}))};
}
