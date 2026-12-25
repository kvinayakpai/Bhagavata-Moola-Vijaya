// Browse, Focus, Map, Chat and Bridge tabs. Chapters is the reading view in index.html.
(function(){
const B=window.BMV, G=window.GITA, {M,tree,sks,$,esc,secName,sl,chName,toKn,toIast,vishaya,VIS,vsrc,visCls,L}=B;
const HG=window.HG;
const TABS=['browse','focus','chapters','stotras','map','chat','bridge'];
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
    ads.map(a=>`<li><a href="#${sl(s)}.${a}"><span>${a}. ${esc(sc(chName(s,a).dev))}</span><span class="ref">${tree[s][a].length} ${L('ślokas','ಶ್ಲೋಕ','श्लोक','श्लोकाः')}</span>${VIS[s+'.'+a]?`<span class="${visCls()}">${esc(sc(VIS[s+'.'+a]))}</span>`:''}</a></li>`).join('')}</ul></details>`;}).join('')+`<p class="hint">${vsrc()}</p>`;
}
// ---------- Focus ----------
function focus(){
  const i=byKey[focusKey], n=order.indexOf(i), r=M[i], s=sx(r.k), a=Number(r.k.split('.')[1]);
  $('view-focus').innerHTML=`<div class="chhead"><form id="go"><input id="gok" value="${r.k}" aria-label="${L('Verse number','ಶ್ಲೋಕ ಸಂಖ್ಯೆ','श्लोक संख्या','श्लोकसङ्ख्या')}" size="9"> <button class="pill">${L('Go','ತೆರೆ','खोलें','गम्यताम्')}</button></form>
    <div class="nav"><button id="fp" ${n<=0?'disabled':''}>‹ ${L('Previous','ಹಿಂದೆ','पिछला','पूर्वः')}</button> <button id="fn" ${n>=order.length-1?'disabled':''}>${L('Next','ಮುಂದೆ','अगला','अग्रिमः')} ›</button></div></div>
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
  return `<p class="hint">${L('Each printed “उवाच / ऊचुः” line, counted. Names are kept as printed; two names for one person stay separate.','ಮುದ್ರಿತ “ಉವಾಚ / ಊಚುಃ” ಸಾಲುಗಳ ಎಣಿಕೆ. ಹೆಸರುಗಳು ಮುದ್ರಿಸಿದಂತೆಯೇ ಇವೆ; ಒಬ್ಬರ ಎರಡು ಹೆಸರುಗಳು ಬೇರೆಬೇರೆಯಾಗಿ ಉಳಿದಿವೆ.','हर छपी “उवाच / ऊचुः” पंक्ति की गिनती। नाम जैसे छपे हैं वैसे ही रखे हैं; एक व्यक्ति के दो नाम अलग रहते हैं।','प्रत्येकस्याः मुद्रितायाः “उवाच / ऊचुः” पङ्क्तेः गणना। नामानि यथामुद्रितं स्थापितानि; एकस्य नामद्वयं पृथगेव तिष्ठति।')}</p>`+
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
    `ಸ್ಕಂಧ, ನಂತರ ಅದರ ಅಧ್ಯಾಯಗಳು. P ಪರಿಶಿಷ್ಟ, M ಮಾಹಾತ್ಮ್ಯ. ಓದಲು ಅಧ್ಯಾಯವನ್ನು ಒತ್ತಿ${mapSk?'':'; ವಿಷಯಗಳಿಗಾಗಿ ಮೇಲೆ ಒಂದು ಸ್ಕಂಧ ಆರಿಸಿ'}.`,`स्कन्ध, फिर उसके अध्याय। P परिशिष्ट है, M माहात्म्य। पढ़ने के लिए अध्याय दबाएँ${mapSk?'':'; विषय देखने के लिए ऊपर एक स्कन्ध चुनें'}।`,`स्कन्धः, ततः तस्य अध्यायाः। P परिशिष्टम्, M माहात्म्यम्। पठितुम् अध्यायं स्पृशतु${mapSk?'':'; विषयान् द्रष्टुम् उपरि एकं स्कन्धं वृणोतु'}।`)}</p><svg class="map" viewBox="0 0 360 ${y}"><path d="M22 20V${y-30}" class="edge"/>${svg}</svg>`+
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
const times=x=>L(`${x.toFixed(1)}× chance`,`ಆಕಸ್ಮಿಕಕ್ಕಿಂತ ${x.toFixed(1)} ಪಟ್ಟು`,`संयोग से ${x.toFixed(1)} गुना`,`आकस्मिकात् ${x.toFixed(1)} गुणम्`);
function whole(){
  const {list,N}=scope();
  // layout: one band for each group, four to a row
  let y=6, bands='';const at={};
  C.groups.forEach(g=>{const m=list.filter(o=>o.c.g===g.id).sort((a,b)=>b.keys.length-a.keys.length);if(!m.length)return;
    bands+=`<text class="band g-${g.id}" x="6" y="${y+12}">${esc(L(g.en,g.kn,HG[g.id],g.dev))}</text>`;y+=22;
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
    'ಪ್ರತಿ ಚೌಕ ಪುಸ್ತಕದಲ್ಲಿ ಕಂಡ ಒಂದು ಪರಿಕಲ್ಪನೆ, ಮತ್ತು ಅದು ಇರುವ ಶ್ಲೋಕಗಳ ಸಂಖ್ಯೆ. ಆಕಸ್ಮಿಕಕ್ಕಿಂತ ಕನಿಷ್ಠ ಎರಡು ಪಟ್ಟು ಹೆಚ್ಚು (ಮತ್ತು ೪ ಅಥವಾ ಹೆಚ್ಚು) ಶ್ಲೋಕಗಳಲ್ಲಿ ಒಟ್ಟಿಗೆ ಬರುವ ಎರಡನ್ನು ರೇಖೆ ಜೋಡಿಸುತ್ತದೆ. ಪ್ರತಿಯೊಂದರ ಅತ್ಯಂತ ಬಲವಾದ ಒಂದು ಕೊಂಡಿ ಮಾತ್ರ ಕಾಣುತ್ತದೆ; ಎಲ್ಲವನ್ನೂ ನೋಡಲು ಒತ್ತಿ.','हर खाना पुस्तक में मिली एक अवधारणा है, साथ में उन श्लोकों की संख्या जिनमें वह है। रेखा उन दो को जोड़ती है जो संयोग से कम से कम दुगुनी बार (और ४ या अधिक) साथ आती हैं। हर एक की केवल सबसे प्रबल रेखा दिखती है; सब कड़ियाँ देखने के लिए दबाएँ।','प्रत्येकः कोष्ठः पुस्तके दृष्टः एकः विषयः, तद्युक्तानां श्लोकानां सङ्ख्या च। यौ द्वौ आकस्मिकात् न्यूनतः द्विगुणं (४ अधिकं वा) सह दृश्येते तौ रेखा योजयति। प्रत्येकस्य प्रबलतमा एका रेखा एव दृश्यते; सर्वान् सम्बन्धान् द्रष्टुं स्पृशतु।')}</p>
   <svg class="map net" viewBox="0 0 360 ${y}">${bands}${lines}${nodes}</svg>
   ${s?`<div class="pick-bar"><span>${esc(cname(s.c))} · ${near.size-1} ${L('links','ಕೊಂಡಿಗಳು','कड़ियाँ','सम्बन्धाः')}</span><button class="pill" id="open">${L('See ślokas','ಶ್ಲೋಕಗಳನ್ನು ನೋಡಿ','श्लोक देखें','श्लोकान् पश्यतु')} ›</button></div>`:''}`;
}
function one(){
  const {list,N}=scope();
  if(!list.length)return `<div class="empty">${L('No concept word found here.','ಇಲ್ಲಿ ಪರಿಕಲ್ಪನೆಯ ಪದ ಸಿಗಲಿಲ್ಲ.','यहाँ कोई अवधारणा-शब्द नहीं मिला।','अत्र विषयपदं न लब्धम्।')}</div>`;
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
  const bars=`<div class="sec">${L(`${cname(o.c)} across the book (tap a bar)`,`${cname(o.c)} — ಸ್ಕಂಧವಾರು (ಒತ್ತಿ ನೋಡಿ)`,`पूरी पुस्तक में ${cname(o.c)} (पट्टी दबाएँ)`,`सम्पूर्णे ग्रन्थे ${cname(o.c)} (दण्डं स्पृशतु)`)}</div><div class="bars">${per.map(([s,n])=>`<button data-s="${s}" class="${s===mapSk?'on':''}"><small>${n}</small><i style="height:${Math.round(46*n/pm)+1}px"></i><b>${s===13?'P':s===14?'M':s}</b></button>`).join('')}</div>`;
  const chs=o.c.ch.filter(k=>!mapSk||Number(k.split('.')[0])===mapSk);
  const chapters=chs.length?`<details class="vbox"><summary>${L(`Chapters whose printed subjects name it (${chs.length})`,`ವಿಷಯಸೂಚಿಯಲ್ಲಿ ಇದನ್ನು ಹೆಸರಿಸುವ ಅಧ್ಯಾಯಗಳು (${chs.length})`,`जिन अध्यायों के छपे विषयों में इसका नाम है (${chs.length})`,`येषाम् अध्यायानां मुद्रितविषयेषु अस्य नाम अस्ति (${chs.length})`)}</summary><ul class="${visCls()}">${chs.map(k=>`<li><a class="ref" href="#${k}">${k}</a> ${esc(sc(VIS[k]))}</li>`).join('')}</ul></details>`:'';
  const keys=sel?sel.keys:o.keys, pair=sel?[o.c,sel.c]:[o.c], n=Math.max(shownN,5);
  const verses=`<div class="sec">${sel?L(`Ślokas with both ${cname(o.c)} and ${cname(sel.c)}`,`${cname(o.c)} ಮತ್ತು ${cname(sel.c)} ಎರಡೂ ಇರುವ ಶ್ಲೋಕಗಳು`,`${cname(o.c)} और ${cname(sel.c)} दोनों वाले श्लोक`,`${cname(o.c)} ${cname(sel.c)} इत्युभययुक्ताः श्लोकाः`):L(`Ślokas with ${cname(o.c)}`,`${cname(o.c)} ಇರುವ ಶ್ಲೋಕಗಳು`,`${cname(o.c)} वाले श्लोक`,`${cname(o.c)} इति युक्ताः श्लोकाः`)} (${keys.length})</div>
    ${sel?`<div class="bar2"><span class="hint">${times(sel.lift)}</span><button class="pill" id="recentre">${L(`Put ${cname(sel.c)} in the middle`,`${cname(sel.c)} ಅನ್ನು ನಡುವೆ ಇಡಿ`,`${cname(sel.c)} को बीच में रखें`,`${cname(sel.c)} इति मध्ये स्थापयतु`)}</button></div>`:''}
    ${keys.slice(0,n).map(k=>`<div class="v"><div class="meta">${link(k)}</div><div class="txt${B.script()==='kn'?' kn':B.script()==='iast'?' ia':''}">${mark(k,pair)}</div></div>`).join('')}
    ${n<keys.length?`<button class="pill" id="cmore">${L('Show more','ಇನ್ನಷ್ಟು ತೋರಿಸಿ','और दिखाएँ','अधिकं दर्शयतु')}</button>`:''}`;
  const picker=`<details class="vbox" id="pick"><summary>${L(`Choose another concept (${list.length})`,`ಬೇರೆ ಪರಿಕಲ್ಪನೆ ಆರಿಸಿ (${list.length})`,`दूसरी अवधारणा चुनें (${list.length})`,`अन्यं विषयं वृणोतु (${list.length})`)}</summary>${C.groups.map(g=>{const m=list.filter(x=>x.c.g===g.id).sort((a,b)=>b.keys.length-a.keys.length);
    return m.length?`<div class="sec">${esc(L(g.en,g.kn,HG[g.id],g.dev))}</div><div class="chips">${m.map(x=>`<button data-c="${x.c.id}" class="chip g-${g.id}${x===o?' on':''}">${esc(cname(x.c))} <small>${x.keys.length}</small></button>`).join('')}</div>`:'';}).join('')}</details>`;
  return `${picker}<div class="bar2"><div class="seg">${[['strong',L('Strongest links','ಬಲವಾದ ಕೊಂಡಿಗಳು','प्रबल कड़ियाँ','प्रबलसम्बन्धाः')],['count',L('Most shared','ಹೆಚ್ಚು ಶ್ಲೋಕಗಳು','अधिक साझा','अधिकसामान्याः')]].map(([k,t])=>`<button data-r="${k}" class="${k===rank?'on':''}">${t}</button>`).join('')}</div></div>
    ${top.length?svg:`${svg}<p class="hint">${L('No link here passes the test for a strong link.','ಇಲ್ಲಿ ಬಲವಾದ ಕೊಂಡಿ ಇಲ್ಲ.','यहाँ कोई कड़ी प्रबलता की कसौटी पर नहीं उतरती।','अत्र कोऽपि सम्बन्धः प्रबलतां न भजते।')}</p>`}${bars}${chapters}${verses}`;
}
function graph(){
  return `<div class="bar2"><div class="seg">${[['all',L('Whole map','ಪೂರ್ಣ ನಕ್ಷೆ','पूरा नक्शा','सम्पूर्णं मानचित्रम्')],['one',L('One concept','ಒಂದು ಪರಿಕಲ್ಪನೆ','एक अवधारणा','एकः विषयः')]].map(([k,t])=>`<button data-w="${k}" class="${k===view?'on':''}">${t}</button>`).join('')}</div></div>
    ${view==='all'?whole():one()}
    <p class="hint">${L('Concepts are counted by their word forms in the ślokas, not by meaning: forms hidden by sandhi can be missed and look-alike words counted. A link shows that words occur together, not what the book says about them. The list and grouping of concepts were chosen by AI (Claude).',
    'ಪರಿಕಲ್ಪನೆಗಳನ್ನು ಶ್ಲೋಕಗಳಲ್ಲಿನ ಪದರೂಪಗಳಿಂದ ಎಣಿಸಲಾಗಿದೆ, ಅರ್ಥದಿಂದಲ್ಲ: ಸಂಧಿಯಲ್ಲಿ ಅಡಗಿದ ರೂಪಗಳು ತಪ್ಪಿಹೋಗಬಹುದು, ಒಂದೇ ರೀತಿ ಕಾಣುವ ಪದಗಳು ಸೇರಬಹುದು. ಕೊಂಡಿ ಪದಗಳು ಒಟ್ಟಿಗೆ ಬರುತ್ತವೆ ಎಂದು ಮಾತ್ರ ತೋರಿಸುತ್ತದೆ, ಪುಸ್ತಕ ಅವುಗಳ ಬಗ್ಗೆ ಏನು ಹೇಳುತ್ತದೆ ಎಂಬುದನ್ನಲ್ಲ. ಪರಿಕಲ್ಪನೆಗಳ ಪಟ್ಟಿ ಮತ್ತು ವರ್ಗೀಕರಣವನ್ನು ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ (Claude) ಆರಿಸಿದೆ.','अवधारणाएँ श्लोकों के शब्द-रूपों से गिनी गई हैं, अर्थ से नहीं: सन्धि में छिपे रूप छूट सकते हैं और मिलते-जुलते शब्द गिने जा सकते हैं। कड़ी केवल यह दिखाती है कि शब्द साथ आते हैं, यह नहीं कि पुस्तक उनके बारे में क्या कहती है। अवधारणाओं की सूची और वर्गीकरण कृत्रिम बुद्धि (Claude) ने चुना है।','विषयाः श्लोकेषु पदरूपैः गणिताः, न तु अर्थेन: सन्धौ गूढानि रूपाणि त्यक्तानि स्युः, सदृशानि पदानि च गणितानि स्युः। सम्बन्धः पदानां सहभावमात्रं दर्शयति, न तु ग्रन्थः तेषां विषये किं वदतीति। विषयाणां सूची वर्गीकरणं च कृत्रिमबुद्ध्या (Claude) कृतम्।')}</p>`;
}
function map(){
  const el=$('view-map');
  el.innerHTML=`<div class="bar2"><div class="seg">${[['speakers',L('Speakers','ವಕ್ತಾರರು','वक्ता','वक्तारः')],['tree',L('Tree','ವೃಕ್ಷ','वृक्ष','वृक्षः')],['graph',L('Concepts','ಪರಿಕಲ್ಪನೆ','अवधारणाएँ','विषयाः')]].map(([k,n])=>`<button data-m="${k}" class="${k===mapKind?'on':''}">${n}</button>`).join('')}</div>
   <select id="msk"><option value="0">${L('All Skandhas','ಎಲ್ಲ ಸ್ಕಂಧಗಳು','सभी स्कन्ध','सर्वे स्कन्धाः')}</option>${sks.map(s=>`<option value="${s}" ${s===mapSk?'selected':''}>${s>12?esc(skName(s)):L('Skandha ','ಸ್ಕಂಧ ','स्कन्ध ','स्कन्धः ')+s}</option>`).join('')}</select></div>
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
let brid='', bview='words', bsk=0, bn={};
function bridge(){
  const X=window.BRIDGE, GURL='https://kvinayakpai.github.io/Bhagavadgita/viewer.html';
  const tc=()=>B.script()==='kn'?' kn':B.script()==='iast'?' ia':'';
  const bg=ref=>`${L('BG','ಗೀತೆ','गीता','गीता')} ${ref}`;
  const inSk=k=>!bsk||sx(k)===bsk;
  const gorder=Object.keys(X.gita);
  const more=(id,total,step)=>{const n=bn[id]||step;return n<total?`<button class="pill" data-more="${id}" data-step="${step}">${L('Show more','ಇನ್ನಷ್ಟು ತೋರಿಸಿ','और दिखाएँ','अधिकं दर्शयतु')} (${total-n})</button>`:'';};
  // one pair of half-verses with the same wording in bold
  const seg=p=>`${esc(sc(p[0]))}<mark>${esc(sc(p[1]))}</mark>${esc(sc(p[2]))}`;
  const card=r=>`<div class="v pair"><div class="meta">${link(r.k)}<span class="pg2">${L('Bhāgavatam','ಭಾಗವತ','भागवत','भागवतम्')}</span></div><div class="txt${tc()}">${seg(r.a)}</div>
    <div class="meta two"><span class="key">${bg(r.bg)}</span><span class="pg2">${r.full?L('same half-verse','ಅರ್ಧಶ್ಲೋಕ ಒಂದೇ','वही अर्धश्लोक','तदेव अर्धश्लोकम्'):L(`${r.n} syllables alike`,`${r.n} ಅಕ್ಷರಗಳು ಒಂದೇ`,`${r.n} अक्षर समान`,`${r.n} अक्षराणि समानानि`)}</span></div><div class="txt${tc()}">${seg(r.b)}</div></div>`;
  const pairs=(runs,id,step)=>runs.slice(0,bn[id]||step).map(card).join('')+more(id,runs.length,step);

  const all=C.concepts.map(c=>({c,keys:c.keys,g:X.keys[c.id]||[]})).filter(o=>o.keys.length&&o.g.length);
  const o=all.find(x=>x.c.id===brid);
  let h=`<p class="hint">${L('Both books are compared by their letters only; no meaning is compared and no commentary draws these links.','ಎರಡೂ ಗ್ರಂಥಗಳನ್ನು ಅಕ್ಷರಗಳಿಂದ ಮಾತ್ರ ಹೋಲಿಸಲಾಗಿದೆ; ಅರ್ಥವನ್ನಲ್ಲ, ಯಾವ ವ್ಯಾಖ್ಯಾನವೂ ಈ ಕೊಂಡಿಗಳನ್ನು ಹಾಕಿಲ್ಲ.','दोनों ग्रन्थों की तुलना केवल अक्षरों से है; अर्थ की तुलना नहीं की गई और कोई टीका ये कड़ियाँ नहीं जोड़ती।','उभौ ग्रन्थौ अक्षरैः एव तोलितौ; न अर्थेन, न च काचित् टीका एतान् सम्बन्धान् वदति।')} <a class="ref" href="${GURL}" target="_blank" rel="noopener">${L('Open the Gītā site','ಗೀತಾ ತಾಣ ತೆರೆಯಿರಿ','गीता साइट खोलें','गीताजालस्थानम् उद्घाटयतु')} ›</a></p>
    <div class="bar2"><div class="seg">${[['words',L('Shared wording','ಸಮಾನ ಪದಗಳು','समान शब्दावली','समानपदानि')+` (${X.runs.length})`],['concepts',L('Shared concepts','ಸಮಾನ ಪರಿಕಲ್ಪನೆಗಳು','समान अवधारणाएँ','समानविषयाः')+` (${all.length})`]].map(([k,t])=>`<button data-bv="${k}" class="${k===bview?'on':''}">${t}</button>`).join('')}</div></div>`;

  if(bview==='words'){
    const per=sks.map(s=>[s,new Set(X.runs.filter(r=>sx(r.k)===s).map(r=>r.k)).size]), pm=Math.max(1,...per.map(p=>p[1]));
    const runs=X.runs.filter(r=>inSk(r.k)), full=runs.filter(r=>r.full), part=runs.filter(r=>!r.full);
    h+=`<div class="sec">${L('Ślokas by Skandha (tap a bar)','ಸ್ಕಂಧವಾರು ಶ್ಲೋಕಗಳು (ಒತ್ತಿ ನೋಡಿ)','स्कन्ध-वार श्लोक (पट्टी दबाएँ)','स्कन्धशः श्लोकाः (दण्डं स्पृशतु)')}</div><div class="bars">${per.map(([s,n])=>`<button data-bs="${s}" class="${s===bsk?'on':''}"><small>${n}</small><i style="height:${Math.round(46*n/pm)+1}px"></i><b>${s===13?'P':s===14?'M':s}</b></button>`).join('')}</div>`;
    if(full.length)h+=`<div class="sec">${L('Same half-verse in both','ಎರಡರಲ್ಲೂ ಇರುವ ಅರ್ಧಶ್ಲೋಕ','दोनों में एक ही अर्धश्लोक','उभयत्र समानम् अर्धश्लोकम्')} (${full.length})</div>${full.map(card).join('')}`;
    if(part.length)h+=`<div class="sec">${L('Same phrase, 8 syllables or more','ಸಮಾನ ಪದಗುಚ್ಛ, ೮ ಅಥವಾ ಹೆಚ್ಚು ಅಕ್ಷರ','समान वाक्यांश, ८ या अधिक अक्षर','समानः पदगुच्छः, ८ अधिकानि वा अक्षराणि')} (${part.length})</div>${pairs(part,'part',10)}`;
    if(!runs.length)h+=`<div class="empty">${L('No shared wording found here.','ಇಲ್ಲಿ ಸಮಾನ ಪದಗಳು ಸಿಗಲಿಲ್ಲ.','यहाँ कोई समान शब्दावली नहीं मिली।','अत्र समानपदानि न लब्धानि।')}</div>`;
  } else if(!o){
    // pairs of concepts that pass the strong-link test in each book separately
    const N=order.length, GN=gorder.length;
    all.forEach(x=>{x.set=new Set(x.keys);x.gs={c:x.c,keys:x.g,set:new Set(x.g)};});
    const both=[];
    all.forEach((x,i)=>all.slice(i+1).forEach(y=>{const p=tie(x,y,N);if(!strong(p))return;const q=tie(x.gs,y.gs,GN);if(strong(q))both.push({x,y,n:p.n,m:q.n,z:p.z+q.z});}));
    both.sort((p,q)=>q.z-p.z);
    h+=`<details class="vbox"><summary>${L(`Pairs of concepts linked in both books (${both.length})`,`ಎರಡೂ ಗ್ರಂಥಗಳಲ್ಲಿ ಜೋಡಿಯಾಗುವ ಪರಿಕಲ್ಪನೆಗಳು (${both.length})`,`दोनों ग्रन्थों में जुड़ी अवधारणा-जोड़ियाँ (${both.length})`,`उभयोः ग्रन्थयोः सम्बद्धानि विषययुगलानि (${both.length})`)}</summary>
      <p class="hint">${L('In each book the two share at least 4 ślokas, twice as many as chance. Figures: Bhāgavatam / Gītā.','ಪ್ರತಿ ಗ್ರಂಥದಲ್ಲೂ ಇವೆರಡು ಕನಿಷ್ಠ ೪ ಶ್ಲೋಕಗಳಲ್ಲಿ, ಆಕಸ್ಮಿಕಕ್ಕಿಂತ ಎರಡು ಪಟ್ಟು, ಒಟ್ಟಿಗೆ ಬರುತ್ತವೆ. ಸಂಖ್ಯೆಗಳು: ಭಾಗವತ / ಗೀತೆ.','हर ग्रन्थ में दोनों कम से कम ४ श्लोकों में, संयोग से दुगुनी बार, साथ आती हैं। संख्याएँ: भागवत / गीता।','प्रत्येकस्मिन् ग्रन्थे उभौ न्यूनतः ४ श्लोकेषु, आकस्मिकात् द्विगुणं, सह दृश्येते। सङ्ख्ये: भागवतम् / गीता।')}</p>
      <div class="chips">${both.map(p=>`<button class="chip g-${p.x.c.g}" data-bc="${p.x.c.id}">${esc(cname(p.x.c))} – ${esc(cname(p.y.c))} <small>${p.n} / ${p.m}</small></button>`).join('')}</div></details>`;
    const top=Math.max(...all.map(x=>Math.max(x.keys.length/N,x.g.length/GN)));
    const bar=(v,n,cls)=>`<span class="cbar ${cls}"><i style="width:${Math.max(2,Math.round(100*v/top))}%"></i><small>${n}</small></span>`;
    h+=`<p class="hint">${L('Bars show what share of each book’s ślokas has the word: upper Bhāgavatam, lower Gītā. Tap a concept.','ಪಟ್ಟಿಗಳು ಪ್ರತಿ ಗ್ರಂಥದ ಎಷ್ಟು ಪಾಲು ಶ್ಲೋಕಗಳಲ್ಲಿ ಪದವಿದೆ ಎಂದು ತೋರಿಸುತ್ತವೆ: ಮೇಲೆ ಭಾಗವತ, ಕೆಳಗೆ ಗೀತೆ. ಪರಿಕಲ್ಪನೆಯನ್ನು ಒತ್ತಿ.','पट्टियाँ दिखाती हैं कि हर ग्रन्थ के कितने भाग श्लोकों में शब्द है: ऊपर भागवत, नीचे गीता। अवधारणा दबाएँ।','दण्डाः दर्शयन्ति प्रत्येकस्य ग्रन्थस्य कियति श्लोकभागे पदम् अस्तीति: उपरि भागवतम्, अधः गीता। विषयं स्पृशतु।')}</p>`;
    h+=C.groups.map(g=>{const m=all.filter(x=>x.c.g===g.id).sort((p,q)=>q.g.length-p.g.length);
      return m.length?`<div class="sec">${esc(L(g.en,g.kn,HG[g.id],g.dev))}</div>${m.map(x=>`<button class="crow g-${g.id}" data-bc="${x.c.id}"><b>${esc(cname(x.c))}</b><span>${bar(x.keys.length/N,x.keys.length,'sb')}${bar(x.g.length/GN,x.g.length,'bg')}</span></button>`).join('')}`:'';}).join('');
  } else {
    const N=order.length, GN=gorder.length;
    const links=(keys,pick,n)=>{const me={c:o.c,keys,set:new Set(keys)};return all.filter(x=>x!==o).map(x=>tie(me,{c:x.c,keys:pick(x)},n)).filter(strong).sort((p,q)=>q.z-p.z);};
    const sb=links(o.keys,x=>x.keys,N), gt=links(o.g,x=>x.g,GN), ids=l=>new Set(l.map(t=>t.c.id)), inG=ids(gt), inS=ids(sb);
    const chips=l=>l.length?`<div class="chips">${l.map(t=>`<button class="chip g-${t.c.g}" data-bc="${t.c.id}">${esc(cname(t.c))} <small>${t.n}</small></button>`).join('')}</div>`:`<p class="hint">${L('None passes the test.','ಯಾವುದೂ ಇಲ್ಲ.','कोई कसौटी पर नहीं उतरती।','कोऽपि न सिध्यति।')}</p>`;
    const gkc=(G.concepts.find(c=>c.id===o.c.id)||{}).bg;
    const res=pat(o.c), hit=t=>res.test(t), bold=t=>t.split(/(\s+)/).map(w=>hit(w)?`<mark>${esc(sc(w))}</mark>`:/\n/.test(w)?'<br>':esc(sc(w))).join('');
    const with_=X.runs.filter(r=>[r.a[1],r.b[1]].some(s=>s.split(/\s+/).some(hit)));
    h+=`<button class="pill" data-bc="">‹ ${L('All concepts','ಎಲ್ಲ ಪರಿಕಲ್ಪನೆಗಳು','सभी अवधारणाएँ','सर्वे विषयाः')}</button>
      <h3 class="bh">${esc(cname(o.c))}<small>${L(`Bhāgavatam ${o.keys.length} ślokas · Gītā ${o.g.length}`,`ಭಾಗವತ ${o.keys.length} ಶ್ಲೋಕ · ಗೀತೆ ${o.g.length}`,`भागवत ${o.keys.length} श्लोक · गीता ${o.g.length}`,`भागवतम् ${o.keys.length} श्लोकाः · गीता ${o.g.length}`)}</small></h3>
      <div class="sec">${L('Linked in both books','ಎರಡೂ ಗ್ರಂಥಗಳಲ್ಲಿ ಜೋಡಿ','दोनों ग्रन्थों में जुड़ी','उभयत्र सम्बद्धाः')}</div>${chips(sb.filter(t=>inG.has(t.c.id)))}
      <div class="sec">${L('Linked only in the Bhāgavatam','ಭಾಗವತದಲ್ಲಿ ಮಾತ್ರ ಜೋಡಿ','केवल भागवत में जुड़ी','भागवते एव सम्बद्धाः')}</div>${chips(sb.filter(t=>!inG.has(t.c.id)).slice(0,8))}
      <div class="sec">${L('Linked only in the Gītā','ಗೀತೆಯಲ್ಲಿ ಮಾತ್ರ ಜೋಡಿ','केवल गीता में जुड़ी','गीतायाम् एव सम्बद्धाः')}</div>${chips(gt.filter(t=>!inS.has(t.c.id)).slice(0,8))}
      ${with_.length?`<div class="sec">${L('Shared wording with this word in it','ಈ ಪದವಿರುವ ಸಮಾನ ಪದಗುಚ್ಛ','इस शब्द वाली समान शब्दावली','एतत्पदयुक्तानि समानपदानि')} (${with_.length})</div>${pairs(with_,'with',3)}`:''}
      <div class="sec">${L('Gītā verses with this word','ಈ ಪದವಿರುವ ಗೀತಾ ಶ್ಲೋಕಗಳು','इस शब्द वाले गीता श्लोक','एतत्पदयुक्ताः गीताश्लोकाः')} (${o.g.length})</div>
      ${o.g.slice(0,bn.g||5).map(r=>`<div class="v"><div class="meta"><span class="key">${bg(r)}</span>${gkc&&gkc.ref==='BG '+r?`<span class="pg2">${L('Gītā site’s anchor verse','ಗೀತಾ ತಾಣದ ಆಧಾರ ಶ್ಲೋಕ','गीता साइट का आधार श्लोक','गीताजालस्थानस्य आधारश्लोकः')}</span>`:''}</div><div class="txt${tc()}">${bold(X.gita[r])}</div></div>`).join('')}${more('g',o.g.length,5)}
      <div class="sec">${L('Bhāgavatam ślokas with this word','ಈ ಪದವಿರುವ ಭಾಗವತ ಶ್ಲೋಕಗಳು','इस शब्द वाले भागवत श्लोक','एतत्पदयुक्ताः भागवतश्लोकाः')} (${o.keys.length})</div>
      ${o.keys.slice(0,bn.s||10).map(k=>`<div class="v"><div class="meta">${link(k)}</div><div class="txt${tc()}">${mark(k,[o.c])}</div></div>`).join('')}${more('s',o.keys.length,10)}`;
  }
  h+=`<p class="hint">${L('Word forms hidden by sandhi can be missed and look-alike words counted. The list of concepts was chosen by AI (Claude).','ಸಂಧಿಯಲ್ಲಿ ಅಡಗಿದ ರೂಪಗಳು ತಪ್ಪಿಹೋಗಬಹುದು, ಒಂದೇ ರೀತಿ ಕಾಣುವ ಪದಗಳು ಸೇರಬಹುದು. ಪರಿಕಲ್ಪನೆಗಳ ಪಟ್ಟಿಯನ್ನು ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ (Claude) ಆರಿಸಿದೆ.','सन्धि में छिपे शब्द-रूप छूट सकते हैं और मिलते-जुलते शब्द गिने जा सकते हैं। अवधारणाओं की सूची कृत्रिम बुद्धि (Claude) ने चुनी है।','सन्धौ गूढानि पदरूपाणि त्यक्तानि स्युः, सदृशानि पदानि च गणितानि स्युः। विषयाणां सूची कृत्रिमबुद्ध्या (Claude) वृता।')}</p>`;
  const el=$('view-bridge'), redraw=()=>{const y=window.scrollY;bridge();window.scrollTo(0,y);};
  el.innerHTML=h;
  el.querySelectorAll('[data-bv]').forEach(b=>b.onclick=()=>{bview=b.dataset.bv;brid='';bn={};bridge();});
  el.querySelectorAll('[data-bs]').forEach(b=>b.onclick=()=>{const s=Number(b.dataset.bs);bsk=bsk===s?0:s;bn={};redraw();});
  el.querySelectorAll('[data-bc]').forEach(b=>b.onclick=()=>{brid=b.dataset.bc;bn={};bridge();window.scrollTo(0,0);});
  el.querySelectorAll('[data-more]').forEach(b=>b.onclick=()=>{const id=b.dataset.more,step=Number(b.dataset.step);bn[id]=(bn[id]||step)+20;redraw();});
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
  if(!chatLang)chatLang=L('English','Kannada','Hindi','Sanskrit');
  busy=true;msgs.push({role:'user',content:q});chat();
  try{
    const found=await find(q);
    let a;
    if(!found.length)a=L('No śloka matching this question was found in the book’s text.','ಈ ಪ್ರಶ್ನೆಗೆ ಹೊಂದುವ ಶ್ಲೋಕ ಪುಸ್ತಕದ ಪಠ್ಯದಲ್ಲಿ ಸಿಗಲಿಲ್ಲ.','इस प्रश्न से मेल खाता कोई श्लोक पुस्तक के पाठ में नहीं मिला।','अस्य प्रश्नस्य अनुरूपः श्लोकः पुस्तकपाठे न लब्धः।');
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
  const lang=chatLang||L('English','Kannada','Hindi','Sanskrit'), names={English:L('English','ಇಂಗ್ಲಿಷ್','अंग्रेज़ी','आङ्ग्लम्'),Kannada:L('Kannada','ಕನ್ನಡ','कन्नड़','कन्नडम्'),Hindi:L('Hindi','ಹಿಂದಿ','हिन्दी','हिन्दी'),Sanskrit:L('Sanskrit','ಸಂಸ್ಕೃತ','संस्कृत','संस्कृतम्')};
  const Rec=window.SpeechRecognition||window.webkitSpeechRecognition;
  $('view-chat').innerHTML=`<div class="bar2"><select id="clang">${Object.keys(LANGS).map(l=>`<option value="${l}" ${l===lang?'selected':''}>${names[l]}</option>`).join('')}</select>
    <button class="pill" id="ckey">${L('API key','API ಕೀ','API कुंजी','API कुञ्चिका')}</button><button class="pill" id="cnew">↺ ${L('New conversation','ಹೊಸ ಸಂವಾದ','नया संवाद','नूतनः संवादः')}</button></div>
    <p class="hint">${L('Answers are written by AI (Claude) from ślokas it finds in this book. They can be wrong or miss ślokas; check the cited verses. Your key is kept in this browser and sent only to api.anthropic.com.','ಈ ಪುಸ್ತಕದಲ್ಲಿ ಹುಡುಕಿದ ಶ್ಲೋಕಗಳಿಂದ ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ (Claude) ಉತ್ತರ ಬರೆಯುತ್ತದೆ. ಉತ್ತರ ತಪ್ಪಿರಬಹುದು ಅಥವಾ ಶ್ಲೋಕಗಳು ಬಿಟ್ಟುಹೋಗಿರಬಹುದು; ಉಲ್ಲೇಖಿಸಿದ ಶ್ಲೋಕಗಳನ್ನು ನೋಡಿ. ನಿಮ್ಮ ಕೀ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಯುತ್ತದೆ, api.anthropic.com ಗೆ ಮಾತ್ರ ಹೋಗುತ್ತದೆ.','उत्तर कृत्रिम बुद्धि (Claude) इस पुस्तक में खोजे श्लोकों से लिखती है। वे गलत हो सकते हैं या श्लोक छूट सकते हैं; उद्धृत श्लोक जाँचें। आपकी कुंजी इसी ब्राउज़र में रहती है और केवल api.anthropic.com को भेजी जाती है।','अस्मिन् पुस्तके अन्विष्टेभ्यः श्लोकेभ्यः कृत्रिमबुद्धिः (Claude) उत्तरं लिखति। तत् दोषयुक्तं स्यात्, श्लोकाः त्यक्ताः वा स्युः; उद्धृतान् श्लोकान् परीक्षताम्। भवतः कुञ्चिका अस्मिन् एव ब्राउज़र-मध्ये तिष्ठति, api.anthropic.com प्रति एव गच्छति।')}</p>
    ${key()?'':`<div class="empty">${L('Chat needs your Anthropic API key. Tap “API key”.','ಸಂವಾದಕ್ಕೆ ನಿಮ್ಮ Anthropic API ಕೀ ಬೇಕು. “API ಕೀ” ಒತ್ತಿ.','संवाद के लिए आपकी Anthropic API कुंजी चाहिए। “API कुंजी” दबाएँ।','संवादाय भवतः Anthropic API कुञ्चिका अपेक्षिता। “API कुञ्चिका” स्पृशतु।')}</div>`}
    <div class="msgs">${msgs.map(m=>`<div class="bubble ${m.role}">${esc(m.content).replace(/\[((?:\d+|P|M)\.\d+\.[\d-]+)\]/g,(x,k)=>byKey[k]!==undefined?'['+link(k)+']':x)}</div>`).join('')}${busy?'<div class="bubble assistant">…</div>':''}</div>
    <form class="ask" id="ask"><textarea id="cin" rows="1" placeholder="${L('Ask about the Bhāgavatam…','ಭಾಗವತದ ಬಗ್ಗೆ ಕೇಳಿ…','भागवत के बारे में पूछें…','भागवतविषये पृच्छतु…')}"></textarea>${Rec?`<button type="button" id="mic" aria-label="${L('Speak','ಮಾತನಾಡಿ','बोलें','वदतु')}">🎤</button>`:''}<button aria-label="${L('Send','ಕಳುಹಿಸಿ','भेजें','प्रेषयतु')}" ${busy?'disabled':''}>➤</button></form>`;
  $('clang').onchange=e=>chatLang=e.target.value;
  $('ckey').onclick=()=>{const v=prompt(L('Anthropic API key (leave blank to remove):','Anthropic API ಕೀ (ತೆಗೆಯಲು ಖಾಲಿ ಬಿಡಿ):','Anthropic API कुंजी (हटाने के लिए खाली छोड़ें):','Anthropic API कुञ्चिका (निष्कासयितुं रिक्तं त्यजतु):'),key());if(v===null)return;v.trim()?localStorage.setItem('bmv_api_key',v.trim()):localStorage.removeItem('bmv_api_key');chat();};
  $('cnew').onclick=()=>{if(busy)return;msgs.length=0;window.speechSynthesis&&speechSynthesis.cancel();chat();};
  $('ask').onsubmit=e=>{e.preventDefault();send($('cin').value);};
  if(Rec)$('mic').onclick=()=>{const r=new Rec();r.lang=LANGS[lang];r.onresult=e=>send(e.results[0][0].transcript,true);r.start();$('mic').classList.add('on');r.onend=()=>$('mic')&&$('mic').classList.remove('on');};
}
// ---------- Stotras: stutis and gītās for chanting ----------
let mlang=null, mean=true, zoom=Number(localStorage.getItem('bmv_zoom'))||1;
function stotras(n){
  const X=window.STOTRAS, el=$('view-stotras'), kn=B.script()==='kn';
  const name=s=>kn?s.kn:B.script()==='iast'?toIast(s.dev):B.script()==='hi'||B.script()==='dev'?s.dev:s.en;
  const s=X.list[n];
  if(!s){
    const groups=[];X.list.forEach((x,i)=>{const k=sx(x.keys[0]);let g=groups.find(g=>g.k===k);if(!g)groups.push(g={k,items:[]});g.items.push(i);});
    groups.sort((a,b)=>a.k-b.k);
    el.innerHTML=groups.map(g=>`<div class="sec">${esc(skName(g.k))}</div>${g.items.map(i=>{const x=X.list[i];
      return `<a class="st" href="#stotras/${i}"><span><b>${esc(name(x))}</b><small>${x.keys[0]}–${x.keys[x.keys.length-1].split('.')[2]} · ${x.keys.length} ${L('ślokas','ಶ್ಲೋಕ','श्लोक','श्लोकाः')}</small></span><i>›</i></a>`;}).join('')}`).join('');
    return;
  }
  mlang=localStorage.getItem('bmv_mlang:'+B.script())||(B.script()==='hi'?'hi':B.script()==='en'?'en':B.script()==='dev'&&s.keys.every(k=>(window.MEANING_FILES.sa||[]).includes(k.split('.')[0]))?'sa':'kn');
  const names={kn:'ಕನ್ನಡ',sa:'संस्कृतम्',en:'English',hi:'हिन्दी'};
  const meaning=k=>mlang==='kn'?M[byKey[k]].mkn:mlang==='sa'?(B.meaningsOf('sa',k)||{}).m:X.m[mlang][k];
  const script=B.script(), line=(dev,knText,cls)=>script==='iast'?`<div class="${cls} ia">${dev.split(' । ').map(p=>esc(toIast(p))).join(' |<br>')}</div>`
    :(script!=='kn'?`<div class="${cls}">${dev.split(' । ').map(esc).join(' ।<br>')}</div>`:'')+(script==='kn'||script==='both'?`<div class="${cls} kn">${knText.split(' । ').map(esc).join(' ।<br>')}</div>`:'');
  const have=s.keys.filter(meaning).length;
  el.innerHTML=`<a class="pill" href="#stotras">‹ ${L('All stotras','ಎಲ್ಲ ಸ್ತೋತ್ರ','सभी स्तोत्र','सर्वाणि स्तोत्राणि')}</a>
    <h3 class="bh">${esc(name(s))}<small>${s.keys[0]}–${s.keys[s.keys.length-1].split('.')[2]} · ${s.keys.length} ${L('ślokas','ಶ್ಲೋಕ','श्लोक','श्लोकाः')}</small></h3>
    <div class="bar2"><div class="seg">${Object.keys(names).map(l=>`<button data-ml="${l}" class="${mean&&l===mlang?'on':''}">${names[l]}</button>`).join('')}<button data-ml="" class="${mean?'':'on'}">${L('Śloka only','ಶ್ಲೋಕ ಮಾತ್ರ','केवल श्लोक','श्लोकमात्रम्')}</button></div>
      <div class="seg"><button data-z="-1" aria-label="${L('Smaller','ಚಿಕ್ಕದು','छोटा','लघु')}">A−</button><button data-z="1" aria-label="${L('Larger','ದೊಡ್ಡದು','बड़ा','बृहत्')}">A+</button></div></div>
    ${mean?`<p class="hint">${L('Meanings are written by AI, are not from the book and have not been checked by a scholar.','ಅರ್ಥಗಳನ್ನು ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ ಬರೆದಿದೆ; ಅವು ಪುಸ್ತಕದಲ್ಲಿಲ್ಲ, ವಿದ್ವಾಂಸರು ಪರಿಶೀಲಿಸಿಲ್ಲ.','अर्थ कृत्रिम बुद्धि ने लिखे हैं; वे पुस्तक में नहीं हैं और किसी विद्वान ने नहीं जाँचे।','अर्थाः कृत्रिमबुद्ध्या लिखिताः; ते पुस्तके न सन्ति, विदुषा न परीक्षिताः।')}${have<s.keys.length?` <b>${names[mlang]}: ${L(`not yet written for ${s.keys.length-have} of these ślokas.`,`${s.keys.length-have} ಶ್ಲೋಕಗಳಿಗೆ ಇನ್ನೂ ಬರೆದಿಲ್ಲ.`,`इनमें से ${s.keys.length-have} श्लोकों के लिए अभी नहीं लिखा गया।`,`एषु ${s.keys.length-have} श्लोकानां कृते अद्यापि न लिखितम्।`)}</b>`:''}</p>`:''}
    <div class="chant" style="--z:${zoom}">${s.keys.map(k=>{const r=M[byKey[k]], m=meaning(k);
      return `<div class="sl">${r.sp?line(r.sp,(r.kn&&r.kn.sp)||toKn(r.sp),'sp'):''}${line(r.t,r.kn.t,'ct')}<a class="ref" href="#focus/${k}">${k}</a>${mean&&m?`<p class="mn ${mlang}">${esc(m)}</p>`:''}</div>`;}).join('')}</div>
    <div class="bar2">${n>0?`<a class="pill" href="#stotras/${n-1}">‹ ${esc(name(X.list[n-1]))}</a>`:''}${n<X.list.length-1?`<a class="pill" href="#stotras/${n+1}">${esc(name(X.list[n+1]))} ›</a>`:''}</div>`;
  el.querySelectorAll('[data-ml]').forEach(b=>b.onclick=()=>{const l=b.dataset.ml;mean=!!l;if(l){mlang=l;localStorage.setItem('bmv_mlang:'+B.script(),l);}const y=window.scrollY;stotras(n);window.scrollTo(0,y);});
  el.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{zoom=Math.min(1.6,Math.max(.8,zoom+0.1*Number(b.dataset.z)));localStorage.setItem('bmv_zoom',zoom);el.querySelector('.chant').style.setProperty('--z',zoom);});
}

B.onMeanings(()=>{if(tab==='stotras'&&mlang==='sa'&&/^#stotras\//.test(location.hash)){const y=window.scrollY;stotras(Number(location.hash.split('/')[1]));window.scrollTo(0,y);}});

// ---------- routing ----------
function setTab(t){
  tab=t;
  TABS.forEach(x=>$('view-'+x).hidden=x!==t);
  document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.view===t));
  $('searchbar').hidden=t==='chat';
}
function route(){
  const h=decodeURIComponent(location.hash.slice(1)), [name,arg]=h.split('/');
  if(name==='stotras'){setTab('stotras');stotras(arg===undefined?-1:Number(arg));window.scrollTo(0,0);}
  else if(!h||TABS.includes(name)){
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
