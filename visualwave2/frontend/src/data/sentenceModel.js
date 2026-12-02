export const languages={en:'English',es:'Spanish',fr:'French',de:'German',it:'Italian',pt:'Portuguese',zh:'Chinese',ja:'Japanese',ko:'Korean',ar:'Arabic',ru:'Russian',hi:'Hindi',ta:'Tamil',te:'Telugu',bn:'Bengali',mr:'Marathi',kn:'Kannada',ml:'Malayalam',gu:'Gujarati',pa:'Punjabi',or:'Odia'};
export const examples=[
    {name:'Moving cats',text:'The cats are running quickly.',translation:'Los gatos corren rápidamente.',words:{the:'el / la',cats:'gatos',are:'son / están',running:'corriendo',quickly:'rápidamente'},why:'In this Spanish translation, corren already expresses who is running. There is no separate word for are.'},
    {name:'An idiom',text:'It is raining cats and dogs.',translation:'Llueve a cántaros.',words:{it:'ello',is:'es / está',raining:'lloviendo',cats:'gatos',and:'y',dogs:'perros'},why:'The English phrase means heavy rain. The Spanish phrase conveys that meaning without mentioning cats or dogs.'},
    {name:'A question',text:'Where are you going today?',translation:'¿Adónde vas hoy?',words:{where:'dónde',are:'son / están',you:'tú',going:'yendo',today:'hoy'},why:'Spanish uses opening and closing question marks. The form vas carries the idea of you going.'},
    {name:'A technical phrase',text:'Machine learning algorithms process data efficiently.',translation:'Los algoritmos de aprendizaje automático procesan los datos de forma eficiente.',words:{algorithms:'algoritmos',data:'datos'},why:'Machine learning names one field. The translation treats those words together as aprendizaje automático rather than translating machine in isolation.'},
    {name:'A longer sentence',text:'The quick brown fox jumps over the lazy dog near the river.',translation:'El veloz zorro marrón salta por encima del perro perezoso cerca del río.',words:{fox:'zorro',dog:'perro',river:'río'},why:'Notice the color: brown appears before fox in English, while marrón follows zorro in this translation. The word order can change while the animal stays the same.'},
];
const common=new Set('a an the is are was were and or to of in on it you'.split(' '));
const clean=s=>s.normalize('NFKC').trim().replace(/\s+/gu,' ');
function segment(s,locale){
    if(typeof Intl.Segmenter==='function')return [...new Intl.Segmenter(locale,{granularity:'word'}).segment(s)].filter(p=>p.segment.trim()).map(p=>[p.segment,p.isWordLike]);
    return Array.from(s.matchAll(/[\p{L}\p{N}\p{M}]+|[^\s]/gu),m=>[m[0],/[\p{L}\p{N}]/u.test(m[0])]);
}
function englishStem(w){
    // ponytail: a visible suffix rule, not a dictionary lemmatizer. Keep other languages unchanged.
    if(w.length>5 && w.endsWith('ing'))return w.slice(0,-3).replace(/([bdgmnprt])\1$/,'$1');
    if(w.length>4 && w.endsWith('ly'))return w.slice(0,-2);
    if(w.length>3 && w.endsWith('s') && !w.endsWith('ss'))return w.slice(0,-1);
    return w;
}
export function analyzeSentence(text,source,target){
    if(!Object.hasOwn(languages,source)||!Object.hasOwn(languages,target)||source===target)throw Error('Choose two different languages.');
    if(typeof text!=='string'||!text.trim()||text.length>500)throw Error('Enter a sentence between 1 and 500 characters.');
    const normalized=clean(text).toLocaleLowerCase(source), tokens=segment(clean(text),source).map(([raw,isWord],i)=>{
        const word=raw.toLocaleLowerCase(source);return {id:`w${i}`,raw,word,isWord,common:source==='en'&&common.has(word),root:source==='en'&&isWord?englishStem(word):word};
    });
    const example=source==='en'&&target==='es'?examples.find(e=>e.text===text.trim()):null;
    return {text,source,target,normalized,tokens,translation:example?.translation||'',origin:example?'Worked example':'',words:example?.words||{},why:example?.why||'Read the two whole sentences. Translation can change word order and use one word for several; a token is not a guaranteed one-to-one match.'};
}
const lane=(label,items)=>({label,items});
export function sentenceSteps(run){
    const {text,source,target,normalized,tokens,translation}=run;
    const words=tokens.filter(t=>t.isWord), tiles=(list,stage)=>list.map(t=>({id:t.id,kind:'word',label:stage==='stem'?t.root:t.word,note:stage==='stem'?`${t.raw} → ${t.root}. ${t.root!==t.word?'A suffix was removed for comparison.':'No suffix was removed.'}`:`Piece ${tokens.indexOf(t)+1}: ${t.isWord?'word or number':'punctuation or symbol'} “${t.raw}”.`}));
    const sheet=(id,role,content)=>({id,kind:'message',label:content,note:`${role}: ${content}`});
    return [
        {title:'Read the original',explanation:'The input is one piece of text. Keep it intact: this is what gets translated, including punctuation.',before:'Original text',after:'Saved sentence',left:text,right:text,lanes:[lane('Message',[sheet('msg','Original sentence',text)])]},
        {title:'Normalize a working copy',explanation:'Standardize Unicode forms, remove extra spaces and use lowercase for comparison. The saved original stays unchanged.',before:'Original',after:'Working copy',left:text,right:normalized,lanes:[lane('Original',[sheet('msg','Original sentence',text)]),lane('Working copy',[sheet('clean','Normalized text',normalized)])]},
        {title:'Split into tokens',explanation:`The working copy has ${tokens.length} pieces: ${words.length} word or number tokens and ${tokens.length-words.length} punctuation or symbol tokens. Spaces mark boundaries here; they are not tiles.`,before:'One working copy',after:'Token boundaries',left:normalized,right:tokens.map(t=>t.word).join(' | '),lanes:[lane('Tokens in reading order',tiles(tokens))]},
        {title:'Inspect word roles',explanation:source==='en'?'Watch the common words move to their own tray. This small teaching list marks them for analysis; none are deleted from the sentence sent for translation.':'Separate words from punctuation. English stop-word rules are not applied to this language.',before:'Words',after:source==='en'?'Common words marked':'Punctuation kept separately',left:words.map(t=>t.word).join(' · ')||'No word tokens',right:source==='en'?words.filter(t=>t.common).map(t=>t.word).join(' · ')||'No matches':tokens.filter(t=>!t.isWord).map(t=>t.word).join(' ')||'No punctuation',lanes:[lane('Words',tiles(words.filter(t=>!t.common))),...(source==='en'?[lane('Common words',tiles(words.filter(t=>t.common)))]:[]),lane('Punctuation',tiles(tokens.filter(t=>!t.isWord)))]},
        {title:'Compare word forms',explanation:source==='en'?'For search, a simple suffix rule can group related spellings. Select a tile to compare its original form and stem. This is an illustration, not a translator’s internal algorithm.':'There is no stemming rule for this language in this model. Keep each word intact rather than applying an English rule.',before:'Original word forms',after:'Comparison forms',left:words.map(t=>t.word).join(' · ')||'—',right:words.map(t=>t.root).join(' · ')||'—',lanes:[lane('Comparison forms',tiles(words,'stem'))]},
        {title:'Translate in context',explanation:translation?`Compare the whole ${languages[source]} sentence with the ${languages[target]} ${run.origin==='Learner-provided'?'wording you supplied':'result'}. The stems are for comparison, not word-by-word instructions.`:'The word analysis is ready. Use a provider translation or enter your own wording for comparison.',before:languages[source],after:languages[target],left:text,right:translation||'No translation yet',lanes:[lane('Original',[sheet('msg','Source sentence',text)]),lane('Translation',translation?segment(translation,target).map(([label],i)=>({id:`out${i}`,kind:'word',label,note:`Target piece ${i+1}. Its position does not identify a matching source word.`})):[])]},
    ].map((s,i)=>({...s,glyph:['read','clean','split','inspect','stem','translate'][i],short:['Read','Normalize','Split','Group','Stems','Translate'][i]}));
}
