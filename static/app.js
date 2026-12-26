const messages = document.querySelector('#messages');
const chatForm = document.querySelector('#chat');
const input = document.querySelector('#message');
const quoteForm = document.querySelector('#quote');
const money = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD', maximumFractionDigits:0});
let pending = false;
function bubble(text, role='agent', meta={}) {
  const node = document.createElement('div');
  node.className = 'bubble ' + role;
  const label = document.createElement('small');
  label.textContent = role==='user' ? 'You' : (meta.mode==='model'?'Model · retrieved context':'Juniper · FAQ assistant');
  node.append(label, document.createTextNode(text));
  if(meta.sources?.length) {
    const citations = document.createElement('div');
    citations.className='cites';
    meta.sources.forEach(source=>{const tag=document.createElement('span'); tag.textContent=source.id+' · '+source.title; citations.append(tag);});
    node.append(citations);
  }
  if(meta.escalated) {
    const note=document.createElement('div');note.className='escalated';note.textContent='Human review suggested · no request sent';node.append(note);
  }
  messages.append(node);messages.scrollTop=messages.scrollHeight;
  return node;
}
function reset() {
  if(pending)return;
  messages.replaceChildren();
  bubble('Hi! I’m Juniper’s demo support assistant. I can answer questions using our fictional FAQ and explain our services. What can I help with?');
}
reset();
async function request(url, payload) {
  const response=await fetch(url,payload?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}:{});
  if(!response.ok)throw new Error('Request failed');
  return response.json();
}
async function sendQuestion(value) {
  if(pending||!value.trim())return;
  pending=true; input.value='';input.disabled=true;
  bubble(value,'user'); const loading=bubble('Checking the FAQ…');
  try {
    const result=await request('/api/chat',{message:value});
    loading.remove();bubble(result.text,'agent',result);
  } catch {loading.remove();bubble('The demo server could not answer. Please retry.');}
  finally {pending=false;input.disabled=false;input.focus();}
}
chatForm.addEventListener('submit',e=>{e.preventDefault();sendQuestion(input.value);});
document.querySelectorAll('.prompts button').forEach(btn=>btn.onclick=()=>sendQuestion(btn.textContent));
document.querySelector('#clear').onclick=reset;
function populate(id,values) {
  const node=document.querySelector('#'+id);
  Object.entries(values).forEach(([key,price])=>{const option=document.createElement('option');option.value=key;option.textContent=(key==='suv'?'SUV':key[0].toUpperCase()+key.slice(1))+(price?' · '+money.format(price):'');node.append(option);});
}
async function updateQuote() {
  try {
    const result=await request('/api/quote',{package:document.querySelector('#package').value, vehicle:document.querySelector('#vehicle').value,addons:document.querySelector('#pet').checked?['pet hair']:[]});
    document.querySelector('#total').textContent=money.format(result.estimate);
    document.querySelector('#quote-note').textContent=result.note;
  } catch {document.querySelector('#quote-note').textContent='Unable to calculate. Try again.';}
}
quoteForm.addEventListener('submit',e=>{e.preventDefault();updateQuote();});
quoteForm.addEventListener('change',updateQuote);
(async()=>{
  try {
    const [data,health]=await Promise.all([request('/api/knowledge'),request('/api/health')]);
    populate('package',data.quote.packages);populate('vehicle',data.quote.vehicles);
    data.articles.forEach(article=>{
      const details=document.createElement('details'), summary=document.createElement('summary'), body=document.createElement('p');
      summary.textContent=article.id+' · '+article.title;body.textContent=article.text;details.append(summary,body);document.querySelector('#library').append(details);
    });
    if(health.mode==='model-enabled')document.querySelector('#system-status').lastChild.textContent=' Optional model enabled';
    updateQuote();
  } catch {document.querySelector('#system-status').textContent='Server unavailable';}
})();
