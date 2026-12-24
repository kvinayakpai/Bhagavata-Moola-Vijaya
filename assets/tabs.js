// Browse, Focus, Map, Chat and Bridge tabs. Chapters is the reading view in index.html.
(function(){
const B=window.BMV, G=window.GITA, {M,tree,sks,$,esc,secName,sl,chName,toKn,toIast}=B;
const TABS=['browse','focus','chapters','map','chat','bridge'];
const order=[];sks.forEach(s=>Object.keys(tree[s]).map(Number).sort((a,b)=>a-b).forEach(a=>tree[s][a].forEach(i=>order.push(i))));
const byKey={};M.forEach((r,i)=>byKey[r.k]=i);
const sx=k=>{const p=k.split('.')[0];return p==='P'?13:p==='M'?14:Number(p);};
const sc=t=>B.script()==='kn'?toKn(t):B.script()==='iast'?toIast(t):t;
const skName=s=>sc(secName(s));
const link=k=>`<a class="ref" href="#focus/${k}">${k}</a>`;
let tab='browse', focusKey=M[order[0]].k;

// ---------- Browse ----------
function browse(){
  $('view-browse').innerHTML=sks.map(s=>{const ads=Object.keys(tree[s]).map(Number).sort((a,b)=>a-b);
    return `<details class="tier"${s==sks[0]?' open':''}><summary><span class="tname">${esc(skName(s))}</span><span class="tcount">${ads.length} अध्याय · ${ads.reduce((n,a)=>n+tree[s][a].length,0)}</span></summary><ul class="entries">${
    ads.map(a=>`<li><a href="#${sl(s)}.${a}"><span>${a}. ${esc(sc(chName(s,a).dev))}</span><span class="ref">${tree[s][a].length} ślokas</span></a></li>`).join('')}</ul></details>`;}).join('');
}
// ---------- Focus ----------
function focus(){
  const i=byKey[focusKey], n=order.indexOf(i), r=M[i], s=sx(r.k), a=Number(r.k.split('.')[1]);
  $('view-focus').innerHTML=`<div class="chhead"><form id="go"><input id="gok" value="${r.k}" aria-label="Verse number" size="9"> <button class="pill">Go</button></form>
    <div class="nav"><button id="fp" ${n<=0?'disabled':''}>‹ Previous</button> <button id="fn" ${n>=order.length-1?'disabled':''}>Next ›</button></div></div>
    <div class="crumbs"><a href="#${sl(s)}.${a}">${esc(skName(s))} · ${esc(sc(chName(s,a).dev))}</a></div>${B.verse(i)}`;
  $('fp').onclick=()=>location.hash='focus/'+M[order[n-1]].k;
  $('fn').onclick=()=>location.hash='focus/'+M[order[n+1]].k;
  $('go').onsubmit=e=>{e.preventDefault();const k=$('gok').value.trim();if(byKey[k]!==undefined)location.hash='focus/'+k;else $('gok').classList.add('bad');};
}
// ---------- concept occurrences (letters only) ----------
let occ;
function concepts(){
  if(occ)return occ;
  const res=G.concepts.map(c=>({c,re:new RegExp('^(?:'+c.forms+')'),keys:[]}));
  order.forEach(i=>{const w=M[i].t.split(/\s+/).map(x=>x.replace(/^[ऽ'"(]+/,''));
    res.forEach(o=>{if(w.some(x=>o.re.test(x)))o.keys.push(M[i].k);});});
  return occ=res.filter(o=>o.keys.length).sort((x,y)=>y.keys.length-x.keys.length);
}
// ---------- Map ----------
let mapKind='speakers', mapSk=0, picked=null;
const speaker=x=>x.replace(/[¹²³⁴⁵⁶⁷⁸⁹⁰\-]/g,'').trim().replace(/^श्री\s*/,'श्री').replace(/श्रीशुकउवाच/,'श्रीशुक उवाच');
function speakers(){
  const by={};let cur=null;
  order.forEach(i=>{const r=M[i];if(mapSk&&sx(r.k)!==mapSk)return;
    if(r.sp){cur=speaker(r.sp);const o=by[cur]=by[cur]||{n:0,at:[]};o.n++;o.at.push(r.k);}});
  const list=Object.entries(by).sort((a,b)=>b[1].n-a[1].n), max=list.length?list[0][1].n:1;
  return `<p class="hint">Each printed “उवाच / ऊचुः” line, counted. Names are kept as printed; two names for one person stay separate.</p>`+
   list.map(([name,o])=>`<details class="spk"><summary><span>${esc(sc(name))}</span><b>${o.n}</b><i style="width:${Math.max(2,100*o.n/max)}%"></i></summary><div class="refs">${o.at.map(link).join(' ')}</div></details>`).join('');
}
function treeMap(){
  const list=mapSk?[mapSk]:sks, rows=[];let y=20;const H=26;let svg='';
  list.forEach(s=>{const ads=Object.keys(tree[s]).map(Number).sort((a,b)=>a-b), cols=8, h=Math.ceil(ads.length/cols)*H, mid=y+h/2-H/2;
    svg+=`<path d="M22 ${y}H30" class="edge"/><text x="34" y="${mid+4}" class="lbl">${s>12?(s==13?'P':'M'):s}</text><path d="M54 ${mid}H66" class="edge"/>`;
    ads.forEach((a,j)=>{const x=80+(j%cols)*34, yy=y+Math.floor(j/cols)*H;
      svg+=`<a href="#${sl(s)}.${a}"><circle cx="${x}" cy="${yy}" r="12" class="node"/><text x="${x}" y="${yy+4}" text-anchor="middle">${a}</text><title>${esc(skName(s))} ${a}</title></a>`;});
    y+=h+14;});
  return `<p class="hint">Skandha, then its Adhyayas. P is the appendix, M the Māhātmya. Tap an Adhyaya to read it.</p><svg class="map" viewBox="0 0 360 ${y}"><path d="M22 20V${y-30}" class="edge"/>${svg}</svg>`;
}
function graph(){
  const list=concepts().map(o=>({c:o.c,keys:mapSk?o.keys.filter(k=>sx(k)===mapSk):o.keys})).filter(o=>o.keys.length);
  const sets=list.map(o=>new Set(o.keys)), R=140, pos=list.map((o,i)=>{const t=2*Math.PI*i/list.length-Math.PI/2;return [200+R*Math.cos(t),200+R*Math.sin(t),t];});
  const edges=[];for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const k=list[i].keys.filter(x=>sets[j].has(x));if(k.length)edges.push({i,j,k});}
  const sel=list.findIndex(o=>o.c.id===picked), max=Math.max(1,...edges.map(e=>e.k.length));
  const shown=sel<0?edges.slice().sort((a,b)=>b.k.length-a.k.length).slice(0,60):edges.filter(e=>e.i===sel||e.j===sel).sort((a,b)=>b.k.length-a.k.length);
  let svg=shown.map(e=>`<path class="edge" style="stroke-width:${(0.5+4*e.k.length/max).toFixed(1)}" d="M${pos[e.i][0]} ${pos[e.i][1]}Q200 200 ${pos[e.j][0]} ${pos[e.j][1]}"/>`).join('');
  svg+=list.map((o,i)=>{const [x,y,t]=pos[i], left=Math.cos(t)<0, deg=t*180/Math.PI+(left?180:0);
    return `<g data-c="${o.c.id}" class="cn${i===sel?' on':''}"><circle cx="${x}" cy="${y}" r="6"/><text transform="translate(${200+(R+11)*Math.cos(t)} ${200+(R+11)*Math.sin(t)}) rotate(${deg})" text-anchor="${left?'end':'start'}" y="3">${esc(sc(o.c.dev))}</text></g>`;}).join('');
  let d='';
  if(sel>=0){const o=list[sel];d=`<div class="v"><div class="meta"><span class="key">${esc(sc(o.c.dev))} · ${esc(o.c.en)}</span><span>${o.keys.length} ślokas</span></div>
    ${shown.map(e=>{const x=list[e.i===sel?e.j:e.i];return `<details class="spk"><summary><span>with ${esc(sc(x.c.dev))}</span><b>${e.k.length}</b></summary><div class="refs">${e.k.map(link).join(' ')}</div></details>`;}).join('')}
    <details class="spk"><summary><span>All ślokas with this word</span></summary><div class="refs">${o.keys.map(link).join(' ')}</div></details></div>`;}
  return `<p class="hint">The concept names are those of the Gītā map. A line means both words occur in the same śloka here. This is a match of letters, not of meaning, so words joined by sandhi or inside a compound can be missed. Tap a concept.</p><svg class="map" viewBox="-20 -20 440 440">${svg}</svg>${d}`;
}
function map(){
  const el=$('view-map');
  el.innerHTML=`<div class="bar2"><div class="seg">${[['speakers','Speakers'],['tree','Tree'],['graph','Concepts']].map(([k,n])=>`<button data-m="${k}" class="${k===mapKind?'on':''}">${n}</button>`).join('')}</div>
   <select id="msk"><option value="0">All Skandhas</option>${sks.map(s=>`<option value="${s}" ${s===mapSk?'selected':''}>${s>12?esc(skName(s)):s}</option>`).join('')}</select></div>
   ${mapKind==='speakers'?speakers():mapKind==='tree'?treeMap():graph()}`;
  el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{mapKind=b.dataset.m;map();});
  el.querySelectorAll('[data-c]').forEach(g=>g.onclick=()=>{picked=picked===g.dataset.c?null:g.dataset.c;map();});
  $('msk').onchange=e=>{mapSk=Number(e.target.value);map();};
}
// ---------- Bridge ----------
let brid='';
function bridge(){
  const list=concepts(), o=list.find(x=>x.c.id===brid), GURL='https://kvinayakpai.github.io/Bhagavadgita/viewer.html';
  const gv=c=>c.bg?`<div class="v"><div class="meta"><span class="key">${c.bg.ref}</span><span>Gītā anchor verse</span></div><div class="txt${B.script()==='kn'?' kn':B.script()==='iast'?' ia':''}">${esc(B.script()==='kn'?c.bg.kn:B.script()==='iast'?c.bg.iast:c.bg.dev).replace(/\n/g,'<br>')}</div></div>`:'';
  let h=`<p class="hint">Links are made by matching letters only; no commentary draws them. <a href="${GURL}" target="_blank" rel="noopener">Open the Gītā site ›</a></p>
   <div class="bar2"><select id="bsel"><option value="">Same half-verse in both (${G.shared.length})</option>${list.map(x=>`<option value="${x.c.id}" ${x.c.id===brid?'selected':''}>${esc(sc(x.c.dev))} · ${esc(x.c.en)} (${x.keys.length})</option>`).join('')}</select></div>`;
  if(o) h+=gv(o.c)+`<div class="sec">Bhāgavatam ślokas with this word (${o.keys.length})</div><div id="bres"></div><button class="pill" id="more">Show more</button>`;
  else h+=G.shared.map(x=>`<div class="v"><div class="meta">${link(x.k)}<span class="pg2">${x.bg}</span></div><div class="txt">${esc(sc(x.line))}</div></div>`).join('')||'<div class="empty">No shared half-verse found.</div>';
  $('view-bridge').innerHTML=h;
  $('bsel').onchange=e=>{brid=e.target.value;bridge();};
  if(o){let n=0;const add=()=>{o.keys.slice(n,n+20).forEach(k=>$('bres').insertAdjacentHTML('beforeend',`<div class="v"><div class="meta">${link(k)}</div><div class="txt">${esc(sc(M[byKey[k]].t))}</div></div>`));n+=20;$('more').hidden=n>=o.keys.length;};$('more').onclick=add;add();}
}
// ---------- Chat ----------
const msgs=[];let busy=false, chatLang='English';
const key=()=>(localStorage.getItem('bmv_api_key')||'').replace(/\s+/g,'');
async function claude(system,messages){
  const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key(),'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
    body:JSON.stringify({model:'claude-sonnet-4-6',max_tokens:4096,system,messages})});
  if(res.status===401)throw new Error('Invalid API key. Tap “API key” to enter it again.');
  if(!res.ok)throw new Error('API error '+res.status);
  return ((await res.json()).content||[]).filter(b=>b.type==='text').map(b=>b.text).join('');
}
async function find(q){
  const out=await claude('You turn a question about the Śrīmad Bhāgavatam into search strings. The corpus is Sanskrit verses in Devanagari, each with a Kannada meaning. Reply with JSON only: {"terms":[up to 15 short word stems, in Devanagari and Kannada script],"refs":[verse numbers like "10.3.1" or chapters like "10.3" that the user typed]}. Never add refs the user did not type.',
    [{role:'user',content:msgs.filter(m=>m.role==='user').slice(-3).map(m=>m.content).join('\n')+'\n\nLatest question: '+q}]);
  const j=JSON.parse(out.slice(out.indexOf('{'),out.lastIndexOf('}')+1));
  const score=new Map();
  (j.refs||[]).forEach(ref=>order.forEach(i=>{const k=M[i].k;if(k===ref||k.startsWith(ref+'.'))score.set(i,1000);}));
  (j.terms||[]).filter(t=>typeof t==='string'&&t.length>1).forEach(t=>{const hit=order.filter(i=>(M[i].t+' '+(M[i].mkn||'')+' '+(M[i].sp||'')).includes(t));
    const w=Math.log(order.length/(hit.length+1));hit.forEach(i=>score.set(i,(score.get(i)||0)+w));});
  return [...score].sort((a,b)=>b[1]-a[1]).slice(0,40).map(x=>x[0]);
}
async function send(q,spoken){
  q=q.trim();if(!q||busy)return;
  if(!key()){chat();return;}
  busy=true;msgs.push({role:'user',content:q});chat();
  try{
    const found=await find(q);
    let a;
    if(!found.length)a='No śloka matching this question was found in the book’s text.';
    else{
      const src=found.map(i=>`[${M[i].k}] ${M[i].sp||''} ${M[i].t}\nKannada meaning (machine-made): ${M[i].mkn||''}`).join('\n\n');
      a=await claude(`Answer ONLY from the verses given below, taken from one printed edition of the Śrīmad Bhāgavatam. Use no other knowledge, edition, commentary or tradition. Cite the verse number in square brackets for every statement. If the verses do not answer the question, say so. Answer in ${chatLang}.\n\nVERSES:\n${src}`,
        msgs.filter(m=>!m.err).map(m=>({role:m.role,content:m.content})));
    }
    msgs.push({role:'assistant',content:a});
    if(spoken&&window.speechSynthesis){const u=new SpeechSynthesisUtterance(a.replace(/[*#\[\]]/g,''));u.lang=LANGS[chatLang];speechSynthesis.speak(u);}
  }catch(e){msgs.push({role:'assistant',content:'⚠️ '+e.message,err:true});msgs[msgs.length-2].err=true;}
  busy=false;if(tab==='chat')chat();
}
const LANGS={English:'en-IN',Kannada:'kn-IN',Hindi:'hi-IN',Sanskrit:'hi-IN'};
function chat(){
  const Rec=window.SpeechRecognition||window.webkitSpeechRecognition;
  $('view-chat').innerHTML=`<div class="bar2"><select id="clang">${Object.keys(LANGS).map(l=>`<option ${l===chatLang?'selected':''}>${l}</option>`).join('')}</select>
    <button class="pill" id="ckey">API key</button><button class="pill" id="cnew">↺ New conversation</button></div>
    <p class="hint">Answers are written by AI (Claude) from ślokas it finds in this book. They can be wrong or miss ślokas; check the cited verses. Your key is kept in this browser and sent only to api.anthropic.com.</p>
    ${key()?'':'<div class="empty">Chat needs your Anthropic API key. Tap “API key”.</div>'}
    <div class="msgs">${msgs.map(m=>`<div class="bubble ${m.role}">${esc(m.content).replace(/\[((?:\d+|P|M)\.\d+\.[\d-]+)\]/g,(x,k)=>byKey[k]!==undefined?'['+link(k)+']':x)}</div>`).join('')}${busy?'<div class="bubble assistant">…</div>':''}</div>
    <form class="ask" id="ask"><textarea id="cin" rows="1" placeholder="Ask about the Bhāgavatam…"></textarea>${Rec?'<button type="button" id="mic" aria-label="Speak">🎤</button>':''}<button aria-label="Send" ${busy?'disabled':''}>➤</button></form>`;
  $('clang').onchange=e=>chatLang=e.target.value;
  $('ckey').onclick=()=>{const v=prompt('Anthropic API key (leave blank to remove):',key());if(v===null)return;v.trim()?localStorage.setItem('bmv_api_key',v.trim()):localStorage.removeItem('bmv_api_key');chat();};
  $('cnew').onclick=()=>{if(busy)return;msgs.length=0;window.speechSynthesis&&speechSynthesis.cancel();chat();};
  $('ask').onsubmit=e=>{e.preventDefault();send($('cin').value);};
  if(Rec)$('mic').onclick=()=>{const r=new Rec();r.lang=LANGS[chatLang];r.onresult=e=>send(e.results[0][0].transcript,true);r.start();$('mic').classList.add('on');r.onend=()=>$('mic')&&$('mic').classList.remove('on');};
}
// ---------- routing ----------
function setTab(t){
  tab=t;
  TABS.forEach(x=>$('view-'+x).hidden=x!==t);
  document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.view===t));
  $('searchbar').hidden=t==='chat';
}
function route(){
  const h=decodeURIComponent(location.hash.slice(1)), [name,arg]=h.split('/');
  if(!h||TABS.includes(name)){
    const t=name||'browse';
    if(byKey[arg]!==undefined)focusKey=arg;
    setTab(t);
    ({browse,focus,map,bridge,chat,chapters:()=>B.route()})[t]();
    window.scrollTo(0,0);
  }else{setTab('chapters');B.route();}
}
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>{$('q').value='';const h=b.dataset.view==='focus'?'focus/'+focusKey:b.dataset.view;if(location.hash.slice(1)===h)route();else location.hash=h;});
B.setTab=setTab;B.refresh=route;
addEventListener('hashchange',route);
route();
})();
