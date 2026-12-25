// Browse, Focus, Map, Chat and Bridge tabs. Chapters is the reading view in index.html.
(function(){
const B=window.BMV, G=window.GITA, {M,tree,sks,$,esc,secName,sl,chName,toKn,toIast,vishaya,VIS,vsrc,visCls,L}=B;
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
    return `<details class="tier"${s==sks[0]?' open':''}><summary><span class="tname">${esc(skName(s))}</span><span class="tcount">${ads.length} ${sc('अध्याय')} · ${ads.reduce((n,a)=>n+tree[s][a].length,0)}</span></summary><ul class="entries">${
    ads.map(a=>`<li><a href="#${sl(s)}.${a}"><span>${a}. ${esc(sc(chName(s,a).dev))}</span><span class="ref">${tree[s][a].length} ${L('ślokas','ಶ್ಲೋಕ')}</span>${VIS[s+'.'+a]?`<span class="${visCls()}">${esc(sc(VIS[s+'.'+a]))}</span>`:''}</a></li>`).join('')}</ul></details>`;}).join('')+`<p class="hint">${vsrc()}</p>`;
}
// ---------- Focus ----------
function focus(){
  const i=byKey[focusKey], n=order.indexOf(i), r=M[i], s=sx(r.k), a=Number(r.k.split('.')[1]);
  $('view-focus').innerHTML=`<div class="chhead"><form id="go"><input id="gok" value="${r.k}" aria-label="${L('Verse number','ಶ್ಲೋಕ ಸಂಖ್ಯೆ')}" size="9"> <button class="pill">${L('Go','ತೆರೆ')}</button></form>
    <div class="nav"><button id="fp" ${n<=0?'disabled':''}>‹ ${L('Previous','ಹಿಂದೆ')}</button> <button id="fn" ${n>=order.length-1?'disabled':''}>${L('Next','ಮುಂದೆ')} ›</button></div></div>
    <div class="crumbs"><a href="#${sl(s)}.${a}">${esc(skName(s))} · ${esc(sc(chName(s,a).dev))}</a></div>${vishaya(s,a,false)}${B.verse(i)}`;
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
  res.forEach(o=>{const c=window.CONCEPTS.concepts.find(x=>x.id===o.c.id);if(c)o.keys=c.keys;});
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
  return `<p class="hint">${L('Each printed “उवाच / ऊचुः” line, counted. Names are kept as printed; two names for one person stay separate.','ಮುದ್ರಿತ “ಉವಾಚ / ಊಚುಃ” ಸಾಲುಗಳ ಎಣಿಕೆ. ಹೆಸರುಗಳು ಮುದ್ರಿಸಿದಂತೆಯೇ ಇವೆ; ಒಬ್ಬರ ಎರಡು ಹೆಸರುಗಳು ಬೇರೆಬೇರೆಯಾಗಿ ಉಳಿದಿವೆ.')}</p>`+
   list.map(([name,o])=>`<details class="spk"><summary><span>${esc(sc(name))}</span><b>${o.n}</b><i style="width:${Math.max(2,100*o.n/max)}%"></i></summary><div class="refs">${o.at.map(link).join(' ')}</div></details>`).join('');
}
function treeMap(){
  const list=mapSk?[mapSk]:sks, rows=[];let y=20;const H=26;let svg='';
  list.forEach(s=>{const ads=Object.keys(tree[s]).map(Number).sort((a,b)=>a-b), cols=8, h=Math.ceil(ads.length/cols)*H, mid=y+h/2-H/2;
    svg+=`<path d="M22 ${y}H30" class="edge"/><text x="34" y="${mid+4}" class="lbl">${s>12?(s==13?'P':'M'):s}</text><path d="M54 ${mid}H66" class="edge"/>`;
    ads.forEach((a,j)=>{const x=80+(j%cols)*34, yy=y+Math.floor(j/cols)*H;
      svg+=`<a href="#${sl(s)}.${a}"><circle cx="${x}" cy="${yy}" r="12" class="node"/><text x="${x}" y="${yy+4}" text-anchor="middle">${a}</text><title>${esc(skName(s))} ${a}</title></a>`;});
    y+=h+14;});
  return `<p class="hint">${L(`Skandha, then its Adhyayas. P is the appendix, M the Māhātmya. Tap an Adhyaya to read it${mapSk?'':'; pick one Skandha above to see its subjects'}.`,
    `ಸ್ಕಂಧ, ನಂತರ ಅದರ ಅಧ್ಯಾಯಗಳು. P ಪರಿಶಿಷ್ಟ, M ಮಾಹಾತ್ಮ್ಯ. ಓದಲು ಅಧ್ಯಾಯವನ್ನು ಒತ್ತಿ${mapSk?'':'; ವಿಷಯಗಳಿಗಾಗಿ ಮೇಲೆ ಒಂದು ಸ್ಕಂಧ ಆರಿಸಿ'}.`)}</p><svg class="map" viewBox="0 0 360 ${y}"><path d="M22 20V${y-30}" class="edge"/>${svg}</svg>`+
    (mapSk?Object.keys(tree[mapSk]).map(Number).sort((a,b)=>a-b).map(a=>VIS[mapSk+'.'+a]?`<div class="v"><div class="meta"><a class="ref" href="#${sl(mapSk)}.${a}">${mapSk}.${a}</a></div><div class="${visCls()}">${esc(sc(VIS[mapSk+'.'+a]))}</div></div>`:'').join(''):'');
}
const C=window.CONCEPTS;
let partner=null, shownN=0, view='all', rank='strong';
const cname=c=>sc(c.dev);
const pat=c=>new RegExp('^[ऽ\'"(]*(?:'+c.head+')'+(c.any?'|(?:'+c.any+')':''));
const mark=(k,cs)=>{const res=cs.map(pat);return M[byKey[k]].t.split(' ').map(w=>res.some(r=>r.test(w))?`<mark>${esc(sc(w))}</mark>`:esc(sc(w))).join(' ');};
// ślokas per concept within the chosen Skandha, and how far a pair goes beyond chance
function scope(){
  const list=C.concepts.map(c=>({c,keys:mapSk?c.keys.filter(k=>sx(k)===mapSk):c.keys})).filter(o=>o.keys.length);
  list.forEach(o=>o.set=new Set(o.keys));
  return {list,N:mapSk?order.filter(i=>sx(M[i].k)===mapSk).length:order.length};
}
function tie(a,b,N){const keys=b.keys.filter(k=>a.set.has(k)), e=a.keys.length*b.keys.length/N;
  return {c:b.c,o:b,keys,n:keys.length,lift:keys.length/e,z:(keys.length-e)/Math.sqrt(e)};}
const strong=t=>t.n>=4&&t.lift>=2;
const times=x=>L(`${x.toFixed(1)}× chance`,`ಆಕಸ್ಮಿಕಕ್ಕಿಂತ ${x.toFixed(1)} ಪಟ್ಟು`);
function whole(){
  const {list,N}=scope();
  // layout: one band for each group, four to a row
  let y=6, bands='';const at={};
  C.groups.forEach(g=>{const m=list.filter(o=>o.c.g===g.id).sort((a,b)=>b.keys.length-a.keys.length);if(!m.length)return;
    bands+=`<text class="band g-${g.id}" x="6" y="${y+12}">${esc(L(g.en,g.kn))}</text>`;y+=22;
    m.forEach((o,i)=>at[o.c.id]={o,x:4+(i%4)*89,y:y+Math.floor(i/4)*50});
    y+=Math.ceil(m.length/4)*50+10;});
  const edges=new Map();
  list.forEach(a=>list.filter(b=>b!==a).map(b=>tie(a,b,N)).filter(strong).sort((p,q)=>q.z-p.z).forEach((t,i)=>{
    const id=[a.c.id,t.c.id].sort().join('|');const e=edges.get(id)||{a:a.c.id,b:t.c.id,t,top:false};if(i<1)e.top=true;edges.set(id,e);}));
  const sel=at[picked]?picked:null;
  const near=new Set(sel?[sel]:[]);let lines='';
  [...edges.values()].forEach(e=>{const on=sel&&(e.a===sel||e.b===sel);if(sel?!on:!e.top)return;if(on){near.add(e.a);near.add(e.b);}
    const p=at[e.a],q=at[e.b],x1=p.x+41,y1=p.y+19,x2=q.x+41,y2=q.y+19,bend=Math.abs(y2-y1)<30?-34:0,cx=(x1+x2)/2+(Math.abs(x2-x1)<30?46*(x1<180?1:-1):0);
    lines+=`<path class="edge${on?' on':''}" style="stroke-width:${Math.min(5,0.8+e.t.z/5).toFixed(1)}" d="M${x1} ${y1}Q${cx} ${(y1+y2)/2+bend} ${x2} ${y2}"/>`;});
  const nodes=Object.values(at).map(({o,x,y})=>{const id=o.c.id, long=cname(o.c).length>9;
    return `<g data-n="${id}" class="pill-n g-${o.c.g}${id===sel?' on':''}${sel&&!near.has(id)?' dim':''}" role="button" tabindex="0"><rect x="${x}" y="${y}" width="82" height="38" rx="10"/><text class="nm${long?' long':''}" x="${x+41}" y="${y+17}">${esc(cname(o.c))}</text><text class="num" x="${x+41}" y="${y+31}">${o.keys.length}</text></g>`;}).join('');
  const s=sel&&at[sel].o;
  return `<p class="hint">${L('Each box is a concept found in the book, with the number of ślokas it is in. A line joins two that share ślokas at least twice as often as chance (and 4 or more). Only each concept’s strongest line is drawn; tap one to see all of its links.',
    'ಪ್ರತಿ ಚೌಕ ಪುಸ್ತಕದಲ್ಲಿ ಕಂಡ ಒಂದು ಪರಿಕಲ್ಪನೆ, ಮತ್ತು ಅದು ಇರುವ ಶ್ಲೋಕಗಳ ಸಂಖ್ಯೆ. ಆಕಸ್ಮಿಕಕ್ಕಿಂತ ಕನಿಷ್ಠ ಎರಡು ಪಟ್ಟು ಹೆಚ್ಚು (ಮತ್ತು ೪ ಅಥವಾ ಹೆಚ್ಚು) ಶ್ಲೋಕಗಳಲ್ಲಿ ಒಟ್ಟಿಗೆ ಬರುವ ಎರಡನ್ನು ರೇಖೆ ಜೋಡಿಸುತ್ತದೆ. ಪ್ರತಿಯೊಂದರ ಅತ್ಯಂತ ಬಲವಾದ ಒಂದು ಕೊಂಡಿ ಮಾತ್ರ ಕಾಣುತ್ತದೆ; ಎಲ್ಲವನ್ನೂ ನೋಡಲು ಒತ್ತಿ.')}</p>
   <svg class="map net" viewBox="0 0 360 ${y}">${bands}${lines}${nodes}</svg>
   ${s?`<div class="pick-bar"><span>${esc(cname(s.c))} · ${near.size-1} ${L('links','ಕೊಂಡಿಗಳು')}</span><button class="pill" id="open">${L('See ślokas','ಶ್ಲೋಕಗಳನ್ನು ನೋಡಿ')} ›</button></div>`:''}`;
}
function one(){
  const {list,N}=scope();
  if(!list.length)return `<div class="empty">${L('No concept word found here.','ಇಲ್ಲಿ ಪರಿಕಲ್ಪನೆಯ ಪದ ಸಿಗಲಿಲ್ಲ.')}</div>`;
  const o=list.find(x=>x.c.id===picked)||list.find(x=>x.c.id==='bhakti')||list[0];
  picked=o.c.id;
  const all=list.filter(x=>x!==o).map(x=>tie(o,x,N)).filter(t=>t.n);
  const links=rank==='strong'?all.filter(strong).sort((a,b)=>b.z-a.z):all.slice().sort((a,b)=>b.n-a.n);
  const sel=all.find(x=>x.c.id===partner);
  const top=links.slice(0,8);if(sel&&!top.some(t=>t.c.id===sel.c.id)){if(top.length<8)top.push(sel);else top[7]=sel;}
  const max=Math.max(1,...top.map(t=>rank==='strong'?t.z:t.n));
  let lines='', nodes='';
  top.forEach((x,i)=>{const t=2*Math.PI*i/top.length-Math.PI/2, px=180+128*Math.cos(t), py=184+136*Math.sin(t), on=x===sel;
    lines+=`<path class="edge${on?' on':''}" style="stroke-width:${(1.5+9*Math.max(0,rank==='strong'?x.z:x.n)/max).toFixed(1)}" d="M180 184L${px} ${py}"/>`;
    nodes+=`<g data-p="${x.c.id}" class="pn g-${x.c.g}${on?' on':''}" role="button" tabindex="0"><circle cx="${px}" cy="${py}" r="21"/><text class="num" x="${px}" y="${py+4}">${x.n}</text><text class="nm" x="${px}" y="${py+37}">${esc(cname(x.c))}</text></g>`;});
  const svg=`<svg class="map cmap" viewBox="0 0 360 380">${lines}<g class="pn hub g-${o.c.g}"><circle cx="180" cy="184" r="46"/><text class="nm" x="180" y="182">${esc(cname(o.c))}</text><text class="num" x="180" y="200">${o.keys.length}</text></g>${nodes}</svg>`;
  const per=sks.map(s=>[s,o.c.keys.filter(k=>sx(k)===s).length]), pm=Math.max(1,...per.map(p=>p[1]));
  const bars=`<div class="sec">${L(`${cname(o.c)} across the book (tap a bar)`,`${cname(o.c)} — ಸ್ಕಂಧವಾರು (ಒತ್ತಿ ನೋಡಿ)`)}</div><div class="bars">${per.map(([s,n])=>`<button data-s="${s}" class="${s===mapSk?'on':''}"><small>${n}</small><i style="height:${Math.round(46*n/pm)+1}px"></i><b>${s===13?'P':s===14?'M':s}</b></button>`).join('')}</div>`;
  const chs=o.c.ch.filter(k=>!mapSk||Number(k.split('.')[0])===mapSk);
  const chapters=chs.length?`<details class="vbox"><summary>${L(`Chapters whose printed subjects name it (${chs.length})`,`ವಿಷಯಸೂಚಿಯಲ್ಲಿ ಇದನ್ನು ಹೆಸರಿಸುವ ಅಧ್ಯಾಯಗಳು (${chs.length})`)}</summary><ul class="${visCls()}">${chs.map(k=>`<li><a class="ref" href="#${k}">${k}</a> ${esc(sc(VIS[k]))}</li>`).join('')}</ul></details>`:'';
  const keys=sel?sel.keys:o.keys, pair=sel?[o.c,sel.c]:[o.c], n=Math.max(shownN,5);
  const verses=`<div class="sec">${sel?L(`Ślokas with both ${cname(o.c)} and ${cname(sel.c)}`,`${cname(o.c)} ಮತ್ತು ${cname(sel.c)} ಎರಡೂ ಇರುವ ಶ್ಲೋಕಗಳು`):L(`Ślokas with ${cname(o.c)}`,`${cname(o.c)} ಇರುವ ಶ್ಲೋಕಗಳು`)} (${keys.length})</div>
    ${sel?`<div class="bar2"><span class="hint">${times(sel.lift)}</span><button class="pill" id="recentre">${L(`Put ${cname(sel.c)} in the middle`,`${cname(sel.c)} ಅನ್ನು ನಡುವೆ ಇಡಿ`)}</button></div>`:''}
    ${keys.slice(0,n).map(k=>`<div class="v"><div class="meta">${link(k)}</div><div class="txt${B.script()==='kn'?' kn':B.script()==='iast'?' ia':''}">${mark(k,pair)}</div></div>`).join('')}
    ${n<keys.length?`<button class="pill" id="cmore">${L('Show more','ಇನ್ನಷ್ಟು ತೋರಿಸಿ')}</button>`:''}`;
  const picker=`<details class="vbox" id="pick"><summary>${L(`Choose another concept (${list.length})`,`ಬೇರೆ ಪರಿಕಲ್ಪನೆ ಆರಿಸಿ (${list.length})`)}</summary>${C.groups.map(g=>{const m=list.filter(x=>x.c.g===g.id).sort((a,b)=>b.keys.length-a.keys.length);
    return m.length?`<div class="sec">${esc(L(g.en,g.kn))}</div><div class="chips">${m.map(x=>`<button data-c="${x.c.id}" class="chip g-${g.id}${x===o?' on':''}">${esc(cname(x.c))} <small>${x.keys.length}</small></button>`).join('')}</div>`:'';}).join('')}</details>`;
  return `${picker}<div class="bar2"><div class="seg">${[['strong',L('Strongest links','ಬಲವಾದ ಕೊಂಡಿಗಳು')],['count',L('Most shared','ಹೆಚ್ಚು ಶ್ಲೋಕಗಳು')]].map(([k,t])=>`<button data-r="${k}" class="${k===rank?'on':''}">${t}</button>`).join('')}</div></div>
    ${top.length?svg:`${svg}<p class="hint">${L('No link here passes the test for a strong link.','ಇಲ್ಲಿ ಬಲವಾದ ಕೊಂಡಿ ಇಲ್ಲ.')}</p>`}${bars}${chapters}${verses}`;
}
function graph(){
  return `<div class="bar2"><div class="seg">${[['all',L('Whole map','ಪೂರ್ಣ ನಕ್ಷೆ')],['one',L('One concept','ಒಂದು ಪರಿಕಲ್ಪನೆ')]].map(([k,t])=>`<button data-w="${k}" class="${k===view?'on':''}">${t}</button>`).join('')}</div></div>
    ${view==='all'?whole():one()}
    <p class="hint">${L('Concepts are counted by their word forms in the ślokas, not by meaning: forms hidden by sandhi can be missed and look-alike words counted. A link shows that words occur together, not what the book says about them. The list and grouping of concepts were chosen by AI (Claude).',
    'ಪರಿಕಲ್ಪನೆಗಳನ್ನು ಶ್ಲೋಕಗಳಲ್ಲಿನ ಪದರೂಪಗಳಿಂದ ಎಣಿಸಲಾಗಿದೆ, ಅರ್ಥದಿಂದಲ್ಲ: ಸಂಧಿಯಲ್ಲಿ ಅಡಗಿದ ರೂಪಗಳು ತಪ್ಪಿಹೋಗಬಹುದು, ಒಂದೇ ರೀತಿ ಕಾಣುವ ಪದಗಳು ಸೇರಬಹುದು. ಕೊಂಡಿ ಪದಗಳು ಒಟ್ಟಿಗೆ ಬರುತ್ತವೆ ಎಂದು ಮಾತ್ರ ತೋರಿಸುತ್ತದೆ, ಪುಸ್ತಕ ಅವುಗಳ ಬಗ್ಗೆ ಏನು ಹೇಳುತ್ತದೆ ಎಂಬುದನ್ನಲ್ಲ. ಪರಿಕಲ್ಪನೆಗಳ ಪಟ್ಟಿ ಮತ್ತು ವರ್ಗೀಕರಣವನ್ನು ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ (Claude) ಆರಿಸಿದೆ.')}</p>`;
}
function map(){
  const el=$('view-map');
  el.innerHTML=`<div class="bar2"><div class="seg">${[['speakers',L('Speakers','ವಕ್ತಾರರು')],['tree',L('Tree','ವೃಕ್ಷ')],['graph',L('Concepts','ಪರಿಕಲ್ಪನೆ')]].map(([k,n])=>`<button data-m="${k}" class="${k===mapKind?'on':''}">${n}</button>`).join('')}</div>
   <select id="msk"><option value="0">${L('All Skandhas','ಎಲ್ಲ ಸ್ಕಂಧಗಳು')}</option>${sks.map(s=>`<option value="${s}" ${s===mapSk?'selected':''}>${s>12?esc(skName(s)):L('Skandha ','ಸ್ಕಂಧ ')+s}</option>`).join('')}</select></div>
   ${mapKind==='speakers'?speakers():mapKind==='tree'?treeMap():graph()}`;
  el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{mapKind=b.dataset.m;map();});
  const redraw=()=>{const y=window.scrollY;map();window.scrollTo(0,y);};
  el.querySelectorAll('[data-c]').forEach(g=>g.onclick=()=>{picked=g.dataset.c;partner=null;shownN=0;map();});
  el.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{view=b.dataset.w;partner=null;shownN=0;map();});
  el.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{rank=b.dataset.r;partner=null;shownN=0;redraw();});
  el.querySelectorAll('[data-n]').forEach(g=>{g.onclick=()=>{picked=picked===g.dataset.n?null:g.dataset.n;redraw();};g.onkeydown=e=>{if(e.key==='Enter')g.onclick();};});
  if($('open'))$('open').onclick=()=>{view='one';partner=null;shownN=0;map();window.scrollTo(0,0);};
  el.querySelectorAll('[data-p]').forEach(g=>{g.onclick=()=>{partner=partner===g.dataset.p?null:g.dataset.p;shownN=0;redraw();};g.onkeydown=e=>{if(e.key==='Enter')g.onclick();};});
  el.querySelectorAll('.bars [data-s]').forEach(b=>b.onclick=()=>{mapSk=mapSk===Number(b.dataset.s)?0:Number(b.dataset.s);shownN=0;redraw();});
  if($('recentre'))$('recentre').onclick=()=>{picked=partner;partner=null;shownN=0;map();};
  if($('cmore'))$('cmore').onclick=()=>{shownN=Math.max(shownN,5)+20;redraw();};
  $('msk').onchange=e=>{mapSk=Number(e.target.value);shownN=0;map();};
}
// ---------- Bridge ----------
let brid='';
function bridge(){
  const list=concepts(), o=list.find(x=>x.c.id===brid), GURL='https://kvinayakpai.github.io/Bhagavadgita/viewer.html';
  const gv=c=>c.bg?`<div class="v"><div class="meta"><span class="key">${c.bg.ref}</span><span>${L('Gītā anchor verse','ಗೀತೆಯ ಆಧಾರ ಶ್ಲೋಕ')}</span></div><div class="txt${B.script()==='kn'?' kn':B.script()==='iast'?' ia':''}">${esc(B.script()==='kn'?c.bg.kn:B.script()==='iast'?c.bg.iast:c.bg.dev).replace(/\n/g,'<br>')}</div></div>`:'';
  let h=`<p class="hint">${L('Links are made by matching letters only; no commentary draws them.','ಕೊಂಡಿಗಳು ಅಕ್ಷರ ಹೋಲಿಕೆಯಿಂದ ಮಾತ್ರ ಮಾಡಿದವು; ಯಾವ ವ್ಯಾಖ್ಯಾನವೂ ಅವನ್ನು ಹೇಳಿಲ್ಲ.')} <a href="${GURL}" target="_blank" rel="noopener">${L('Open the Gītā site','ಗೀತಾ ತಾಣ ತೆರೆಯಿರಿ')} ›</a></p>
   <div class="bar2"><select id="bsel"><option value="">${L('Same half-verse in both','ಎರಡರಲ್ಲೂ ಇರುವ ಅರ್ಧಶ್ಲೋಕ')} (${G.shared.length})</option>${list.map(x=>`<option value="${x.c.id}" ${x.c.id===brid?'selected':''}>${esc(sc(x.c.dev))} · ${esc(L(x.c.en,x.c.kn))} (${x.keys.length})</option>`).join('')}</select></div>`;
  if(o) h+=gv(o.c)+`<div class="sec">${L('Bhāgavatam ślokas with this word','ಈ ಪದವಿರುವ ಭಾಗವತ ಶ್ಲೋಕಗಳು')} (${o.keys.length})</div><div id="bres"></div><button class="pill" id="more">${L('Show more','ಇನ್ನಷ್ಟು ತೋರಿಸಿ')}</button>`;
  else h+=G.shared.map(x=>`<div class="v"><div class="meta">${link(x.k)}<span class="pg2">${x.bg.replace('BG',L('BG','ಗೀತೆ'))}</span></div><div class="txt">${esc(sc(x.line))}</div></div>`).join('')||`<div class="empty">${L('No shared half-verse found.','ಸಮಾನ ಅರ್ಧಶ್ಲೋಕ ಸಿಗಲಿಲ್ಲ.')}</div>`;
  $('view-bridge').innerHTML=h;
  $('bsel').onchange=e=>{brid=e.target.value;bridge();};
  if(o){let n=0;const add=()=>{o.keys.slice(n,n+20).forEach(k=>$('bres').insertAdjacentHTML('beforeend',`<div class="v"><div class="meta">${link(k)}</div><div class="txt">${esc(sc(M[byKey[k]].t))}</div></div>`));n+=20;$('more').hidden=n>=o.keys.length;};$('more').onclick=add;add();}
}
// ---------- Chat ----------
const msgs=[];let busy=false, chatLang='';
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
    const w=Math.log(order.length/(hit.length+1));hit.forEach(i=>score.set(i,(score.get(i)||0)+w));
    const ch=Object.keys(VIS).filter(k=>VIS[k].includes(t)||toKn(VIS[k]).includes(t)), cw=Math.log(Object.keys(VIS).length/(ch.length+1))/2;
    ch.forEach(k=>{const [s,a]=k.split('.');((tree[s]||{})[a]||[]).forEach(i=>score.set(i,(score.get(i)||0)+cw));});});
  return [...score].sort((a,b)=>b[1]-a[1]).slice(0,40).map(x=>x[0]);
}
async function send(q,spoken){
  q=q.trim();if(!q||busy)return;
  if(!key()){chat();return;}
  if(!chatLang)chatLang=L('English','Kannada');
  busy=true;msgs.push({role:'user',content:q});chat();
  try{
    const found=await find(q);
    let a;
    if(!found.length)a=L('No śloka matching this question was found in the book’s text.','ಈ ಪ್ರಶ್ನೆಗೆ ಹೊಂದುವ ಶ್ಲೋಕ ಪುಸ್ತಕದ ಪಠ್ಯದಲ್ಲಿ ಸಿಗಲಿಲ್ಲ.');
    else{
      const src=found.map(i=>`[${M[i].k}] ${M[i].sp||''} ${M[i].t}\nKannada meaning (machine-made): ${M[i].mkn||''}`).join('\n\n');
      const subj=[...new Set(found.map(i=>M[i].k.split('.').slice(0,2).join('.')))].filter(k=>VIS[k]).map(k=>`[chapter ${k}] ${VIS[k]}`).join('\n');
      a=await claude(`Answer ONLY from the verses and the book's printed chapter subjects given below, taken from one printed edition of the Śrīmad Bhāgavatam. Use no other knowledge, edition, commentary or tradition. Cite the verse number in square brackets for every statement. If the verses do not answer the question, say so. Answer in ${chatLang}.\n\nVERSES:\n${src}\n\nCHAPTER SUBJECTS (from the book's own list; cite as "chapter 10.3"):\n${subj}`,
        msgs.filter(m=>!m.err).map(m=>({role:m.role,content:m.content})));
    }
    msgs.push({role:'assistant',content:a});
    if(spoken&&window.speechSynthesis){const u=new SpeechSynthesisUtterance(a.replace(/[*#\[\]]/g,''));u.lang=LANGS[chatLang];speechSynthesis.speak(u);}
  }catch(e){msgs.push({role:'assistant',content:'⚠️ '+e.message,err:true});msgs[msgs.length-2].err=true;}
  busy=false;if(tab==='chat')chat();
}
const LANGS={English:'en-IN',Kannada:'kn-IN',Hindi:'hi-IN',Sanskrit:'hi-IN'};
function chat(){
  const lang=chatLang||L('English','Kannada'), names={English:L('English','ಇಂಗ್ಲಿಷ್'),Kannada:L('Kannada','ಕನ್ನಡ'),Hindi:L('Hindi','ಹಿಂದಿ'),Sanskrit:L('Sanskrit','ಸಂಸ್ಕೃತ')};
  const Rec=window.SpeechRecognition||window.webkitSpeechRecognition;
  $('view-chat').innerHTML=`<div class="bar2"><select id="clang">${Object.keys(LANGS).map(l=>`<option value="${l}" ${l===lang?'selected':''}>${names[l]}</option>`).join('')}</select>
    <button class="pill" id="ckey">${L('API key','API ಕೀ')}</button><button class="pill" id="cnew">↺ ${L('New conversation','ಹೊಸ ಸಂವಾದ')}</button></div>
    <p class="hint">${L('Answers are written by AI (Claude) from ślokas it finds in this book. They can be wrong or miss ślokas; check the cited verses. Your key is kept in this browser and sent only to api.anthropic.com.','ಈ ಪುಸ್ತಕದಲ್ಲಿ ಹುಡುಕಿದ ಶ್ಲೋಕಗಳಿಂದ ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ (Claude) ಉತ್ತರ ಬರೆಯುತ್ತದೆ. ಉತ್ತರ ತಪ್ಪಿರಬಹುದು ಅಥವಾ ಶ್ಲೋಕಗಳು ಬಿಟ್ಟುಹೋಗಿರಬಹುದು; ಉಲ್ಲೇಖಿಸಿದ ಶ್ಲೋಕಗಳನ್ನು ನೋಡಿ. ನಿಮ್ಮ ಕೀ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಯುತ್ತದೆ, api.anthropic.com ಗೆ ಮಾತ್ರ ಹೋಗುತ್ತದೆ.')}</p>
    ${key()?'':`<div class="empty">${L('Chat needs your Anthropic API key. Tap “API key”.','ಸಂವಾದಕ್ಕೆ ನಿಮ್ಮ Anthropic API ಕೀ ಬೇಕು. “API ಕೀ” ಒತ್ತಿ.')}</div>`}
    <div class="msgs">${msgs.map(m=>`<div class="bubble ${m.role}">${esc(m.content).replace(/\[((?:\d+|P|M)\.\d+\.[\d-]+)\]/g,(x,k)=>byKey[k]!==undefined?'['+link(k)+']':x)}</div>`).join('')}${busy?'<div class="bubble assistant">…</div>':''}</div>
    <form class="ask" id="ask"><textarea id="cin" rows="1" placeholder="${L('Ask about the Bhāgavatam…','ಭಾಗವತದ ಬಗ್ಗೆ ಕೇಳಿ…')}"></textarea>${Rec?`<button type="button" id="mic" aria-label="${L('Speak','ಮಾತನಾಡಿ')}">🎤</button>`:''}<button aria-label="${L('Send','ಕಳುಹಿಸಿ')}" ${busy?'disabled':''}>➤</button></form>`;
  $('clang').onchange=e=>chatLang=e.target.value;
  $('ckey').onclick=()=>{const v=prompt(L('Anthropic API key (leave blank to remove):','Anthropic API ಕೀ (ತೆಗೆಯಲು ಖಾಲಿ ಬಿಡಿ):'),key());if(v===null)return;v.trim()?localStorage.setItem('bmv_api_key',v.trim()):localStorage.removeItem('bmv_api_key');chat();};
  $('cnew').onclick=()=>{if(busy)return;msgs.length=0;window.speechSynthesis&&speechSynthesis.cancel();chat();};
  $('ask').onsubmit=e=>{e.preventDefault();send($('cin').value);};
  if(Rec)$('mic').onclick=()=>{const r=new Rec();r.lang=LANGS[lang];r.onresult=e=>send(e.results[0][0].transcript,true);r.start();$('mic').classList.add('on');r.onend=()=>$('mic')&&$('mic').classList.remove('on');};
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
