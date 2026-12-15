const PT=PERS.T,PI=Object.fromEntries(PT.map(t=>[t.id,t])),MT=MOTI.T,MI=Object.fromEntries(MT.map(t=>[t.id,t]));
const FEM=FEM0;
let st={first:"",last:"",g:"m",job:0,pers:null,moti:null,brain:null,raw:{p:"",m:"",b:""},view:"home",demo:false,date:""};
const KEY="aideo-adequation-v2";
try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(s)st=Object.assign(st,s)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const toast=m=>{const t=$("toast");t.textContent=m;t.classList.add("on");setTimeout(()=>t.classList.remove("on"),2400)};
const P=()=>st.first||(st.demo?"Camille":"La personne");
function tx(s){const f=st.g==="f";let o=String(s).replace(/\{P\}/g,esc(P())).replace(/\{il\}/g,f?"elle":"il").replace(/\{lui\}/g,f?"elle":"lui").replace(/\{le\}/g,f?"la":"le");if(f)o=o.replace(/[A-Za-zÀ-ÿ]+/g,w=>FEM[w]||w);return o}
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const cl=v=>Math.max(0,Math.min(1,v));
const norm=s=>String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z]/g,"");

/* ---------- lecture des scores colles ---------- */
function parseScores(txt,list){
  let o;try{o=JSON.parse(txt)}catch(e){return {err:"Format non reconnu : collez le texte obtenu avec « Copier les scores »."}}
  const sc=o.scores||o;const byN=Object.fromEntries(list.map(t=>[norm(t.n),t.id]));const out={};
  for(const k in sc){const id=byN[norm(k)];const v=+sc[k];if(id&&v>=1&&v<=10)out[id]=Math.round(v)}
  const n=Object.keys(out).length;
  if(n<list.length)return {err:`${n} scores reconnus sur ${list.length}. Vérifiez que le texte vient de la bonne page.`,part:out};
  return {ok:out,name:o.nom};
}
function parseBrain(txt){const t=txt.trim();if(/^\d+$/.test(t)){const v=+t;return v>=1&&v<=10?{ok:v}:{err:"La note doit être comprise entre 1 et 10."}}
  try{const o=JSON.parse(t);const v=+(o.raisonnement??o.note);if(v>=1&&v<=10)return {ok:Math.round(v),name:o.nom}}catch(e){}
  return {err:"Collez le texte de « Copier la note » ou tapez une note de 1 à 10."}}

/* ---------- calcul de l'adequation ---------- */
const fitP=(s,dir)=>dir==="h"?cl((s-2)/6):cl((9-s)/6);
function compute(){
  const J=JOBS[st.job],ps=st.pers,ms=st.moti,b=st.brain;
  const keys=Object.entries(J.p).map(([id,dir])=>({id,dir,s:ps[id],f:fitP(ps[id],dir)}));
  const pFit=avg(keys.map(k=>k.f));
  const mk=J.m.map(id=>({id,s:ms[id],f:cl((ms[id]-2)/6)}));
  const mTop=[...MT].sort((a,b2)=>ms[b2.id]-ms[a.id]).slice(0,5);
  const offered=mTop.filter(t=>J.m.includes(t.id)).length/5;
  const mFit=.7*avg(mk.map(k=>k.f))+.3*Math.min(1,offered*1.6);
  const bFit=b>=J.r?1:cl(1-(J.r-b)*.2);
  const glob=.4*pFit+.35*mFit+.25*bFit;
  return {J,keys,pFit,mk,mTop,mFit,bFit,glob};
}
const pct=v=>Math.round(v*100);
const band=v=>v>=.75?["Adéquation forte","hi"]:v>=.55?["Adéquation intermédiaire","mid"]:["Adéquation à approfondir","lo"];

/* ---------- graphiques ---------- */
function ring(v,label,big){const r=big?70:46,c=r+12,L=2*Math.PI*r,col=v>=.75?"#26c2b7":v>=.55?"#fc8902":"#e0457b";
  return `<div class="ring${big?" big":""}"><svg viewBox="0 0 ${2*c} ${2*c}" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#eef1f3" stroke-width="${big?14:10}"/><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${col}" stroke-width="${big?14:10}" stroke-linecap="round" stroke-dasharray="${L*v} ${L}" transform="rotate(-90 ${c} ${c})"/><text x="${c}" y="${c+(big?12:7)}" text-anchor="middle" font-size="${big?36:22}" font-weight="800" font-family="Montserrat" fill="#1f262a">${pct(v)} %</text></svg><span>${label}</span></div>`}
function radarSVG(R){
  const W=560,c=W/2,r0=60,r1=200,n=PT.length,ang=i=>(-90+i*360/n)*Math.PI/180,s=st.pers;
  let g="";
  for(let k=1;k<=10;k++){const r=r0+(r1-r0)*k/10;g+=`<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#e3e6e8"/>`}
  PT.forEach((t,i)=>{const a=ang(i),key=st.job!=null&&JOBS[st.job].p[t.id];g+=`<line x1="${c+r0*Math.cos(a)}" y1="${c+r0*Math.sin(a)}" x2="${c+r1*Math.cos(a)}" y2="${c+r1*Math.sin(a)}" stroke="#d6dbde"/>`;
    if(key){const rt=r0+(r1-r0)*(key==="h"?.75:.3);g+=`<path d="M${c+(rt-8)*Math.cos(a)} ${c+(rt-8)*Math.sin(a)} L${c+(rt+8)*Math.cos(a)} ${c+(rt+8)*Math.sin(a)}" stroke="#1f262a" stroke-width="4" stroke-linecap="round" opacity=".35"/>`}
    const lr=r1+30,x=c+lr*Math.cos(a),y=c+lr*Math.sin(a),anc=Math.abs(Math.cos(a))<.2?"middle":Math.cos(a)>0?"start":"end";
    const w=t.n.split(" "),lines=w.length>2?[w.slice(0,2).join(" "),w.slice(2).join(" ")]:t.n.length>14&&w.length===2?w:[t.n];
    g+=`<text x="${x}" y="${y-(lines.length-1)*6}" text-anchor="${anc}" font-size="11.5" font-weight="${key?700:400}" fill="${key?"#1f262a":"#8a959b"}">${lines.map((l,j)=>`<tspan x="${x}" dy="${j?12:0}">${l}</tspan>`).join("")}</text>`});
  const pts=PT.map((t,i)=>{const a=ang(i),r=r0+(r1-r0)*s[t.id]/10;return [c+r*Math.cos(a),c+r*Math.sin(a)]});
  g+=`<polygon points="${pts.map(p=>p.join(",")).join(" ")}" fill="rgba(31,38,42,.07)" stroke="#5b6670" stroke-width="2" stroke-linejoin="round"/>`;
  pts.forEach((p,i)=>{const t=PT[i],k=R.keys.find(x=>x.id===t.id),col=!k?"#b8c2c7":k.f>=.6?"#26c2b7":"#fc8902";
    g+=`<circle cx="${p[0]}" cy="${p[1]}" r="11" fill="${k?col:"#fff"}" stroke="${col}" stroke-width="2.5"/><text x="${p[0]}" y="${p[1]+4}" text-anchor="middle" font-size="11" font-weight="700" fill="${k?"#fff":"#5b6670"}">${s[t.id]}</text>`});
  return `<svg viewBox="-60 -10 ${W+120} ${W+20}" class="radar" role="img" aria-label="Radar de personnalité au regard du poste">${g}</svg>`;
}
function histSVG(n,target){
  const D=[2,4,9,15,20,20,15,9,4,2],W=600,H=210,bw=W/10;let g="";
  D.forEach((d,i)=>{const h=d/20*130,x=i*bw+8,on=i+1===n;g+=`<rect x="${x}" y="${H-40-h}" width="${bw-16}" height="${h}" rx="6" fill="${on?"#fc8902":i+1>=target?"#9fded8":"#e3e7ea"}"/><text x="${x+(bw-16)/2}" y="${H-18}" text-anchor="middle" font-size="15" font-weight="${on?800:600}" fill="${on?"#fc8902":"#1f262a"}">${i+1}</text>`});
  const tx0=(target-1)*bw+2;g+=`<line x1="${tx0}" x2="${tx0}" y1="20" y2="${H-36}" stroke="#1f262a" stroke-dasharray="4 4"/><text x="${tx0+6}" y="30" font-size="12" fill="#1f262a">Niveau attendu : ${target}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="hist" role="img" aria-label="Note de raisonnement ${n} pour un niveau attendu de ${target}">${g}</svg>`;
}

/* ---------- vues ---------- */
function show(v){st.view=v;save();for(const x of ["home","prep","report"])$("v-"+x).hidden=x!==v;
  document.querySelectorAll("nav button").forEach(b=>b.setAttribute("aria-current",b.dataset.v===v));
  if(v==="prep")renderPrep();if(v==="report")renderReport();scrollTo(0,0)}
function renderPrep(){
  $("job").innerHTML=JOBS.map((j,i)=>`<option value="${i}"${i===st.job?" selected":""}>${j.n}</option>`).join("");
  $("job-d").textContent=JOBS[st.job].d;
  $("fn").value=st.first;$("ln").value=st.last;document.querySelectorAll('input[name=g]').forEach(r=>r.checked=r.value===st.g);
  $("in-p").value=st.raw.p;$("in-m").value=st.raw.m;$("in-b").value=st.raw.b;
  check();
}
function check(){
  const p=st.raw.p.trim()?parseScores(st.raw.p,PT):null,m=st.raw.m.trim()?parseScores(st.raw.m,MT):null,b=st.raw.b.trim()?parseBrain(st.raw.b):null;
  const stat=(el,r,okTxt)=>{el.className="stt "+(!r?"":r.ok?"good":"bad");el.textContent=!r?"En attente":r.ok?okTxt:r.err};
  stat($("s-p"),p,"20 traits reconnus");stat($("s-m"),m,"20 leviers reconnus");stat($("s-b"),b,b&&b.ok?"Note : "+b.ok+"/10":"");
  st.pers=p&&p.ok||null;st.moti=m&&m.ok||null;st.brain=b&&b.ok||null;
  if(!st.first&&p&&p.name&&p.name!=="Candidat"){const w=p.name.split(" ");st.first=w[0];st.last=w.slice(1).join(" ");$("fn").value=st.first;$("ln").value=st.last}
  $("gen").disabled=!(st.pers&&st.moti&&st.brain);save();
}
const needData=el=>{el.innerHTML=`<div class="empty"><h2>Le rapport apparaîtra une fois les trois résultats saisis</h2><div class="row"><button class="cta" id="e-go">Saisir les résultats</button><button class="ghost" id="e-demo">Voir un exemple</button></div></div>`;$("e-go").onclick=()=>show("prep");$("e-demo").onclick=demo};

/* ---------- rapport ---------- */
let pg=0;
const page=(sec,title,sub,body,cls="")=>{pg++;return `<section class="page ${cls}">${sec?`<div class="ph"><span class="pill">Partie ${sec}</span><h2>${title}</h2>${sub?`<p class="sub">${sub}</p>`:""}</div>`:""}${body}<footer><span>${esc(fullName())} · ${esc(JOBS[st.job].n)}</span><span>${pg}</span></footer></section>`};
const fullName=()=>[st.first,st.last].filter(Boolean).join(" ")||(st.demo?"Camille Exemple":"Candidat");
const today=()=>new Date().toLocaleDateString("fr-FR");
const lvlTxt=(t,s)=>tx(t.t[s<=4?0:s<=6?1:2]);
function renderReport(){
  const el=$("v-report");if(!(st.pers&&st.moti&&st.brain)){needData(el);return}
  const R=compute(),J=R.J;pg=0;const [bn,bc]=band(R.glob);
  const strong=R.keys.filter(k=>k.f>=.75).sort((a,b)=>b.f-a.f),dev=R.keys.filter(k=>k.f<.5).sort((a,b)=>a.f-b.f);
  let h=`<section class="page cover"><div class="cv"><div class="brand">AI<b>DEO</b></div><div><p class="kick">Rapport d'adéquation</p><h1>${esc(J.n)}</h1><p class="who">${esc(fullName())}</p><p class="date">Rapport établi le ${esc(st.date||today())}</p></div><p class="proto">Prototype de démonstration · scores non étalonnés</p></div></section>`;pg=1;
  h+=page(0,"","",`<div class="ph"><span class="pill">Synthèse</span><h2>Potentiel d'adéquation au poste</h2><p class="sub">${esc(J.n)} · ${esc(J.d)}</p></div>
   <div class="syn">${ring(R.glob,bn,true)}<div class="rings">${ring(R.pFit,"Personnalité")}${ring(R.mFit,"Motivations")}${ring(R.bFit,"Raisonnement")}</div></div>
   <p class="lead">${tx(`{P} présente une ${bn.toLowerCase()} avec le poste de ${esc(J.n.toLowerCase())}.`)} ${strong.length?`Ses principaux atouts : ${strong.slice(0,3).map(k=>PI[k.id].n.toLowerCase()).join(", ")}.`:""} ${dev.length?`Points à explorer en entretien : ${dev.slice(0,3).map(k=>PI[k.id].n.toLowerCase()).join(", ")}.`:""}</p>
   <div class="card"><h3>Comment lire ce rapport</h3><p class="note">Le potentiel global pondère la personnalité (40 %), les motivations (35 %) et le raisonnement (25 %), au regard des exigences définies pour le poste. C'est une aide à la préparation de l'entretien, pas une décision : les questions proposées en fin de rapport servent à vérifier chaque point avec des faits.</p></div>`);
  h+=page(1,"Profil de personnalité","Les 20 traits au regard du poste",`${radarSVG(R)}
   <div class="legend"><span><i style="background:#26c2b7"></i>Trait clé en adéquation</span><span><i style="background:#fc8902"></i>Trait clé à explorer</span><span><i style="background:#fff;border:2px solid #b8c2c7"></i>Trait secondaire pour ce poste</span><span><i style="background:#1f262a;opacity:.35;border-radius:2px"></i>Niveau attendu</span></div>`);
  h+=page(2,"Profil comportemental","Les traits clés du poste, thème par thème",PERS.THEMES.map(th=>{const ks=R.keys.filter(k=>th.ids.includes(k.id));if(!ks.length)return "";
    return `<div class="theme"><h3>${th.n}</h3>${ks.map(k=>{const t=PI[k.id];return `<div class="kt"><div class="lvh"><b>${t.n}</b><span class="tag ${k.f>=.6?"ok":"ko"}">${k.f>=.6?"En adéquation":"À explorer"}</span><strong>${k.s}/10</strong></div><p>${lvlTxt(t,k.s)}</p></div>`}).join("")}</div>`}).join(""));
  h+=page(3,"Points forts et points à développer","Au regard des exigences du poste",`<div class="g2 top"><div><h3 class="ok">Points forts</h3><ul class="tl">${strong.map(k=>`<li><b>${PI[k.id].n}.</b> ${PI[k.id].tal}</li>`).join("")||"<li>Aucun trait clé nettement au-dessus des attentes.</li>"}</ul></div>
   <div><h3 class="ko">Points à développer</h3><ul class="tl">${dev.map(k=>`<li><b>${PI[k.id].n}.</b> ${k.dir==="h"?PI[k.id].vl:PI[k.id].vh}</li>`).join("")||"<li>Aucun écart marqué sur les traits clés.</li>"}</ul></div></div>
   <p class="note">Un point à développer n'est pas éliminatoire : il indique un comportement qui demandera plus d'effort à la personne dans ce poste, et qu'il faut vérifier en entretien.</p>`);
  const notOff=R.mTop.filter(t=>!J.m.includes(t.id));
  h+=page(4,"Motivations",`Ce que le poste offre, face à ce qui motive ${esc(P())}`,`<div class="syn sm">${ring(R.mFit,"Adéquation des motivations")}<p>${tx(R.mFit>=.75?"Le poste répond bien aux principaux moteurs de {P}.":R.mFit>=.55?"Le poste répond en partie aux moteurs de {P}.":"Le poste répond peu aux principaux moteurs de {P} : à explorer en entretien.")}</p></div>
   <h3>Les leviers que le poste offre</h3>${R.mk.map(k=>`<div class="tb"><span>${MI[k.id].n}</span><div class="bt"><i style="width:${k.s*10}%;background:${k.f>=.6?"#26c2b7":"#fc8902"}"></i></div><b>${k.s}</b></div>`).join("")}
   <div class="g2 top" style="margin-top:20px"><div class="card"><h3 class="ok">Moteurs satisfaits par le poste</h3><ul class="tl">${R.mTop.filter(t=>J.m.includes(t.id)).map(t=>`<li><b>${t.n}</b> · ${t.d.toLowerCase()}</li>`).join("")||"<li>Aucun des 5 premiers moteurs.</li>"}</ul></div>
   <div class="card"><h3 class="ko">Moteurs peu présents dans le poste</h3><ul class="tl">${notOff.map(t=>`<li><b>${t.n}</b> · ${t.d.toLowerCase()}</li>`).join("")||"<li>Tous ses moteurs principaux sont présents.</li>"}</ul></div></div>`);
  h+=page(5,"Raisonnement","Aisance face aux problèmes nouveaux",`<div class="syn sm">${ring(R.bFit,"Adéquation du raisonnement")}<p>${tx(`{P} obtient ${st.brain}/10 pour un niveau attendu de ${J.r}/10. `)+(st.brain>=J.r?"Le niveau attendu est atteint.":st.brain>=J.r-1?"Un écart léger, compensable par l'expérience et la formation.":"Un écart à prendre en compte : prévoir un accompagnement à la prise de poste.")}</p></div>${histSVG(st.brain,J.r)}
   <p class="note">Le niveau attendu dépend de la complexité du poste. Le raisonnement ne mesure ni l'expérience, ni les connaissances métier.</p>`);
  /* entretien : comportements cles lies aux traits du poste, en priorite ceux a explorer */
  const ccs=PERS.CC.map(c=>{const ks=R.keys.filter(k=>k.id===c.x||k.id===c.y);return {c,ks,w:ks.length?avg(ks.map(k=>k.f)):2}}).filter(x=>x.ks.length).sort((a,b)=>a.w-b.w).slice(0,6);
  const s=st.pers;
  h+=page(6,"Guide d'entretien",`${ccs.length} comportements clés à vérifier`,`<p>Pour chaque comportement, posez la question, puis cochez ce que vous observez dans la réponse. Demandez des faits précis : quand, où, avec qui, et quel résultat.</p>
   <div class="toc">${ccs.map((x,i)=>`<div><b>${i+1}</b>${x.c.n}</div>`).join("")}</div>
   <div class="card" style="margin-top:20px"><h3>Échelle de notation</h3><p class="note">1 : non démontré · 2 : en partie · 3 : démontré · 4 : point fort affirmé, avec plusieurs exemples.</p></div>`);
  ccs.forEach((x,i)=>{const c=x.c,hx=s[c.x]>=6,hy=s[c.y]>=6,q=hx&&hy?0:hx?1:hy?2:3,Q=QCC[c.n];
    h+=page(7+i,c.n,`${x.w<.6?"À explorer en priorité":"À confirmer"} · ${PI[c.x].n} ${s[c.x]}/10 · ${PI[c.y].n} ${s[c.y]}/10`,`<div class="card quad"><p class="kick">Ce que suggère le profil</p><h3>${tx(c.q[q][0])}</h3><p>${tx(c.q[q][1])}</p></div>
     <div class="qbox"><p class="kick">Question</p><p class="lead">${Q[0]}</p></div>
     <div class="g2 top"><div><h3 class="ok">Indices rassurants</h3>${Q[1].map(v=>`<label class="ck"><input type="checkbox">${v}</label>`).join("")}</div><div><h3 class="ko">Signaux d'alerte</h3>${Q[2].map(v=>`<label class="ck"><input type="checkbox">${v}</label>`).join("")}</div></div>
     <div class="rate"><span>Note</span>${[1,2,3,4].map(n=>`<label><input type="radio" name="r${i}">${n}</label>`).join("")}</div>
     <div class="notes"><p class="kick">Notes</p><textarea rows="3" aria-label="Notes"></textarea></div>`)});
  const lowM=R.mk.filter(k=>k.f<.6).slice(0,2);
  if(lowM.length)h+=page(7+ccs.length,"Questions sur les motivations","Pour vérifier que le poste peut engager durablement",lowM.map(k=>`<div class="qbox"><p class="kick">${MI[k.id].n} · ${k.s}/10</p><p class="lead">${MI[k.id].q}</p><div class="g2 top"><label class="ck"><input type="checkbox">Exemple concret, énergie visible</label><label class="ck"><input type="checkbox">Réponse générale ou peu convaincue</label></div></div>`).join(""));
  h+=page(0,"","",`<div class="ph"><span class="pill">À propos</span><h2>Méthode</h2></div>
   <p>Le poste est décrit par ses traits de personnalité clés (avec le niveau attendu), les leviers de motivation qu'il offre et le niveau de raisonnement nécessaire. Chaque trait clé reçoit une note d'adéquation entre 0 et 100 % selon l'écart au niveau attendu. Les motivations combinent le niveau des leviers offerts (70 %) et la part des 5 principaux moteurs de la personne que le poste satisfait (30 %). Le raisonnement est comparé au niveau attendu.</p>
   <p>Le potentiel global pondère ces trois dimensions : 40 % pour la personnalité, 35 % pour les motivations, 25 % pour le raisonnement. Les questions d'entretien ciblent en priorité les comportements où l'écart est le plus grand.</p>
   <p><b>Limites du prototype.</b> Les profils de poste sont des exemples à ajuster avec les managers concernés. Les tests ne sont pas encore étalonnés. Ce rapport prépare un entretien structuré : la décision reste humaine, et la personne évaluée doit être informée de l'usage de ses résultats (RGPD, AI Act).</p>`);
  el.innerHTML=`<div class="rtools"></div>`+h;
}

/* ---------- demo ---------- */
function demo(){
  const r=()=>Math.max(1,Math.min(10,Math.round(5.5+(Math.random()+Math.random()+Math.random()-1.5)*4)));
  st.job=Math.floor(Math.random()*JOBS.length);
  st.raw.p=JSON.stringify({nom:"Camille Exemple",scores:Object.fromEntries(PT.map(t=>[t.n,r()]))},null,1);
  st.raw.m=JSON.stringify({nom:"Camille Exemple",scores:Object.fromEntries(MT.map(t=>[t.n,r()]))},null,1);
  st.raw.b=JSON.stringify({nom:"Camille Exemple",raisonnement:r()});
  st.first="Camille";st.last="Exemple";st.g=Math.random()<.5?"f":"m";st.demo=true;st.date=today();
  st.pers=parseScores(st.raw.p,PT).ok;st.moti=parseScores(st.raw.m,MT).ok;st.brain=parseBrain(st.raw.b).ok;save();show("report");
}

/* ---------- evenements ---------- */
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>show(b.dataset.v));
$("h-go").onclick=()=>show("prep");$("h-demo").onclick=demo;
$("job").onchange=e=>{st.job=+e.target.value;$("job-d").textContent=JOBS[st.job].d;save()};
$("fn").oninput=e=>{st.first=e.target.value.trim();st.demo=false;save()};
$("ln").oninput=e=>{st.last=e.target.value.trim();save()};
document.querySelectorAll('input[name=g]').forEach(r=>r.onchange=()=>{st.g=r.value;save()});
[["in-p","p"],["in-m","m"],["in-b","b"]].forEach(([id,k])=>$(id).oninput=e=>{st.raw[k]=e.target.value;check()});
$("gen").onclick=()=>{st.date=today();save();show("report")};
$("fill").onclick=()=>{demo();};
show(st.view||"home");
