const examples=[
  ['The ceremony invitation','Every finalist is invited to attend the award ceremony.\nThe winner receives a cash prize.\nThe organizer may publish selected works in its catalogue.\nWinning artists must create three new illustrations.'],
  ['The free-entry exception','There is no entry fee.\nTravel to the venue is not required.\nGenerative AI may be used with disclosure.\nNo fee is due unless a second project is entered.'],
  ['An incomplete notice','The festival takes place in June.\nFinalists must appear in person at the ceremony.\nThe only prize is a voucher.\nApply by the date specified in the attachment.']
];
const state={index:0,rows:[],filter:'all'};
const el=id=>document.getElementById(id);
const names={compatible:'Compatible',conflict:'Possible conflict',review:'Check wording'};
function render(){
  const counts=Object.fromEntries(Object.keys(names).map(k=>[k,state.rows.filter(r=>r.kind===k).length]));
  el('summary').textContent=state.rows.length?`${state.rows.length} clauses · ${counts.conflict} possible conflicts · ${counts.review} to check`:'Paste rules above to begin.';
  const visible=state.rows.filter(r=>state.filter==='all'||state.filter===r.kind);
  el('notes').replaceChildren();
  for(const r of visible){
    const article=document.createElement('article'),head=document.createElement('div'),tag=document.createElement('span'),topic=document.createElement('b'),quote=document.createElement('blockquote'),note=document.createElement('p');
    article.className='note';tag.className='tag '+r.kind;tag.textContent=names[r.kind];topic.textContent=Clauseglass.labels[r.topic]||'Unclassified';
    quote.textContent=r.text;note.textContent=r.note;head.append(tag,topic);article.append(head,quote,note);el('notes').append(article);
  }
  if(!visible.length&&state.rows.length){const msg=document.createElement('p');msg.className='empty';msg.textContent='No clauses match this filter.';el('notes').append(msg)}
}
function count(){el('wordcount').textContent=el('rules').value.trim().split(/\s+/).filter(Boolean).length+' words'}
function run(){count();state.rows=Clauseglass.review(el('rules').value);render()}
function setExample(){el('rules').value=examples[state.index][1];el('exampleinfo').textContent='Synthetic example · '+examples[state.index][0];run()}
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{state.filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render()}));
el('rules').addEventListener('input',()=>{count();state.rows=[];el('summary').textContent='Text changed. Review the excerpt again.';el('notes').replaceChildren();el('exampleinfo').textContent='Your excerpt · processed on this device'});
el('run').addEventListener('click',run);
el('example').addEventListener('click',()=>{state.index=(state.index+1)%examples.length;setExample()});
el('copy').addEventListener('click',async()=>{if(!state.rows.length)return;const s=state.rows.map(r=>`${names[r.kind]} — ${Clauseglass.labels[r.topic]||'Unclassified'}\n${r.text}\n${r.note}`).join('\n\n');try{await navigator.clipboard.writeText(s);el('copy').textContent='Copied';setTimeout(()=>el('copy').textContent='Copy notes',1200)}catch{el('copy').textContent='Select notes to copy'}});
const sample = new URLSearchParams(window.location.search).get('sample');
if(['1','2','3'].includes(sample))state.index=Number(sample)-1;
setExample();
