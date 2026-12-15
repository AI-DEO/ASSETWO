const TI=Object.fromEntries(T.map(t=>[t.id,t]));
const FEM={"seul":"seule","Délégatif":"Délégatif"};
let st={first:"",last:"",g:"m",ans:[],t0:0,done:false,demo:false,view:"home",date:""};
const KEY="aideo-motivations-v2";
try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(s)st=Object.assign(st,s)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const toast=m=>{const t=$("toast");t.textContent=m;t.classList.add("on");setTimeout(()=>t.classList.remove("on"),2200)};
const P=()=>st.first||(st.demo?"Camille":"La personne");
function tx(s){
  const f=st.g==="f";let o=String(s).replace(/\{P\}/g,esc(P())).replace(/\{il\}/g,f?"elle":"il").replace(/\{le\}/g,f?"la":"le");
  if(f)o=o.replace(/[A-Za-zÀ-ÿ]+/g,w=>FEM[w]||w);
  return o;
}
const LVN=["Moteur secondaire","Moteur d'appoint","Moteur principal"];
const lvl=v=>v<=4?0:v<=6?1:2;
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const clamp=v=>Math.max(1,Math.min(10,Math.round(v)));
const W4=[2,1,-1,-2];
const share=a=>{const q=a.map(v=>v*v),s=q.reduce((x,y)=>x+y,0);const r=q.map(v=>Math.round(v/s*100));const d=100-r.reduce((x,y)=>x+y,0);r[r.indexOf(Math.max(...r))]+=d;return r};

/* ---------- calcul ---------- */
function compute(){
  const sum={},n={};T.forEach(t=>{sum[t.id]=0;n[t.id]=0});
  st.ans.forEach((a,i)=>{const p=PAIRS[i];if(!p)return;const w=W4[a.c];sum[p[0]]+=w;sum[p[2]]-=w;n[p[0]]++;n[p[2]]++});
  const sc={};T.forEach(t=>sc[t.id]=clamp(5.5+(n[t.id]?sum[t.id]/n[t.id]:0)*2.6));
  const order=[...T].sort((a,b)=>sc[b.id]-sc[a.id]||a.f-b.f);
  const actV=ACT.map(a=>avg(a.ids.map(k=>sc[k]))),actP=share(actV);
  const poleP=POLES.map((_,pi)=>ACT.reduce((x,a,i)=>x+(a.p===pi?actP[i]:0),0));
  const mgrV=MGR.map(m=>avg(m.ids.map(([k,sg])=>sg>0?sc[k]:11-sc[k]))),mgrP=share(mgrV);
  const cul=CUL.map(c=>avg(c.ids.map(k=>sc[k])));
  const stab=avg(["sec","str","equ"].map(k=>sc[k])),dyn=avg(["act","var","def"].map(k=>sc[k]));
  const tot=st.ans.reduce((x,a)=>x+a.t,0);
  return {sc,order,actV,actP,poleP,mgrV,mgrP,cul,stab,dyn,tot};
}

/* ---------- vues ---------- */
function show(v){
  st.view=v;save();
  for(const x of ["home","test","report"])$("v-"+x).hidden=x!==v;
  document.querySelectorAll("nav button").forEach(b=>b.setAttribute("aria-current",b.dataset.v===v));
  if(v==="test")renderTest();if(v==="report")renderReport();
  scrollTo(0,0);
}
const needDone=el=>{el.innerHTML=`<div class="empty"><h2>Le rapport apparaîtra à la fin du questionnaire</h2><p>${st.ans.length} réponses sur ${PAIRS.length} pour l'instant.</p><div class="row"><button class="cta" id="e-go">Aller au questionnaire</button><button class="ghost" id="e-demo">Voir un profil d'exemple</button></div></div>`;$("e-go").onclick=()=>show("test");$("e-demo").onclick=demo};

/* ---------- test ---------- */
let shownAt=0,busy=false;
function renderTest(){
  if(st.done){$("t-intro").hidden=true;$("t-run").hidden=true;$("t-end").hidden=false;return}
  $("t-end").hidden=true;
  const started=st.ans.length>0||st.t0>0;
  $("t-intro").hidden=started;$("t-run").hidden=!started;
  $("fn").value=st.first;$("ln").value=st.last;document.querySelectorAll('input[name=g]').forEach(r=>r.checked=r.value===st.g);
  if(started)drawPair();
}
function drawPair(){
  busy=false;
  const i=st.ans.length;if(i>=PAIRS.length){st.done=true;st.date=new Date().toLocaleDateString("fr-FR");save();renderTest();return}
  const p=PAIRS[i];
  $("pa").textContent=TI[p[0]].it[p[1]];$("pb").textContent=TI[p[2]].it[p[3]];
  $("qcount").textContent=(i+1)+" / "+PAIRS.length;
  $("qbar").style.width=(i/PAIRS.length*100)+"%";
  $("undo").disabled=i===0;
  const s=$("stage");s.classList.remove("out");void s.offsetWidth;s.classList.add("in");
  shownAt=performance.now();
}
function pick(c){
  if(busy||st.done||$("t-run").hidden)return;busy=true;
  st.ans.push({c,t:Math.min(Math.round(performance.now()-shownAt),30000)});save();
  const b=document.querySelector(`.scale button[data-c="${c}"]`);if(b){b.classList.add("picked");setTimeout(()=>b.classList.remove("picked"),260)}
  const s=$("stage");s.classList.remove("in");s.classList.add("out");
  setTimeout(drawPair,matchMedia("(prefers-reduced-motion: reduce)").matches?0:230);
}

/* ---------- graphiques ---------- */
function polarSVG(R){
  const W=560,c=W/2,r0=46,r1=200,n=T.length,step=360/n,ang=d=>(d-90)*Math.PI/180;
  let g="";
  for(let k=2;k<=10;k+=2){const r=r0+(r1-r0)*k/10;g+=`<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#e6eaec"/>`}
  const top3=R.order.slice(0,3).map(t=>t.id);
  T.forEach((t,i)=>{const a0=ang(i*step+1.5),a1=ang((i+1)*step-1.5),v=R.sc[t.id],r=r0+(r1-r0)*v/10,col=FAM[t.f].c,on=top3.includes(t.id);
    g+=`<path d="M${c+r0*Math.cos(a0)} ${c+r0*Math.sin(a0)} L${c+r*Math.cos(a0)} ${c+r*Math.sin(a0)} A${r} ${r} 0 0 1 ${c+r*Math.cos(a1)} ${c+r*Math.sin(a1)} L${c+r0*Math.cos(a1)} ${c+r0*Math.sin(a1)} A${r0} ${r0} 0 0 0 ${c+r0*Math.cos(a0)} ${c+r0*Math.sin(a0)}Z" fill="${col}" opacity="${on?1:.42}"/>`;
    const am=ang((i+.5)*step),lr=r1+16,x=c+lr*Math.cos(am),y=c+lr*Math.sin(am),anc=Math.abs(Math.cos(am))<.05?"middle":Math.cos(am)>0?"start":"end";
    const w=t.n.split(" "),lines=w.length>1&&t.n.length>11?[w[0],w.slice(1).join(" ")]:[t.n];
    g+=`<text x="${x}" y="${y+4-(lines.length-1)*6}" text-anchor="${anc}" font-size="12" font-weight="${on?700:500}" fill="#1f262a">${lines.map((l,j)=>`<tspan x="${x}" dy="${j?13:0}">${l}</tspan>`).join("")}</text>`;
    const rm=r0+(r-r0)/2+6;if(v>=3)g+=`<text x="${c+Math.max(rm,r0+14)*Math.cos(am)}" y="${c+Math.max(rm,r0+14)*Math.sin(am)+4}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${v}</text>`});
  g+=`<circle cx="${c}" cy="${c}" r="${r0-4}" fill="#1f262a"/><text x="${c}" y="${c+5}" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${esc(initials())}</text>`;
  return `<svg viewBox="-70 -10 ${W+140} ${W+20}" class="radar" role="img" aria-label="Les 20 leviers de motivation">${g}</svg>`;
}
function hexSVG(R){
  const c=170,r=120,n=CUL.length,ang=i=>(-90+i*360/n)*Math.PI/180,pt=(i,v)=>[c+r*v/10*Math.cos(ang(i)),c+r*v/10*Math.sin(ang(i))];
  let g="";
  for(let k=2;k<=10;k+=2)g+=`<polygon points="${CUL.map((_,i)=>pt(i,k).join(",")).join(" ")}" fill="none" stroke="#e3e7ea"/>`;
  CUL.forEach((cu,i)=>{const [x,y]=pt(i,10);g+=`<line x1="${c}" y1="${c}" x2="${x}" y2="${y}" stroke="#e3e7ea"/>`;
    const [lx,ly]=pt(i,12.2),anc=Math.abs(Math.cos(ang(i)))<.2?"middle":Math.cos(ang(i))>0?"start":"end";
    g+=`<text x="${lx}" y="${ly+4}" text-anchor="${anc}" font-size="12.5" font-weight="700" fill="#1f262a">${cu.n}</text>`});
  g+=`<polygon points="${R.cul.map((v,i)=>pt(i,v).join(",")).join(" ")}" fill="rgba(252,137,2,.22)" stroke="#fc8902" stroke-width="2.5" stroke-linejoin="round"/>`;
  R.cul.forEach((v,i)=>{const [x,y]=pt(i,v);g+=`<circle cx="${x}" cy="${y}" r="5" fill="#fc8902"/>`});
  return `<svg viewBox="-60 0 460 340" class="wheel" role="img" aria-label="Culture d'entreprise préférée">${g}</svg>`;
}
const initials=()=>((st.first||P())[0]+((st.last||"")[0]||"")).toUpperCase();
const gauge=(v,l,r)=>`<div class="gauge"><div class="gt"><i style="left:${Math.max(2,Math.min(98,v))}%"></i></div><div class="gl"><span>${l}</span><span>${r}</span></div></div>`;
const bar=(lab,pct,val,col)=>`<div class="tb"><span>${lab}</span><div class="bt"><i style="width:${pct}%;${col?`background:${col}`:""}"></i></div><b>${val}</b></div>`;

/* ---------- rapport ---------- */
let pg=0;
const page=(sec,title,sub,body,cls="")=>{pg++;return `<section class="page ${cls}">${sec?`<div class="ph"><span class="pill">Partie ${sec}</span><h2>${title}</h2>${sub?`<p class="sub">${sub}</p>`:""}</div>`:""}${body}<footer><span>${esc(fullName())} · ${esc(st.date||today())}</span><span>${pg}</span></footer></section>`};
const fullName=()=>[st.first,st.last].filter(Boolean).join(" ")||(st.demo?"Camille Exemple":"Candidat");
const today=()=>new Date().toLocaleDateString("fr-FR");
const cover=(t,s)=>`<section class="page cover"><div class="cv"><div class="brand">AI<b>DEO</b></div><div><p class="kick">${s}</p><h1>${t}</h1><p class="who">${esc(fullName())}</p><p class="date">Questionnaire complété le ${esc(st.date||today())}</p></div><p class="proto">Prototype de démonstration · scores non étalonnés</p></div></section>`;
const lev=(t,s)=>`<div class="lv"><div class="lvh"><b>${t.n}</b><span class="lvl l${lvl(s)}">${LVN[lvl(s)]}</span><strong>${s}</strong></div><div class="bt"><i style="width:${s*10}%;background:${FAM[t.f].c}"></i></div><p>${tx(t.t[lvl(s)])}</p></div>`;
function renderReport(){
  const el=$("v-report");if(!st.done){needDone(el);return}
  const R=compute(),s=R.sc;pg=0;
  const top=R.order.slice(0,3),top5=R.order.slice(0,5),low=R.order.slice(-3).reverse();
  const actO=ACT.map((a,i)=>({...a,p100:R.actP[i]})).sort((a,b)=>b.p100-a.p100);
  const mgrO=MGR.map((m,i)=>({...m,p100:R.mgrP[i]})).sort((a,b)=>b.p100-a.p100);
  const culO=CUL.map((c,i)=>({...c,v:R.cul[i]})).sort((a,b)=>b.v-a.v);
  const sd=Math.max(0,Math.min(100,50+(R.dyn-R.stab)*9));
  const sdTxt=sd<40?"{P} privilégie la stabilité : un cadre prévisible, des repères solides et un rythme régulier entretiennent son engagement.":sd>60?"{P} privilégie le dynamisme : le mouvement, la nouveauté et les défis entretiennent son engagement.":"{P} combine besoin de stabilité et goût du mouvement : un cadre clair avec des occasions de changement lui convient.";
  const alerts=T.filter(t=>s[t.id]>=9).map(t=>t.n+" : "+t.al);
  let h=cover("Profil de motivations","Rapport de motivations");pg=1;
  h+=page(0,"","",`<div class="ph"><span class="pill">Introduction</span><h2>Ce que contient ce rapport</h2></div>
   <p class="lead">Ce rapport décrit ce qui donne de l'énergie à ${esc(fullName())} au travail : les activités qui l'attirent, sa façon de travailler, le cadre qui lui convient et ce qui donne du sens à son engagement.</p>
   <p>Les motivations ne disent pas ce qu'une personne sait faire, mais ce qui l'engage dans la durée. Les scores sont relatifs : ils comparent les leviers de la personne entre eux. Un levier bas n'est pas un défaut, c'est un moteur moins puissant que les autres. Ce prototype n'est pas encore étalonné : les notes sont indicatives.</p>
   <div class="toc">${["Moteurs principaux","Aperçu du profil","Ce qui l'attire et sa façon de travailler","Cadre et sens","Ce qui l'énergise","Le manager idéal","Pour que ça marche","Culture d'entreprise","Questions d'entretien"].map((x,i)=>`<div><b>${i+1}</b>${tx(x)}</div>`).join("")}</div>`);
  h+=page(1,"Moteurs principaux","Les 20 leviers de motivation",`${polarSVG(R)}
   <div class="legend">${FAM.map(f=>`<span><i style="background:${f.c}"></i>${tx(f.n)}</span>`).join("")}</div>
   <div class="g3">${top.map((t,i)=>`<div class="tile mot" style="border-top:4px solid ${FAM[t.f].c}"><small>Moteur n°${i+1}</small><span>${t.n}</span><small>${t.d}</small></div>`).join("")}</div>`);
  h+=page(2,"Aperçu du profil","L'essentiel en une page",`
   <div class="card"><h3>Orientation</h3>${gauge(sd,"Stabilité","Dynamisme")}<p style="margin-top:10px">${tx(sdTxt)}</p></div>
   <div class="g2 top" style="margin-top:18px"><div class="card"><h3>Activités qui l'énergisent</h3>${actO.slice(0,3).map(a=>bar(a.n,a.p100*3,a.p100+" %",POLES[a.p].c)).join("")}</div>
   <div class="card"><h3>Management attendu</h3>${mgrO.slice(0,2).map(m=>`<p><b>${m.n}</b> · ${m.p100} %<br><span class="note">${m.d}</span></p>`).join("")}</div></div>
   <div class="card"><h3>Culture d'entreprise préférée</h3><p><b>${culO[0].n}</b> et <b>${culO[1].n}</b>. ${culO[0].d}</p></div>`);
  h+=page(3,tx("Ce qui l'attire"),"Les activités qui lui donnent de l'énergie",`<div class="levs">${T.filter(t=>t.f===0).sort((a,b)=>s[b.id]-s[a.id]).map(t=>lev(t,s[t.id])).join("")}</div>`);
  h+=page(4,"Sa façon de travailler et son cadre",tx("Dans quelles conditions {P} donne le meilleur"),`<h3 style="color:${FAM[1].c}">Sa façon de travailler</h3><div class="levs">${T.filter(t=>t.f===1).sort((a,b)=>s[b.id]-s[a.id]).map(t=>lev(t,s[t.id])).join("")}</div>
   <h3 style="color:${FAM[2].c};margin-top:18px">Le cadre qui lui convient</h3><div class="levs">${T.filter(t=>t.f===2).sort((a,b)=>s[b.id]-s[a.id]).map(t=>lev(t,s[t.id])).join("")}</div>`);
  h+=page(5,"Ce qui donne du sens",tx("Pourquoi {P} s'investit"),`<div class="levs">${T.filter(t=>t.f===3).sort((a,b)=>s[b.id]-s[a.id]).map(t=>lev(t,s[t.id])).join("")}</div>`);
  h+=page(6,tx("Ce qui l'énergise"),"9 activités en 3 pôles",`<div class="g3 poles">${POLES.map((p,pi)=>`<div class="pole" style="--c:${p.c}"><div class="pp">${R.poleP[pi]} %</div><h3>${p.n}</h3><p class="note">${p.d}</p>${ACT.map((a,i)=>[a,i]).filter(([a])=>a.p===pi).sort((x,y)=>R.actP[y[1]]-R.actP[x[1]]).map(([a,i])=>`<div class="ac"><div class="lvh"><b>${a.n}</b><strong>${R.actP[i]} %</strong></div><div class="bt"><i style="width:${R.actP[i]*3}%;background:${p.c}"></i></div><small>${a.d}</small></div>`).join("")}</div>`).join("")}</div>
   <p class="note">Les pourcentages répartissent 100 % d'énergie entre les 9 activités, à partir des leviers qui les composent.</p>`);
  h+=page(7,"Le manager idéal",tx("Le style de management qui motive le plus {P}"),`${mgrO.map(m=>bar(m.n,m.p100*3,m.p100+" %","#26c2b7")).join("")}
   <div class="g2 top" style="margin-top:22px">${mgrO.slice(0,2).map(m=>`<div class="card"><p class="kick">${m===mgrO[0]?"Style le plus motivant":"Style complémentaire"}</p><h3>${m.n}</h3><p>${m.d}</p><ul class="tl">${m.x.map(x=>`<li>${x}</li>`).join("")}</ul></div>`).join("")}</div>
   <p class="note">Le style le moins adapté : <b>${mgrO[5].n}</b>. ${mgrO[5].d}</p>`);
  h+=page(8,"Pour que ça marche","Conseils pour engager durablement",`<div class="g2 top"><div><h3 class="ok">Tâches à lui confier</h3><ul class="tl">${top5.map(t=>`<li>${tx(t.ok)}</li>`).join("")}</ul></div>
   <div><h3 class="ko">Situations à limiter</h3><ul class="tl">${top5.map(t=>`<li>${tx(t.ko)}</li>`).join("")}</ul></div></div>
   <div class="g2 top"><div class="card"><h3>Leviers les moins moteurs</h3><p class="note">Utiles à connaître : les activer ne suffira pas à motiver.</p><ul class="tl">${low.map(t=>`<li><b>${t.n}</b> (${s[t.id]}/10)</li>`).join("")}</ul></div>
   <div class="card"><h3>Points de vigilance</h3><ul class="tl">${(alerts.length?alerts:top.map(t=>t.n+" : "+t.al)).slice(0,4).map(a=>`<li>${a}</li>`).join("")}</ul></div></div>`);
  h+=page(9,"Culture d'entreprise",tx("L'environnement dans lequel {P} s'épanouit"),`<div class="g2 mid">${hexSVG(R)}<div>${culO.slice(0,2).map(c=>`<p class="kick">Culture recherchée</p><h3>${c.n}</h3><p>${c.d}</p>`).join("")}<p class="note">Moins attirante : <b>${culO[5].n}</b>.</p></div></div>`);
  h+=page(10,"Questions d'entretien","Pour vérifier les moteurs principaux",top5.map((t,i)=>`<div class="qq"><b>${i+1}</b><div><p class="kick">${t.n} · ${s[t.id]}/10</p><p>${t.q}</p><div class="grid2"><span>☐ Exemple concret et récent</span><span>☐ Énergie visible dans le récit</span><span>☐ Réponse générale, sans exemple</span><span>☐ Motivation contredite par les faits</span></div></div></div>`).join(""));
  h+=page(0,"","",`<div class="ph"><span class="pill">À propos</span><h2>Méthode</h2></div>
   <p>Le questionnaire présente 90 paires de situations de travail. Pour chacune, la personne indique laquelle la motiverait le plus, et à quel point (nettement ou plutôt). Chaque levier apparaît 9 fois, face à des leviers différents. Ce format comparatif limite les réponses « tout est motivant » et fait ressortir une hiérarchie.</p>
   <p>Les 20 leviers s'inspirent de travaux publics sur les motivations et les valeurs au travail (théorie de l'autodétermination, valeurs de Schwartz, ancres de carrière). Les situations et les textes sont rédigés par AIDEO et assemblés automatiquement à partir des scores.</p>
   <p><b>Limites du prototype.</b> Les scores sont relatifs à la personne et reposent sur une norme provisoire. Un étalonnage puis une validation par un psychométricien sont nécessaires avant tout usage en recrutement. Ce rapport est une aide au dialogue : la décision reste humaine.</p>`);
  el.innerHTML=`<div class="rtools"><button class="cta" id="cp-j">Copier les scores</button></div>`+h;
  $("cp-j").onclick=()=>copyScores(R);
}
async function copyScores(R){try{await navigator.clipboard.writeText(JSON.stringify({nom:fullName(),date:st.date,scores:Object.fromEntries(T.map(t=>[t.n,R.sc[t.id]]))},null,2));toast("Scores copiés : collez-les dans l'outil d'adéquation")}catch(e){toast("Copie refusée par le navigateur")}}

/* ---------- démo ---------- */
function demo(){
  const bias=Object.fromEntries(T.map(t=>[t.id,Math.random()*3-1.5]));
  st.ans=PAIRS.map(p=>{const d=bias[p[0]]-bias[p[2]]+(Math.random()-.5);return {c:d>1?0:d>0?1:d>-1?2:3,t:Math.round(1500+Math.random()*5000)}});
  st.done=true;st.demo=true;st.first="Camille";st.last="Exemple";st.g=Math.random()<.5?"f":"m";st.date=today();save();show("report");
}

/* ---------- événements ---------- */
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>show(b.dataset.v));
$("h-go").onclick=()=>{if(st.demo){st={first:"",last:"",g:"m",ans:[],t0:0,done:false,demo:false,view:"test",date:""};save()}show("test")};
$("h-demo").onclick=demo;
$("fn").oninput=e=>{st.first=e.target.value.trim();save()};
$("ln").oninput=e=>{st.last=e.target.value.trim();save()};
document.querySelectorAll('input[name=g]').forEach(r=>r.onchange=()=>{st.g=r.value;save()});
$("start").onclick=()=>{st.t0=Date.now();st.ans=[];st.done=false;st.demo=false;save();renderTest()};
document.querySelectorAll(".scale button").forEach(b=>b.onclick=()=>pick(+b.dataset.c));
$("undo").onclick=()=>{if(st.ans.length){st.ans.pop();save();drawPair()}};
$("restart").onclick=()=>{st.ans=[];st.done=false;st.t0=0;save();renderTest()};
$("see").onclick=()=>show("report");
addEventListener("keydown",e=>{if(st.view!=="test"||$("t-run").hidden||e.target.tagName==="INPUT")return;
  const k={"1":0,"2":1,"3":2,"4":3}[e.key];if(k!==undefined)pick(k)});
show(st.view||"home");
