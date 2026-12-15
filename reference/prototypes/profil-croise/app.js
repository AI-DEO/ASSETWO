const PT=PERS.T,PI=Object.fromEntries(PT.map(t=>[t.id,t])),MT=MOTI.T,MI=Object.fromEntries(MT.map(t=>[t.id,t]));
const FEM=Object.assign({},FEM0,{"privilégié":"privilégiée","engagé":"engagée","motivé":"motivée","guidé":"guidée","attiré":"attirée"});
const ADEQ="https://claude.ai/artifact/HBZytfVB4MsYrDNTiHoS6c";
const LINKS={p:"https://claude.ai/artifact/9YQSQq5WNfAGWPzKJX3576",m:"https://claude.ai/artifact/YSkzRhZLZfQaX1rNr3N5BW",b:"https://claude.ai/artifact/BAYYGPkpMj6rhWSbma6Fnp"};
const ENG={"Convaincre":["inf","rei","rel"],"Diriger":["inf","def","aut"],"Créer du lien":["rel","app"],"Écouter et soutenir":["uti","rel"],"Travailler en équipe":["col","app"],"Communiquer avec tact":["rel","eth"],
 "Imaginer":["cre","var"],"Analyser":["ana","apr"],"Anticiper":["str","ana"],"Entreprendre":["def","aut","act"],"Organiser":["str","sec"],"Finaliser":["res","rei"],
 "Garder son calme":["equ","sec"],"Résister à la pression":["act","def"],"Rebondir":["var","def"]};
const ROWS=PERS.TALROWS,LV=PERS.TLV;
const LVC=["#fc8902","#ffb45c","#26c2b7","#8fd9d3","#c9d1d5"],LVS=[1,.84,.68,.52,.38];
const LVT=["fait partie des 20 % les plus marqués","plus marqué que chez 60 % des personnes","dans la moyenne, mobilisable si besoin","moins marqué que chez 60 % des personnes","fait partie des 20 % les moins marqués"];
const Q=[{n:"Forces motrices",c:"#127f78",d:"Comportements qu'{il} réussit facilement et qui lui donnent de l'énergie : à confier en priorité."},
 {n:"Ressources mobilisables",c:"#2f6fd0",d:"Comportements qu'{il} réussit facilement mais qui l'enthousiasment peu : utiles ponctuellement, lassants s'ils deviennent le cœur du poste."},
 {n:"Leviers de progression",c:"#c46a00",d:"Comportements qui lui donnent envie mais demandent un effort : à développer avec un accompagnement."},
 {n:"Zones de vigilance",c:"#b0244f",d:"Comportements ni naturels ni stimulants : à éviter comme attente principale du poste."}];
/* icônes simples (traits) */
const IC={
 entr:'<path d="M4 20l5-9 4 5 3-4 4 8z"/><circle cx="16" cy="6" r="2"/>',
 coop:'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c0-4 3-6 6-6s6 2 6 6M10 20c0-4 3-6 6-6s6 2 6 6"/>',
 conc:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c1 1 1.5 2 1.5 3h5c0-1 .5-2 1.5-3A6 6 0 0 0 12 3z"/>',
 real:'<path d="M4 12l5 5L20 6"/>',
 tenir:'<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
 heart:'<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
 star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
 frame:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M10 10v10"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
 path:'<path d="M5 20c0-6 14-4 14-10a4 4 0 0 0-8 0"/><circle cx="5" cy="20" r="1.5"/><circle cx="11" cy="10" r="1.5"/>',
 book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
 brain:'<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h1V4zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3h-1V4z"/>',
 scale:'<path d="M12 3v18M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/>',
 check:'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>'};
const icon=(k,c="#1f262a",w=1.8)=>`<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
const ROWIC=["entr","coop","conc","real","tenir"],FAMIC=["star","gear","frame","heart"],THIC=["eye","gear","tenir"];
/* management adopté, lu dans la personnalité */
const MAD=[["con","ass",-1],["org","fia","pru"],["coo","bie","mod"],["bie","per","cur"],["amb","ene","aff"],["ima","soc","cha"]];
const DEC=["{P} décide vite et se fie à son premier jugement. {il} avance sans attendre d'avoir toutes les informations, ce qui est précieux quand il faut trancher dans l'urgence.","{P} décide vite en s'appuyant sur son intuition et sur une lecture globale de la situation. {il} gagne à vérifier les détails sur les sujets à fort enjeu.","{P} prend le temps de comparer les options avant de trancher. Ses décisions sont posées et argumentées, ce qui rassure sur les dossiers complexes.","{P} préfère réunir des garanties avant de décider. {il} limite les erreurs et gagne à se fixer des délais pour ne pas différer."];
const LRT=["{P} apprend seul, à son rythme, à partir de documents ou de recherches. Lui donner des ressources et de l'autonomie.","{P} apprend en faisant : essais, mises en situation et retours rapides lui conviennent le mieux.","{P} a besoin de comprendre le pourquoi avant d'appliquer : explications, schémas et logique d'ensemble l'aident à progresser.","{P} progresse mieux avec un accompagnement : étapes claires, exemples et un référent disponible."];
const LRDEV=["Lui proposer des ressources en libre accès (guides, modules en ligne, documentation) et des objectifs d'apprentissage qu'{il} organise {lui}-même.","Privilégier les mises en situation, le tutorat sur le terrain et les retours immédiats après chaque essai.","Commencer par le sens et la logique d'ensemble, puis illustrer par des cas ; prévoir un temps de questions.","Avancer par étapes courtes, avec des exemples, un référent identifié et des points réguliers."];
const TAGS={"Souplesse":["Autonomie","Initiative","Expérimentation"],"Coopération":["Esprit d'équipe","Décisions partagées","Entraide"],"Performance":["Objectifs chiffrés","Résultats visibles","Reconnaissance"],"Bienveillance":["Écoute","Équilibre de vie","Attention aux personnes"],"Méthode":["Règles claires","Stabilité","Processus"],"Émulation":["Défis","Rythme soutenu","Dépassement"]};

let st={tab:"syn",first:"",last:"",job:"",g:"m",raw:{p:"",m:"",b:""},pers:null,moti:null,brain:null,mode:"cross",demo:false,dp:"",dm:"",db:""};
const KEY="aideo-profil-croise-v2";
try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(s)st=Object.assign(st,s)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const P=()=>esc(st.first||"La personne");
function tx(s){const f=st.g==="f";let o=String(s).replace(/\{P\}/g,P()).replace(/\{il\}/g,f?"elle":"il").replace(/\{Il\}/g,f?"Elle":"Il").replace(/\{lui\}/g,f?"elle":"lui").replace(/\{le\}/g,f?"la":"le");
 o=o.replace(/(^|[.!?:]\s+)(il|elle)\b/g,(m,a,b)=>a+b[0].toUpperCase()+b.slice(1));if(f)o=o.replace(/[A-Za-zÀ-ÿ]+/g,w=>FEM[w]||w);return o}
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const fr=v=>String(Math.round(v*10)/10).replace(".",",");
const share=a=>{const q=a.map(v=>v*v),s=q.reduce((x,y)=>x+y,0);const r=q.map(v=>Math.round(v/s*100));const d=100-r.reduce((x,y)=>x+y,0);r[r.indexOf(Math.max(...r))]+=d;return r};
const norm=s=>String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z]/g,"");
const today=()=>new Date().toLocaleDateString("fr-FR");
function parseScores(txt,list){let o;try{o=JSON.parse(txt)}catch(e){return {err:"Format non reconnu"}}
  const sc=o.scores||o,byN=Object.fromEntries(list.map(t=>[norm(t.n),t.id])),out={};
  for(const k in sc){const id=byN[norm(k)]||(list.some(t=>t.id===k)?k:null),v=+sc[k];if(id&&v>=1&&v<=10)out[id]=Math.round(v)}
  return Object.keys(out).length===list.length?{ok:out,name:o.nom,date:o.date}:{err:Object.keys(out).length+" sur "+list.length+" reconnus"}}
const ACTN=["Approche éclair","Approche intuitive","Approche méthodique","Approche prudente"],LRNN=["Apprentissage autonome","Apprentissage par l'action","Apprentissage par la compréhension","Apprentissage guidé"];
function parseBrain(t){t=t.trim();if(/^\d+$/.test(t)&&+t>=1&&+t<=10)return {ok:{n:+t,a:-1,l:-1}};
  try{const o=JSON.parse(t),v=+(o.raisonnement??o.note);if(v>=1&&v<=10)return {ok:{n:Math.round(v),a:ACTN.indexOf(o.approche),l:LRNN.indexOf(o.apprentissage),r:o.rapidite,p:o.precision},date:o.date,name:o.nom}}catch(e){}
  return {err:"Note de 1 à 10 attendue"}}

/* ---------- calcul ---------- */
function compute(){
  const ps=st.pers,ms=st.moti;
  const tal=PERS.TAL.map(t=>{const y=avg(t.ids.map(k=>ps[k])),x=ms?avg(ENG[t.n].map(k=>ms[k])):5;
    const q=y>=5.5?(x>=5.5?0:1):(x>=5.5?2:3);return {...t,y,x,q,l:LV.findIndex(l=>y>=l[1])}});
  const X=avg(["soc","bie","con","coo"].map(k=>ps[k]))-avg(["org","pru","cur","fia"].map(k=>ps[k]));
  const Y=avg(["aff","ene","amb"].map(k=>ps[k]))-avg(["pru","mod"].map(k=>ps[k]));
  const mag=Math.hypot(X,Y),ang=(Math.atan2(X,Y)*180/Math.PI+360)%360,sty=mag<0.9?8:Math.round(ang/45)%8;
  const R={tal,sty,X,Y};
  if(ms){const mo=[...MT].sort((a,b)=>ms[b.id]-ms[a.id]);
    const actV=MOTI.ACT.map(a=>avg(a.ids.map(k=>ms[k]))),actP=share(actV);
    const mgrP=share(MOTI.MGR.map(m=>avg(m.ids.map(([k,sg])=>sg>0?ms[k]:11-ms[k]))));
    const madP=share(MAD.map(([a,b,c])=>avg([ps[a],ps[b],c===-1?11-ps.org:ps[c]])));
    const cul=MOTI.CUL.map(c=>avg(c.ids.map(k=>ms[k])));
    const stab=avg(["sec","str","equ"].map(k=>ms[k])),dyn=avg(["act","var","def"].map(k=>ms[k]));
    Object.assign(R,{mo,actP,mgrP,madP,cul,sd:Math.max(4,Math.min(96,50+(dyn-stab)*9))})}
  return R;
}

/* ---------- éléments graphiques ---------- */
function ringSVG(vals,cols,center,sub){const r=58,c=75,C=2*Math.PI*r,gap=4,tot=vals.reduce((a,b)=>a+b,0)||1;let off=0,g="";
  vals.forEach((v,i)=>{const L=C*v/tot-gap;if(L>0)g+=`<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${cols[i%cols.length]}" stroke-width="16" stroke-dasharray="${L} ${C-L}" stroke-dashoffset="${-off}" transform="rotate(-90 ${c} ${c})" stroke-linecap="butt"/>`;off+=C*v/tot});
  return `<svg viewBox="0 0 150 150" role="img" aria-label="${esc(center+" "+sub)}"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#eef1f2" stroke-width="16"/>${g}<text x="75" y="76" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="${center.length>9?13:17}" fill="#1f262a">${esc(center)}</text><text x="75" y="95" text-anchor="middle" font-size="10.5" fill="#5b6670">${esc(sub)}</text></svg>`}
let gid=0;
function big(word,id){gid++;return `<svg class="big" viewBox="0 0 900 84" preserveAspectRatio="xMinYMid meet" role="heading" aria-level="2" aria-label="${word}" id="${id}"><defs><linearGradient id="bg${gid}" x1="0" x2="1"><stop offset="0" stop-color="#fc8902"/><stop offset=".55" stop-color="#ffb45c"/><stop offset="1" stop-color="#26c2b7"/></linearGradient></defs><text x="2" y="72" fill="none" stroke="url(#bg${gid})" stroke-width="2">${word}</text></svg>`}
function wheel(si){const c=75,r=64;let g="";const cols=["#fc8902","#ff9f33","#ffb45c","#8fd9d3","#26c2b7","#1fa39a","#127f78","#c46a00"];
  for(let i=0;i<8;i++){const a0=(-112.5+i*45)*Math.PI/180,a1=a0+45*Math.PI/180;
    g+=`<path d="M${c} ${c}L${c+r*Math.cos(a0)} ${c+r*Math.sin(a0)}A${r} ${r} 0 0 1 ${c+r*Math.cos(a1)} ${c+r*Math.sin(a1)}Z" fill="${cols[i]}" opacity="${i===si?1:.22}" stroke="#fff" stroke-width="2"/>`}
  g+=`<circle cx="${c}" cy="${c}" r="22" fill="${si===8?"#1f262a":"#fff"}" stroke="#e3e7ea"/>`;return `<svg viewBox="0 0 150 150" aria-hidden="true">${g}</svg>`}
function bubbles(R){
  return `<div class="bub">${ROWS.map((rn,ri)=>`<div class="brow"><div class="rl">${icon(ROWIC[ri],"#fc8902")}${rn}</div>${R.tal.filter(t=>t.r===ri).map(t=>`<button class="bb" data-n="${esc(t.n)}" aria-label="${esc(t.n+", "+LV[t.l][0])}"><span class="bw"><i style="--s:${LVS[t.l]};background:${LVC[t.l]}"></i></span><span>${t.n}</span></button>`).join("")}</div>`).join("")}</div>`}
function grid(R){
  const cell=56,N=10,W=cell*N,occ={};let g="";
  [[5,0,0],[0,0,1],[5,5,2],[0,5,3]].forEach(([cx,cy,q])=>g+=`<rect x="${cx*cell}" y="${cy*cell}" width="${5*cell}" height="${5*cell}" fill="${Q[q].c}" opacity=".06"/>`);
  for(let i=0;i<=N;i++){const s=i===5?"#9aa5ab":"#e3e7ea",w=i===5?2:1;g+=`<line x1="${i*cell}" y1="0" x2="${i*cell}" y2="${W}" stroke="${s}" stroke-width="${w}"/><line x1="0" y1="${i*cell}" x2="${W}" y2="${i*cell}" stroke="${s}" stroke-width="${w}"/>`}
  R.tal.forEach(t=>{const cx=Math.max(1,Math.min(10,Math.round(t.x))),cy=Math.max(1,Math.min(10,Math.round(t.y)));(occ[cx+"-"+cy]=occ[cx+"-"+cy]||{cx,cy,l:[]}).l.push(t)});
  Object.values(occ).forEach(({cx,cy,l})=>{const px=(cx-.5)*cell,py=(N-cy+.5)*cell,t=l[0];
    if(l.length===1)g+=`<g class="dot" tabindex="0" role="button" data-n="${esc(t.n)}" aria-label="${esc(t.n)}"><circle cx="${px}" cy="${py}" r="20" fill="${LVC[t.l]}"/>${icon0(ROWIC[t.r],px,py)}</g>`;
    else g+=`<g class="dot" tabindex="0" role="button" data-n="${esc(l.map(x=>x.n).join("|"))}" aria-label="${esc(l.map(x=>x.n).join(", "))}"><circle cx="${px}" cy="${py}" r="20" fill="#1f262a"/><text x="${px}" y="${py+6}" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${l.length}</text></g>`});
  const ql=i=>`<button class="ql" data-q="${i}" style="--c:${Q[i].c}">${Q[i].n} <b>i</b></button>`;
  return `<div class="gw"><div class="gtop">${ql(1)}${ql(0)}</div>
   <div class="gy"><span>Réussit avec effort</span><span>Réussit facilement</span></div>
   <svg viewBox="-4 -4 ${W+8} ${W+8}" class="grid" role="img" aria-label="Grille aisance et envie des 15 comportements">${g}</svg>
   <div class="gx"><span>Risque de lassitude</span><span>S'épanouit facilement</span></div>
   <div class="gbot">${ql(3)}${ql(2)}</div></div>`}
function icon0(k,x,y){return `<g transform="translate(${x-10} ${y-10}) scale(.83)" fill="none" stroke="#1f262a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</g>`}
function bar(lbl,v,col,sub){return `<div class="bar"><div class="h"><span>${lbl}</span><span>${v} %</span></div><div class="t"><i style="width:${Math.min(100,v*2)}%;background:${col}"></i></div>${sub?`<small>${sub}</small>`:""}</div>`}

/* ---------- page ---------- */
function render(){
  const ok=!!st.pers;$("prof").hidden=!ok;$("empty").hidden=ok;
  const name=[st.first,st.last].filter(Boolean).join(" ");
  $("nm").textContent=name||"Profil candidat";$("jb").textContent=st.job||"Fonction non renseignée";
  $("av").textContent=(name?name.split(" ").map(w=>w[0]).join("").slice(0,2):"?").toUpperCase();
  const n=[st.pers,st.moti,st.brain].filter(Boolean).length;$("nb").textContent=n+" évaluation"+(n>1?"s":"")+" sur 3";
  $("snav").innerHTML=ok?[["s-syn","Synthèse","#1f262a"],["s-pro","Profil","#fc8902"],st.moti&&["s-mot","Moteurs","#ffb45c"],st.brain&&["s-log","Logique","#26c2b7"]].filter(Boolean).map(([h,l,c])=>`<a href="#${h}" style="--c:${c}"><i></i>${l}</a>`).join(""):"";
  if(!ok)return;
  const R=compute(),ps=st.pers,ms=st.moti,B=st.brain;
  const sty=PERS.STY[R.sty];
  const famV=PERS.FAM.map((_,fi)=>avg(PT.filter(t=>t.f===fi).map(t=>ps[t.id])));
  let h=`<nav class="tabs" aria-label="Onglets"><button data-t="syn" ${st.tab!=="rep"?'aria-current="page"':""}>Synthèse</button><button data-t="rep" ${st.tab==="rep"?'aria-current="page"':""}>Mes rapports</button></nav>`;
  if(st.tab==="rep"){$("prof").innerHTML=h+reports();bindTabs();return}
  /* synthèse */
  const rp=ringSVG(famV,["#fc8902","#ffb45c","#26c2b7","#8fd9d3","#1f262a"],tx(sty.n),"Style");
  const rm=ms?ringSVG(MOTI.FAM.map((_,fi)=>avg(MT.filter(t=>t.f===fi).map(t=>ms[t.id]))),["#fc8902","#26c2b7","#ffb45c","#1f262a"],R.mo[0].n,"Moteur n° 1"):ringSVG([1],["#e3e7ea"],"À faire","Motivations");
  const rb=B?ringSVG([B.n,10-B.n],["#26c2b7","#eef1f2"],B.n+" / 10","Potentiel"):ringSVG([1],["#e3e7ea"],"À faire","Raisonnement");
  h+=`<section class="card" id="s-syn"><div class="chd"><div><h2 class="ch">Synthèse du profil</h2><p class="note">Cliquez sur un anneau pour aller à la partie correspondante.</p></div>${n===3?`<span class="done">${icon("check","#127f78")} Évaluations terminées</span>`:`<span class="pill or">${3-n} évaluation${3-n>1?"s":""} à compléter</span>`}</div>
   <div class="rings"><a class="ring" href="#s-pro">${rp}<h3>PERSONNALITÉ</h3><small>Comment ${st.g==="f"?"elle":"il"} agit</small><small>${esc(st.dp||today())}</small></a>
   <a class="ring" href="${ms?"#s-mot":LINKS.m}" ${ms?"":'target="_blank" rel="noopener"'}>${rm}<h3>MOTIVATIONS</h3><small>Ce qui l'anime</small><small>${ms?esc(st.dm||today()):"Passer le test"}</small></a>
   <a class="ring" href="${B?"#s-log":LINKS.b}" ${B?"":'target="_blank" rel="noopener"'}>${rb}<h3>RAISONNEMENT</h3><small>Comment ${st.g==="f"?"elle":"il"} raisonne</small><small>${B?esc(st.db||today()):"Passer le test"}</small></a></div></section>`;
  /* PROFIL */
  h+=big("PROFIL","s-pro");
  h+=`<section class="card"><div class="sty">${wheel(R.sty)}<div><p class="kick">Style personnel</p><h2 class="ch">${tx(sty.n)}</h2><div class="kw">${sty.k.map(k=>`<span>${tx(k)}</span>`).join("")}</div><p class="note" style="font-size:.95rem;color:var(--ink)">${tx(sty.p)}</p></div></div></section>`;
  h+=`<section class="card"><div class="chd"><div><h2 class="ch">Ses comportements clés</h2><p class="note">${st.mode==="pers"?"Comment s'expriment ses 15 comportements, comparés à une population de référence.":"Chaque comportement est placé selon sa facilité (personnalité) et l'envie qu'il suscite (motivations)."}</p></div>
   <div class="seg" role="group" aria-label="Vue"><button data-m="pers" aria-pressed="${st.mode==="pers"}">Personnalité</button><button data-m="cross" aria-pressed="${st.mode!=="pers"}" ${ms?"":"disabled title=\"Chargez les motivations\""}>Personnalité + Motivations</button></div></div>
   ${st.mode==="pers"||!ms?`<div class="leg">${LV.map((l,i)=>`<div><i style="background:${LVC[i]}"></i><span><b>${l[0]}</b><small>${LVT[i]}</small></span></div>`).join("")}</div>${bubbles(R)}`:grid(R)}</section>`;
  const top=[...PT].sort((a,b)=>ps[b.id]-ps[a.id]),low=[...PT].sort((a,b)=>ps[a.id]-ps[b.id]).slice(0,3);
  h+=`<section class="card"><h2 class="ch">Ses points forts</h2><p class="note">Ce que l'on remarque chez ${P()}, regroupé en trois thèmes.</p><div class="g3" style="margin-top:16px">${PERS.THEMES.map((th,i)=>{const ids=th.ids.slice().sort((a,b)=>ps[b]-ps[a]).slice(0,3);
     return `<div class="pf"><div class="ic">${icon(THIC[i],"#fc8902")}</div><h3>${th.n}</h3><ul>${ids.map(k=>`<li>${tx(PI[k].t[ps[k]<=4?0:ps[k]<=6?1:2])}</li>`).join("")}</ul></div>`}).join("")}</div>
   <h3 class="sub">Ses mots-clés</h3><div class="tags">${top.slice(0,6).map(t=>`<span>${t.n}</span>`).join("")}</div>
   <h3 class="sub">Ses pistes de progrès</h3><div class="prog">${low.map(t=>`<div><b>${t.n}</b><span>${tx(t.vl)}</span></div>`).join("")}</div></section>`;
  /* MOTEURS */
  if(ms){h+=big("MOTEURS","s-mot");
    const hi=R.mo.slice(0,3),lo=R.mo.slice(-3).reverse();
    h+=`<section class="card"><div class="g2"><div><h2 class="ch">${tx("Ce qui {le} motive le plus")}</h2><div class="g3" style="grid-template-columns:1fr;margin-top:12px">${hi.map(t=>`<div class="mc hi"><div class="ic">${icon(FAMIC[t.f],"#fc8902")}</div><h4>${t.n}</h4><p>${t.d}</p></div>`).join("")}</div></div>
     <div><h2 class="ch">${tx("Ce qui {le} motive le moins")}</h2><div class="g3" style="grid-template-columns:1fr;margin-top:12px">${lo.map(t=>`<div class="mc lo"><div class="ic">${icon(FAMIC[t.f],"#5b6670")}</div><h4>${t.n}</h4><p>${t.d}</p></div>`).join("")}</div></div></div></section>`;
    const sdT=R.sd<40?"{P} puise son énergie dans la stabilité : un cadre prévisible, des repères solides et un rythme régulier entretiennent son engagement.":R.sd>60?"{P} puise son énergie dans le mouvement : la nouveauté, la vitesse et les défis entretiennent son engagement.":"{P} combine besoin de repères et goût du mouvement : un cadre clair, ponctué d'occasions de changement, lui convient.";
    h+=`<section class="card"><h2 class="ch">Ce qui lui donne de l'énergie</h2><div class="eng" style="margin-top:12px"><div class="gauge"><div class="t"><i style="left:${R.sd}%"></i></div><div class="lab"><span>Stabilité</span><span>Mouvement</span></div></div><p style="margin:0">${tx(sdT)}</p></div>`;
    const actO=MOTI.ACT.map((a,i)=>({...a,v:R.actP[i]})).sort((a,b)=>b.v-a.v).slice(0,3);
    h+=`<h3 class="sub">Les activités qu'${st.g==="f"?"elle":"il"} privilégie</h3><div class="g3">${actO.map(a=>{const p=MOTI.POLES[a.p];return `<div class="act" style="--c:${p.c}"><span class="pole">${p.n}</span><div class="pc">${a.v} %</div><h4>${a.n}</h4><p>${a.d}</p></div>`}).join("")}</div>`;
    const culO=MOTI.CUL.map((c,i)=>({...c,v:R.cul[i]})).sort((a,b)=>b.v-a.v);
    h+=`<h3 class="sub">L'environnement qui lui convient</h3><div class="tags or">${culO.slice(0,3).flatMap(c=>TAGS[c.n]||[]).map(t=>`<span>${t}</span>`).join("")}</div></section>`;
    const mgS=MOTI.MGR.map((m,i)=>({...m,v:R.mgrP[i]})).sort((a,b)=>b.v-a.v),mgA=MOTI.MGR.map((m,i)=>({...m,v:R.madP[i]})).sort((a,b)=>b.v-a.v);
    h+=`<section class="card"><h2 class="ch">Management</h2><p class="note">Le style qu'${st.g==="f"?"elle":"il"} adopte naturellement avec une équipe, et celui qu'${st.g==="f"?"elle":"il"} attend de son responsable.</p><div class="g2" style="margin-top:14px">
      <div class="mg"><p class="kick">Style adopté</p><h4>${mgA[0].n}</h4>${mgA.slice(0,2).map((m,i)=>bar(m.n,m.v,i?"#ffb45c":"#fc8902",m.d)).join("")}</div>
      <div class="mg"><p class="kick">Style attendu</p><h4>${mgS[0].n}</h4>${mgS.slice(0,2).map((m,i)=>bar(m.n,m.v,i?"#8fd9d3":"#26c2b7",m.d)).join("")}</div></div></section>`;
    h+=`<section class="card"><h2 class="ch">Culture d'organisation</h2><p class="note">${tx(`{P} s'épanouit dans une culture de type <b>${culO[0].n.toLowerCase()}</b> : ${culO[0].d.charAt(0).toLowerCase()+culO[0].d.slice(1)} La culture <b>${culO[1].n.toLowerCase()}</b> lui convient aussi.`)}</p>
      <div class="cul" style="margin-top:10px">${culO.map((c,i)=>{const v=Math.round(c.v*10);return `<div class="bar"><div class="h"><span>${c.n}</span><span class="note">${i<2?"privilégiée":i>3?"secondaire":"compatible"}</span></div><div class="t"><i style="width:${v}%;background:${i<2?"#fc8902":i>3?"#c9d1d5":"#26c2b7"}"></i></div></div>`}).join("")}</div></section>`}
  /* LOGIQUE */
  if(B){h+=big("LOGIQUE","s-log");
    const task=B.n>=8?["Complexes et nouvelles","Les situations inédites, ambiguës ou très techniques, où il faut construire sa propre méthode."]:B.n>=4?["Variées, de complexité moyenne","Des tâches qui mêlent routine et nouveauté, avec des repères existants à adapter."]:["Concrètes et bien cadrées","Des tâches dont la méthode est connue, avec des consignes claires et des exemples."];
    const pot=[2,4,9,15,20,20,15,9,4,2];
    h+=`<section class="card"><h2 class="ch">Sa façon de raisonner</h2><p class="note">Potentiel de raisonnement ${B.n}/10, situé sur la répartition de la population de référence.</p>
     <div class="pot" aria-hidden="true">${pot.map((v,i)=>`<i class="${i+1===B.n?"on":""}" style="height:${v*4.5}%"></i>`).join("")}</div>
     <div class="g3" style="margin-top:18px">
      <div class="lg"><div class="ic">${icon("target","#127f78")}</div><p class="kick">Tâches privilégiées</p><span class="v">${task[0]}</span><p>${task[1]}</p></div>
      <div class="lg"><div class="ic">${icon("scale","#127f78")}</div><p class="kick">Prise de décision</p><span class="v">${B.a>=0?ACTN[B.a]:"Non renseignée"}</span><p>${B.a>=0?tx(DEC[B.a]):"Recollez la sortie complète de « Copier la note » du test de raisonnement pour l'afficher."}</p></div>
      <div class="lg"><div class="ic">${icon("book","#127f78")}</div><p class="kick">Style d'apprentissage</p><span class="v">${B.l>=0?LRNN[B.l]:"Non renseigné"}</span><p>${B.l>=0?tx(LRT[B.l]):"Recollez la sortie complète de « Copier la note » du test de raisonnement pour l'afficher."}</p></div></div>
     ${B.l>=0?`<h3 class="sub">Comment l'aider à développer ses compétences</h3><p>${tx(LRDEV[B.l])}</p>`:""}</section>`}
  h+=`<section class="next"><div><h2>Et maintenant ?</h2><p>Comparez ce profil aux exigences d'un poste et obtenez un guide d'entretien sur mesure.</p></div><a href="${ADEQ}" target="_blank" rel="noopener">Rapport d'adéquation</a></section>`;
  h+=`<p class="note" style="text-align:center">Prototype AIDEO, normes provisoires. Un profil éclaire un entretien, il ne remplace pas le jugement de la personne qui recrute.</p>`;
  $("prof").innerHTML=h;bindTabs();
  $("prof").querySelectorAll(".seg button").forEach(b=>b.onclick=()=>{st.mode=b.dataset.m;save();render();document.querySelector(".seg").scrollIntoView({block:"center"})});
  $("prof").querySelectorAll(".dot,.bb").forEach(d=>{const go=()=>openPop(d.dataset.n.split("|").map(n=>talHTML(R.tal.find(x=>x.n===n))).join(""),d);
    d.addEventListener("click",go);if(d.tagName==="g")d.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go()}})});
  $("prof").querySelectorAll(".ql").forEach(b=>b.onclick=()=>{const q=Q[+b.dataset.q];const l=R.tal.filter(t=>t.q===+b.dataset.q).map(t=>t.n);
    openPop(`<div class="pi"><h3 style="color:${q.c}">${q.n}</h3><p>${tx(q.d)}</p><p><b>Comportements dans cette zone :</b> ${l.length?l.join(", "):"aucun"}.</p></div>`,b)});
}
function bindTabs(){$("prof").querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>{st.tab=b.dataset.t;save();render();$("main").scrollIntoView()})}
const REPS=[["Analyse de personnalité",LINKS.p+"#rapport",11,"Style, radar des 20 traits, synthèse, analyse en 3 thèmes, traits détaillés, carte des 15 talents, points d'alerte.","p","eye"],
 ["Comportements clés",LINKS.p+"#comportements",14,"12 comportements clés, chacun lu à partir de deux traits croisés, avec ses atouts et ses risques.","p","frame"],
 ["Rapport de motivations",LINKS.m+"#rapport",13,"Moteurs principaux, leviers détaillés, activités, style de management, tâches à confier, culture, questions d'entretien.","m","star"],
 ["Rapport de raisonnement",LINKS.b+"#rapport",10,"Potentiel sur 10, conditions de passation, façon d'agir, prise de décision, style d'apprentissage, corrigé.","b","brain"],
 ["Rapport d'adéquation",ADEQ+"#rapport",16,"Comparaison avec un poste, points forts et points à développer, guide d'entretien avec grilles de notation.","a","target"]];
function reports(){const has={p:!!st.pers,m:!!st.moti,b:!!st.brain,a:!!(st.pers&&st.moti&&st.brain)};
  return `<section class="card"><h2 class="ch">Mes rapports</h2><p class="note">Cinq rapports séparés, présentés page par page au format A4. Chaque rapport s'ouvre dans sa page et se télécharge en PDF avec le bouton « Télécharger le PDF A4 ».</p>
  <div class="reps">${REPS.map(([n,u,pg,d,k,ic])=>`<a class="rep" href="${u}" target="_blank" rel="noopener"><div class="rc">${icon(ic,"#fff")}<small>${pg} pages · A4</small></div><div><h3>${n}</h3><p class="note">${d}</p><span class="${has[k]?"ok":"todo"}">${has[k]?"Ouvrir le rapport":"Test à passer, ou voir l'exemple"}</span></div></a>`).join("")}</div></section>`}
function talHTML(t){const q=Q[t.q],ms=st.moti;
  return `<div class="pi"><h3>${t.n}</h3><div class="sc2"><span style="background:${LVC[t.l]}33">${LV[t.l][0]} · Aisance ${fr(t.y)}/10</span>${ms?`<span style="background:#e3f7f5;color:#127f78">Envie ${fr(t.x)}/10</span>`:""}</div>
   ${ms?`<p style="color:${q.c};font-weight:700">${q.n}</p>`:""}<p>${tx(st.mode==="pers"||!ms?"{P} "+LVT[t.l]+" sur ce comportement.":"{P} est particulièrement à l'aise pour :")}</p><ul>${t.ids.map(k=>`<li>${PI[k].tal}</li>`).join("")}</ul>
   ${ms?`<p class="note" style="margin-top:10px">Ce qui nourrit l'envie : ${ENG[t.n].map(k=>`${MI[k].n} ${ms[k]}/10`).join(", ")}</p>`:""}</div>`}
let lastF=null;
function openPop(html,from){lastF=from;const p=$("pop");p.innerHTML=`<button class="x" aria-label="Fermer">×</button>`+html;p.hidden=false;$("veil").hidden=false;p.querySelector(".x").onclick=closePop;p.querySelector(".x").focus()}
function closePop(){$("pop").hidden=true;$("veil").hidden=true;if(lastF)lastF.focus()}
$("veil").onclick=closePop;document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("pop").hidden)closePop()});
function check(){
  const p=st.raw.p.trim()?parseScores(st.raw.p,PT):null,m=st.raw.m.trim()?parseScores(st.raw.m,MT):null,b=st.raw.b.trim()?parseBrain(st.raw.b):null;
  const s=(id,r,ok)=>{const el=$(id);el.className="stt "+(!r?"":r.ok?"good":"bad");el.textContent=!r?"":r.ok?ok:r.err};
  s("s-p",p,"OK");s("s-m",m,"OK");s("s-b",b,"OK");
  st.pers=p&&p.ok||null;st.moti=m&&m.ok||null;st.brain=b&&b.ok||null;
  st.dp=p&&p.date||st.dp;st.dm=m&&m.date||st.dm;st.db=b&&b.date||st.db;
  const nm=(p&&p.name)||(m&&m.name);
  if(nm&&!st.first&&nm!=="Candidat"){const w=nm.split(" ");st.first=w[0];st.last=w.slice(1).join(" ");$("fn").value=st.first;$("ln").value=st.last}
  save();render();
}
function demo(){let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const r=()=>Math.max(1,Math.min(10,Math.round(5.5+(rnd()+rnd()+rnd()-1.5)*4.2)));
  const d=today();
  st.raw.p=JSON.stringify({nom:"Camille Exemple",date:d,scores:Object.fromEntries(PT.map(t=>[t.n,r()]))});
  st.raw.m=JSON.stringify({nom:"Camille Exemple",date:d,scores:Object.fromEntries(MT.map(t=>[t.n,r()]))});
  st.raw.b=JSON.stringify({nom:"Camille Exemple",date:d,raisonnement:7,approche:ACTN[2],apprentissage:LRNN[1],rapidite:6,precision:8});
  st.first="Camille";st.last="Exemple";st.job="Chargée d'accueil, mairie";st.g="f";st.demo=true;st.mode="cross";
  fill();check();$("prep").open=false;$("prof").scrollIntoView({behavior:"smooth"})}
function fill(){$("fn").value=st.first;$("ln").value=st.last;$("fj").value=st.job;$("in-p").value=st.raw.p;$("in-m").value=st.raw.m;$("in-b").value=st.raw.b;
  document.querySelectorAll('input[name=g]').forEach(x=>x.checked=x.value===st.g)}
fill();
document.querySelectorAll('input[name=g]').forEach(x=>x.onchange=()=>{st.g=x.value;save();render()});
$("fn").oninput=e=>{st.first=e.target.value.trim();save();render()};$("ln").oninput=e=>{st.last=e.target.value.trim();save();render()};$("fj").oninput=e=>{st.job=e.target.value.trim();save();render()};
[["in-p","p"],["in-m","m"],["in-b","b"]].forEach(([id,k])=>$(id).oninput=e=>{st.raw[k]=e.target.value;check()});
$("h-demo").onclick=demo;$("e-demo").onclick=demo;
$("prep").open=!st.pers;
/* bandeau : polygones gris */
(()=>{let s=3;const rn=()=>(s=(s*16807)%2147483647)/2147483647;let g="";
  for(let i=0;i<46;i++){const x=rn()*1400,y=rn()*170,w=60+rn()*160,sh=["#dde2e5","#e4e8ea","#d5dbde","#eceff1","#cfd6da"][i%5];
    g+=`<polygon points="${x},${y} ${x+w},${y+rn()*60-30} ${x+w*rn()},${y+w*.7}" fill="${sh}" opacity="${.5+rn()*.5}"/>`}
  g+=`<polygon points="1180,0 1400,0 1400,170 1290,170" fill="#fc8902" opacity=".14"/><polygon points="1250,0 1400,0 1400,120" fill="#26c2b7" opacity=".16"/>`;
  $("bannersvg").innerHTML=g})();
check();
