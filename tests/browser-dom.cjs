/* Run uvicorn app:app first. Tests real local HTTP and DOM behavior, not pixel layout. */
const {JSDOM}=require('jsdom');
const assert=require('node:assert/strict');
(async()=>{
 const origin=process.env.DEMO_URL || 'http://127.0.0.1:8000';
 const html=await (await fetch(origin)).text();
 const dom=new JSDOM(html,{url:origin,runScripts:'outside-only'});
 const w=dom.window;
 w.fetch=(path,opts)=>fetch(new URL(path,origin),opts);
 w.eval(await (await fetch(origin+'/app.js')).text());
 const wait=async(fn)=>{for(let i=0;i<80;i++){if(fn())return;await new Promise(r=>setTimeout(r,25));}throw Error('Timed out');};
 await wait(()=>w.document.querySelector('#package').options.length===3);
 w.document.querySelector('.prompts button').click();
 await wait(()=>w.document.querySelector('.cites'));
 assert.match(w.document.querySelector('#messages').textContent,/Refresh includes/);
 w.document.querySelector('#package').value='restore';w.document.querySelector('#vehicle').value='suv'; w.document.querySelector('#pet').checked=true;
 w.document.querySelector('#quote').dispatchEvent(new w.Event('submit',{cancelable:true}));
 await wait(()=>w.document.querySelector('#total').textContent==='$215');
 w.document.querySelector('#message').value='I need a refund';
 w.document.querySelector('#chat').dispatchEvent(new w.Event('submit',{cancelable:true}));
 await wait(()=>w.document.querySelector('.escalated'));
 w.document.querySelector('#clear').click();
 assert.equal(w.document.querySelectorAll('.bubble').length,1);
 console.log('Live HTTP + DOM passed: quote, citations, escalation, reset');
 w.close();
})().catch(e=>{console.error(e);process.exitCode=1});
