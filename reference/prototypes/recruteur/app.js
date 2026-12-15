const PT=PERS.T,PI=Object.fromEntries(PT.map(t=>[t.id,t])),MT=MOTI.T,MI=Object.fromEntries(MT.map(t=>[t.id,t]));
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const cl=v=>Math.max(0,Math.min(1,v));
const pct=v=>Math.round(v*100);
const fr=v=>String(Math.round(v*10)/10).replace(".",",");
const toast=m=>{const t=$("toast");t.textContent=m;t.classList.add("on");setTimeout(()=>t.classList.remove("on"),2600)};
const LINKS={p:"https://claude.ai/artifact/9YQSQq5WNfAGWPzKJX3576",m:"https://claude.ai/artifact/YSkzRhZLZfQaX1rNr3N5BW",b:"https://claude.ai/artifact/BAYYGPkpMj6rhWSbma6Fnp",a:"https://claude.ai/artifact/HBZytfVB4MsYrDNTiHoS6c",x:"https://claude.ai/artifact/6ydGHe7QiUFPV7fu3xtVEG"};
const AVC=["#fc8902","#26c2b7","#1f262a","#c46a00","#127f78","#5b6670"];

/* ---------- candidats fictifs ---------- */
const PEOPLE=[["Camille","Martin","f","Chargée d'accueil, office de tourisme"],["Julien","Bernard","m","Technico-commercial"],["Sarah","Dubois","f","Assistante de gestion"],["Thomas","Petit","m","Chef de chantier"],["Inès","Moreau","f","Formatrice indépendante"],["Lucas","Laurent","m","Agent administratif"],["Manon","Girard","f","Conseillère clientèle"],["Hugo","Roux","m","Responsable d'agence"],["Léa","Fournier","f","Secrétaire médicale"],["Nathan","Mercier","m","Animateur jeunesse"],["Chloé","Blanc","f","Commerciale sédentaire"],["Karim","Benali","m","Agent d'entretien, encadrant"]];
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function genCands(){seed=11;return PEOPLE.map(([f,l,g,job],i)=>{const J=JOBS[i%5];
  const p={},m={};PT.forEach(t=>{let v=5.5+(rnd()+rnd()+rnd()-1.5)*4;if(J.p[t.id]==="h")v+=rnd()*3.2-.6;p[t.id]=Math.max(1,Math.min(10,Math.round(v)))});
  MT.forEach(t=>{let v=5.5+(rnd()+rnd()+rnd()-1.5)*4;if(J.m.includes(t.id))v+=rnd()*3-.5;m[t.id]=Math.max(1,Math.min(10,Math.round(v)))});
  const b=Math.max(1,Math.min(10,Math.round(J.r+rnd()*5-2)));
  const d=new Date();d.setDate(d.getDate()-Math.round(rnd()*20));
  return {id:"c"+i,first:f,last:l,g,job,p,m,b:i===9?null:b,mDone:i!==11,added:d.toLocaleDateString("fr-FR"),ts:+d}})}
const CANDS=genCands(),CI=Object.fromEntries(CANDS.map(c=>[c.id,c]));

/* ---------- calcul ---------- */
const fitP=(s,dir)=>dir==="h"?cl((s-2)/6):cl((9-s)/6);
const memo={};
function score(J,c){const k=J.n+"|"+c.id+"|"+JSON.stringify(J.p)+J.m.join()+J.r;if(memo[k])return memo[k];
  const keys=Object.entries(J.p).map(([id,dir])=>({id,dir,s:c.p[id],f:fitP(c.p[id],dir)}));
  const pFit=avg(keys.map(x=>x.f));let mFit=null,bFit=null,mTop=[];
  if(c.mDone){mTop=[...MT].sort((a,b)=>c.m[b.id]-c.m[a.id]).slice(0,5);const off=mTop.filter(t=>J.m.includes(t.id)).length/5;
    mFit=.7*avg(J.m.map(id=>cl((c.m[id]-2)/6)))+.3*Math.min(1,off*1.6)}
  if(c.b)bFit=c.b>=J.r?1:cl(1-(J.r-c.b)*.2);
  const parts=[[pFit,.4],[mFit,.35],[bFit,.25]].filter(x=>x[0]!=null),glob=parts.reduce((s,x)=>s+x[0]*x[1],0)/parts.reduce((s,x)=>s+x[1],0);
  const ccs=PERS.CC.map(cc=>{const ks=keys.filter(x=>x.id===cc.x||x.id===cc.y);return {cc,ks,w:ks.length?avg(ks.map(x=>x.f)):2}});
  return memo[k]={keys,pFit,mFit,bFit,glob,mTop,inc:!c.mDone||!c.b,ccs}}
const col=v=>v>=.75?"#127f78":v>=.55?"#c46a00":"#b0244f";
function styleOf(c){const ps=c.p;const X=avg(["soc","bie","con","coo"].map(k=>ps[k]))-avg(["org","pru","cur","fia"].map(k=>ps[k]));
  const Y=avg(["aff","ene","amb"].map(k=>ps[k]))-avg(["pru","mod"].map(k=>ps[k]));const mag=Math.hypot(X,Y),ang=(Math.atan2(X,Y)*180/Math.PI+360)%360;return PERS.STY[mag<0.9?8:Math.round(ang/45)%8]}
function tx(s,c){const f=c.g==="f";let o=String(s).replace(/\{P\}/g,esc(c.first)).replace(/\{il\}/g,f?"elle":"il").replace(/\{lui\}/g,f?"elle":"lui").replace(/\{le\}/g,f?"la":"le");if(f)o=o.replace(/[A-Za-zÀ-ÿ]+/g,w=>FEM0[w]||w);return o}

/* ---------- état ---------- */
const KEY="aideo-recruteur-v1";
function fresh(){const camp={};JOBS.forEach((J,ji)=>{const items={};const cols=["Invités","À trier","Entretien RH","Entretien manager","Embauche"];
   const ids=CANDS.map(c=>c.id).filter((_,i)=>(i+ji)%5<3||i%5===ji);
   ids.forEach((id,k)=>{const c=CI[id],s=score(J,c);const colI=s.inc?0:s.glob>=.78&&k%3===0?3:s.glob>=.7&&k%2===0?2:1;
     items[id]={col:colI,rej:false,rev:colI>=2?[{who:"Responsable RH",stars:s.glob>=.75?4:3,txt:"Bon premier échange téléphonique, à voir en entretien."}]:[]}});
   camp[ji]={cols,items}});return {view:"jobs",job:0,camp,jobs:JOBS.map(j=>({...j})),sort:"glob",f:{done:false,min:0,stars:0,cc:""},tab:"act",sel:[]}}
let st=fresh();
try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(s&&s.camp&&s.jobs)st=Object.assign(fresh(),s,{sel:[]})}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(Object.assign({},st,{sel:[]})))}catch(e){}};

/* ---------- vues ---------- */
function show(v){st.view=v;save();render();scrollTo(0,0)}
function render(){document.querySelectorAll(".top nav button").forEach(b=>b.setAttribute("aria-current",b.dataset.v===st.view||(st.view==="camp"&&b.dataset.v==="jobs")));
  ({jobs:vJobs,camp:vCamp,pool:vPool})[st.view]();bulk()}
const initials=c=>(c.first[0]+c.last[0]).toUpperCase();
const avatar=c=>`<span class="av" style="background:${AVC[(+c.id.slice(1))%AVC.length]}">${initials(c)}</span>`;
function starsOf(it){const r=it.rev.filter(x=>x.stars);return r.length?avg(r.map(x=>x.stars)):0}
const starTxt=v=>v?"★".repeat(Math.round(v))+"☆".repeat(5-Math.round(v)):"";

function vJobs(){const h=st.jobs.map((J,ji)=>{const C=st.camp[ji],it=Object.entries(C.items).filter(([,x])=>!x.rej);
   const counts=C.cols.map((_,i)=>it.filter(([,x])=>x.col===i).length),best=it.map(([id])=>score(J,CI[id]).glob).sort((a,b)=>b-a)[0]||0;
   const cc=["#c9d1d5","#8fd9d3","#26c2b7","#127f78","#fc8902"];
   return `<button class="job" data-j="${ji}"><div><p class="kick">Campagne active</p><h3>${esc(J.n)}</h3><p class="note">${esc(J.d)}</p></div>
    <div class="pipe" aria-hidden="true">${counts.map((n,i)=>`<i style="flex:${n||.0001};background:${cc[Math.min(i,4)]}"></i>`).join("")}</div>
    <div class="jst"><span><b>${it.length}</b>candidats</span><span><b>${counts.slice(2).reduce((a,b)=>a+b,0)}</b>en entretien</span><span><b style="color:${col(best)}">${pct(best)} %</b>meilleure adéquation</span></div>
    <div class="chips">${Object.keys(J.p).slice(0,4).map(id=>`<span class="o">${PI[id].n}</span>`).join("")}</div></button>`}).join("");
  $("main").innerHTML=`<div class="hd"><div><h1>Mes postes</h1><p class="note">Une campagne par poste. Les candidats sont classés selon leur adéquation au modèle du poste.</p></div><button class="btn" id="newjob">Nouveau poste</button></div><div class="jobs">${h}</div>
   <p class="note" style="margin-top:18px">Démonstration : 12 candidats fictifs, scores générés. Rien n'est envoyé.</p>`;
  $("main").querySelectorAll(".job").forEach(b=>b.onclick=()=>{st.job=+b.dataset.j;st.tab="act";st.sel=[];show("camp")});
  $("newjob").onclick=newJob}

function filtered(J,C,rej){const f=st.f;return Object.entries(C.items).filter(([,x])=>x.rej===rej).map(([id,x])=>({c:CI[id],x,s:score(J,CI[id]),r:starsOf(x)}))
  .filter(o=>(!f.done||!o.s.inc)&&pct(o.s.glob)>=f.min&&o.r>=f.stars&&(!f.cc||(()=>{const z=o.s.ccs.find(q=>q.cc.n===f.cc);return z&&z.w>=.6})()))
  .sort((a,b)=>st.sort==="glob"?(a.s.inc-b.s.inc)||b.s.glob-a.s.glob:st.sort==="date"?b.c.ts-a.c.ts:st.sort==="stars"?b.r-a.r:a.c.last.localeCompare(b.c.last))}
function card(o){const {c,s,x,r}=o,sel=st.sel.includes(c.id);
  const bars=[["Personnalité",s.pFit],["Motivations",s.mFit],["Raisonnement",s.bFit]].map(([n,v])=>`<b>${n}</b><span class="t">${v==null?"":`<i style="width:${pct(v)}%;background:${col(v)}"></i>`}</span><span>${v==null?"à faire":pct(v)+" %"}</span>`).join("");
  return `<article class="cd${sel?" sel":""}" draggable="true" data-id="${c.id}" tabindex="0" aria-label="${esc(c.first+" "+c.last)}, adéquation ${pct(s.glob)} %">
   <input type="checkbox" class="ck" data-id="${c.id}" ${sel?"checked":""} aria-label="Sélectionner ${esc(c.first)}">
   <div class="ct">${avatar(c)}<div><h4>${esc(c.first+" "+c.last)}</h4><small>${esc(c.job)}</small></div><span class="sc" style="color:${col(s.glob)}" title="${s.inc?"Score partiel, tests en cours":"Adéquation globale"}">${pct(s.glob)} %${s.inc?"*":""}</span></div>
   <div class="mini">${bars}</div>
   <div class="cf"><span>${s.inc?'<span class="tag inc">Tests en cours</span>':"Ajouté le "+c.added}</span><span class="stars" title="${r?fr(r)+" sur 5":"Pas encore noté"}">${starTxt(r)}</span></div></article>`}
function vCamp(){const ji=st.job,J=st.jobs[ji],C=st.camp[ji];const act=filtered(J,C,false),rej=filtered(J,C,true);
  const ccOpt=PERS.CC.map(cc=>`<option ${st.f.cc===cc.n?"selected":""}>${cc.n}</option>`).join("");
  let h=`<div class="hd"><div><button class="btn g sm" id="back">← Mes postes</button><h1 style="margin-top:10px">${esc(J.n)}</h1><p class="note">${esc(J.d)}</p></div>
   <div class="acts"><button class="btn g" id="link">Copier le lien de candidature</button><button class="btn g" id="addc">Ajouter des candidats</button><button class="btn d" id="exp">Exporter</button></div></div>
   <section class="model"><div><p class="kick">Personnalité attendue</p><div class="chips" style="margin-top:6px">${Object.entries(J.p).map(([id,d])=>`<span class="o">${PI[id].n}${d==="l"?" (modérée)":""}</span>`).join("")}</div></div>
    <div><p class="kick">Ce que le poste offre</p><div class="chips" style="margin-top:6px">${J.m.map(id=>`<span class="t">${MI[id].n}</span>`).join("")}</div></div>
    <div><p class="kick">Raisonnement attendu</p><p style="margin:6px 0 0;font:800 1.3rem Montserrat">${J.r}/10</p><p class="note">Pondération : personnalité 40 %, motivations 35 %, raisonnement 25 %</p></div>
    <button class="btn g sm" id="editm">Modifier le modèle</button></section>
   <div class="bar0"><label>Trier par <select id="sort"><option value="glob">Adéquation globale</option><option value="date">Date d'ajout</option><option value="stars">Note des recruteurs</option><option value="name">Nom</option></select></label>
    <label><input type="checkbox" id="fdone" ${st.f.done?"checked":""}> Tests terminés</label>
    <label>Adéquation min. <select id="fmin">${[0,50,60,70,80].map(v=>`<option value="${v}" ${st.f.min===v?"selected":""}>${v?v+" %":"Toutes"}</option>`).join("")}</select></label>
    <label>Note min. <select id="fst">${[0,3,4].map(v=>`<option value="${v}" ${st.f.stars===v?"selected":""}>${v?v+" étoiles":"Toutes"}</option>`).join("")}</select></label>
    <label>Comportement clé solide <select id="fcc"><option value="">Tous</option>${ccOpt}</select></label></div>
   <div class="subt"><button data-t="act" aria-current="${st.tab==="act"}">Actifs (${act.length})</button><button data-t="rej" aria-current="${st.tab==="rej"}">Refusés (${rej.length})</button></div>`;
  if(st.tab==="act"){h+=`<div class="board">${C.cols.map((cn,i)=>{const L=act.filter(o=>o.x.col===i);const fixed=i<2||i===C.cols.length-1;
     return `<section class="col" data-col="${i}" aria-label="${esc(cn)}"><div class="colh"><h3>${esc(cn)} <i>${L.length}</i></h3>${fixed?"":`<button data-del="${i}" aria-label="Supprimer l'étape ${esc(cn)}" title="Supprimer l'étape">×</button>`}</div>${L.map(card).join("")||'<p class="note" style="padding:6px">Aucun candidat</p>'}</section>`}).join("")}
     ${C.cols.length<12?'<button class="add" id="addstep">+ Ajouter une étape</button>':""}</div>`}
  else h+=rej.length?`<div class="jobs">${rej.map(o=>card(o).replace('class="cd','class="cd rj')).join("")}</div>`:`<div class="empty">Aucun candidat refusé pour ce poste.</div>`;
  $("main").innerHTML=h;$("sort").value=st.sort;
  $("back").onclick=()=>show("jobs");
  $("sort").onchange=e=>{st.sort=e.target.value;save();render()};
  $("fdone").onchange=e=>{st.f.done=e.target.checked;render()};$("fmin").onchange=e=>{st.f.min=+e.target.value;render()};$("fst").onchange=e=>{st.f.stars=+e.target.value;render()};$("fcc").onchange=e=>{st.f.cc=e.target.value;render()};
  $("main").querySelectorAll(".subt button").forEach(b=>b.onclick=()=>{st.tab=b.dataset.t;st.sel=[];render()});
  $("link").onclick=async()=>{const u="https://recrutement.exemple.fr/postuler/"+J.n.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z]+/g,"-");try{await navigator.clipboard.writeText(u);toast("Lien copié : à coller dans l'annonce")}catch(e){toast(u)}};
  $("addc").onclick=addCands;$("exp").onclick=exportDlg;$("editm").onclick=()=>editModel(ji);
  const as=$("addstep");if(as)as.onclick=()=>modal(`<h2>Ajouter une étape</h2><label for="sn">Nom de l'étape</label><input type="text" id="sn" placeholder="ex. Mise en situation"><div class="acts" style="margin-top:14px"><button class="btn" id="sok">Ajouter</button></div>`,()=>{$("sok").onclick=()=>{const v=$("sn").value.trim();if(!v)return;C.cols.splice(C.cols.length-1,0,v);Object.values(C.items).forEach(x=>{if(x.col>=C.cols.length-1)x.col++});save();closeAll();render()}});
  $("main").querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{const i=+b.dataset.del;Object.values(C.items).forEach(x=>{if(x.col===i)x.col=1;else if(x.col>i)x.col--});C.cols.splice(i,1);save();render();toast("Étape supprimée, ses candidats reviennent dans « À trier »")});
  $("main").querySelectorAll(".cd").forEach(el=>{const id=el.dataset.id;
    el.onclick=e=>{if(e.target.classList.contains("ck"))return;openCand(id)};
    el.onkeydown=e=>{if(e.key==="Enter")openCand(id)};
    el.ondragstart=e=>{e.dataTransfer.setData("text/plain",id)}});
  $("main").querySelectorAll(".ck").forEach(k=>k.onchange=()=>{const id=k.dataset.id;st.sel=k.checked?[...st.sel,id]:st.sel.filter(x=>x!==id);k.closest(".cd").classList.toggle("sel",k.checked);bulk()});
  $("main").querySelectorAll(".col").forEach(cz=>{cz.ondragover=e=>{e.preventDefault();cz.classList.add("over")};cz.ondragleave=()=>cz.classList.remove("over");
    cz.ondrop=e=>{e.preventDefault();cz.classList.remove("over");const id=e.dataTransfer.getData("text/plain");if(C.items[id]){C.items[id].col=+cz.dataset.col;save();render();toast(`${CI[id].first} déplacé${CI[id].g==="f"?"e":""} vers « ${C.cols[+cz.dataset.col]} »`)}}})}

function bulk(){const b=$("bulk");if(st.view!=="camp"||!st.sel.length){b.hidden=true;return}const C=st.camp[st.job];
  b.hidden=false;b.innerHTML=`<b>${st.sel.length} sélectionné${st.sel.length>1?"s":""}</b>
   ${st.tab==="act"?`<select id="bmv" aria-label="Déplacer vers"><option value="">Déplacer vers…</option>${C.cols.map((n,i)=>`<option value="${i}">${esc(n)}</option>`).join("")}</select>
   <button class="btn sm" id="bcmp" ${st.sel.length<2||st.sel.length>3?"disabled title=\"Choisissez 2 ou 3 candidats\"":""}>Comparer</button><button class="btn g sm" id="brel">Relancer</button><button class="btn k sm" id="brej">Refuser</button>`:`<button class="btn sm" id="bres">Réintégrer</button>`}<button class="btn g sm" id="bnone">Annuler</button>`;
  const q=id=>$(id);
  if(q("bmv"))q("bmv").onchange=e=>{if(e.target.value==="")return;st.sel.forEach(id=>C.items[id].col=+e.target.value);st.sel=[];save();render();toast("Candidats déplacés")};
  if(q("bcmp"))q("bcmp").onclick=()=>compare(st.sel);
  if(q("brel"))q("brel").onclick=()=>{const n=st.sel.filter(id=>score(st.jobs[st.job],CI[id]).inc).length;toast(n?`Relance préparée pour ${n} candidat${n>1?"s":""} aux tests incomplets (démo : rien n'est envoyé)`:"Tous les tests sélectionnés sont terminés")};
  if(q("brej"))q("brej").onclick=()=>reject([...st.sel]);
  if(q("bres"))q("bres").onclick=()=>{st.sel.forEach(id=>{C.items[id].rej=false;C.items[id].col=1});st.sel=[];save();render();toast("Candidats réintégrés dans « À trier »")};
  q("bnone").onclick=()=>{st.sel=[];render()}}

/* ---------- fiche candidat ---------- */
function ringS(v,l){const r=34,c=42,L=2*Math.PI*r;return `<div><svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#eef1f3" stroke-width="9"/>${v==null?"":`<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${col(v)}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${L*v} ${L}" transform="rotate(-90 ${c} ${c})"/>`}<text x="${c}" y="${c+6}" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="${v==null?11:17}" fill="#1f262a">${v==null?"à faire":pct(v)+" %"}</text></svg><span>${l}</span></div>`}
function openCand(id){const c=CI[id],ji=st.job,J=st.jobs[ji],C=st.camp[ji],it=C.items[id],s=score(J,c),sty=styleOf(c);
  const tops=[...PT].sort((a,b)=>c.p[b.id]-c.p[a.id]).slice(0,3);
  const who=tx(`{P} a un style <b>${sty.n.toLowerCase()}</b> : ${sty.k.map(k=>k.toLowerCase()).join(", ")}. `,c)+tx(sty.p,c).split(". ")[0]+". "+(c.mDone?tx(`Ce qui {le} motive le plus : ${s.mTop.slice(0,3).map(t=>t.n.toLowerCase()).join(", ")}. `,c):"")+(c.b?`Potentiel de raisonnement ${c.b}/10${c.b>=J.r?", au niveau attendu pour ce poste.":`, en dessous du niveau attendu (${J.r}).`}`:"Test de raisonnement non passé.");
  const keys=s.keys.slice().sort((a,b)=>b.f-a.f);
  const weak=s.ccs.filter(z=>z.ks.length).sort((a,b)=>a.w-b.w).slice(0,3);
  const offered=c.mDone?s.mTop.map(t=>`<span class="${J.m.includes(t.id)?"t":""}">${t.n} ${c.m[t.id]}/10</span>`).join(""):"";
  const revs=it.rev.map(r=>`<div class="rev"><b>${esc(r.who)}</b> <span class="stars">${starTxt(r.stars)}</span><p style="margin:4px 0 0">${esc(r.txt)}</p></div>`).join("");
  const scores=JSON.stringify({nom:c.first+" "+c.last,scores:Object.fromEntries(PT.map(t=>[t.n,c.p[t.id]]))});
  $("drw").innerHTML=`<div class="dh">${avatar(c)}<div><h2>${esc(c.first+" "+c.last)}</h2><p>${esc(c.job)} · ${esc(J.n)} · ${esc(C.cols[it.col])}${it.rej?" · refusé":""}</p></div><button class="x" id="dx" aria-label="Fermer">×</button></div>
  <div class="db">
   <section class="box"><h3>Adéquation au poste</h3><div class="rings">${ringS(s.glob,"Globale")}${ringS(s.pFit,"Personnalité")}${ringS(s.mFit,"Motivations")}${ringS(s.bFit,"Raisonnement")}</div>${s.inc?'<p class="warn">Tests incomplets : le score global est calculé sur les tests terminés.</p>':""}</section>
   <section class="box"><h3>Qui est ${esc(c.first)} ?</h3><p style="margin:0">${who}</p><div class="chips" style="margin-top:10px">${tops.map(t=>`<span class="o">${t.n}</span>`).join("")}</div></section>
   <section class="box"><h3>Traits clés du poste</h3><p class="note">La zone verte indique le niveau attendu, le point le niveau de ${esc(c.first)}.</p>${keys.map(k=>`<div class="kr"><span>${PI[k.id].n}</span><span class="t"><u style="left:${k.dir==="h"?55:0}%;right:${k.dir==="h"?0:55}%"></u><i style="left:${(k.s-1)/9*100}%;background:${col(k.f)}"></i></span><b>${k.s}</b></div>`).join("")}</section>
   <div class="two"><section class="box"><h3>Ses 5 moteurs</h3>${c.mDone?`<div class="chips">${offered}</div><p class="note" style="margin-top:8px">En vert : moteurs que le poste satisfait.</p>`:'<p class="note">Questionnaire de motivations non terminé.</p>'}</section>
    <section class="box"><h3>Points à creuser</h3>${weak.map(z=>`<p style="margin:4px 0"><b>${z.cc.n}</b> <span class="note">(${pct(z.w)} %)</span></p>`).join("")}</section></div>
   <section class="box"><h3>Questions d'entretien suggérées</h3>${weak.map(z=>{const q=QCC[z.cc.n];return q?`<div class="qq"><p class="kick">${z.cc.n}</p><p>${esc(q[0])}</p><p class="note">Rassurant : ${esc(q[1][0].toLowerCase())}. Alerte : ${esc(q[2][0].toLowerCase())}.</p></div>`:""}).join("")}</section>
   <section class="box"><h3>Avis des recruteurs</h3><div class="rate" role="group" aria-label="Votre note">${[1,2,3,4,5].map(n=>`<button data-s="${n}" aria-label="${n} étoile${n>1?"s":""}">★</button>`).join("")}</div>
    <label class="note" for="cm">Votre commentaire (visible par les recruteurs de cette campagne)</label><textarea id="cm" rows="3" maxlength="5000"></textarea><div class="acts" style="margin-top:8px"><button class="btn sm" id="pub">Enregistrer l'avis</button></div>${revs||'<p class="note" style="margin-top:8px">Aucun avis pour l\'instant.</p>'}</section>
   <section class="box"><h3>Rapports</h3><p class="note">Chaque rapport s'ouvre dans sa page et se télécharge en PDF A4. Pour y voir ce candidat, copiez ses scores et collez-les dans la page.</p>
    <div class="links" style="margin-top:10px"><a href="${LINKS.p}#rapport" target="_blank" rel="noopener">Analyse de personnalité</a><a href="${LINKS.p}#comportements" target="_blank" rel="noopener">Comportements clés</a><a href="${LINKS.m}#rapport" target="_blank" rel="noopener">Motivations</a><a href="${LINKS.b}#rapport" target="_blank" rel="noopener">Raisonnement</a><a href="${LINKS.a}#rapport" target="_blank" rel="noopener">Adéquation</a><a href="${LINKS.x}" target="_blank" rel="noopener">Espace profil</a></div>
    <div class="acts" style="margin-top:10px"><button class="btn g sm" id="cps">Copier les scores de personnalité</button></div></section>
   <section class="box"><h3>Actions</h3><div class="acts"><label class="note">Déplacer vers <select id="mv">${C.cols.map((n,i)=>`<option value="${i}" ${i===it.col?"selected":""}>${esc(n)}</option>`).join("")}</select></label>${it.rej?'<button class="btn sm" id="rein">Réintégrer</button>':'<button class="btn k sm" id="rj">Refuser</button>'}<button class="btn g sm" id="cmpw">Comparer avec…</button></div></section>
  </div>`;
  $("drw").hidden=false;$("veil").hidden=false;$("dx").focus();
  let mine=0;const rb=[...$("drw").querySelectorAll(".rate button")];rb.forEach(b=>b.onclick=()=>{mine=+b.dataset.s;rb.forEach(x=>x.classList.toggle("on",+x.dataset.s<=mine))});
  $("dx").onclick=closeAll;
  $("pub").onclick=()=>{const t=$("cm").value.trim();if(!mine&&!t){toast("Donnez une note ou un commentaire");return}it.rev.push({who:"Vous",stars:mine,txt:t||"(sans commentaire)"});save();render();openCand(id);toast("Avis enregistré")};
  $("mv").onchange=e=>{it.col=+e.target.value;it.rej=false;save();render();openCand(id);toast("Candidat déplacé")};
  if($("rj"))$("rj").onclick=()=>reject([id]);
  if($("rein"))$("rein").onclick=()=>{it.rej=false;it.col=1;save();render();openCand(id)};
  $("cmpw").onclick=()=>pickCompare(id);
  $("cps").onclick=async()=>{try{await navigator.clipboard.writeText(scores);toast("Scores copiés")}catch(e){toast("Copie impossible ici")}}}
function closeAll(){$("drw").hidden=true;$("mod").hidden=true;$("veil").hidden=true}
$("veil").onclick=closeAll;document.addEventListener("keydown",e=>{if(e.key==="Escape")closeAll()});
function modal(html,bind){$("mod").innerHTML=`<button class="x" aria-label="Fermer">×</button>`+html;$("mod").hidden=false;$("veil").hidden=false;$("mod").querySelector(".x").onclick=()=>{$("mod").hidden=true;if($("drw").hidden)$("veil").hidden=true};bind&&bind();const f=$("mod").querySelector("input,textarea,button.btn");f&&f.focus()}

/* ---------- refus ---------- */
function reject(ids){const J=st.jobs[st.job],C=st.camp[st.job];const c=CI[ids[0]];
  const msg=`Bonjour ${ids.length>1?"{Prénom}":c.first},\n\nNous vous remercions de l'intérêt que vous portez au poste de ${J.n} et du temps consacré à nos questionnaires.\n\nAprès étude attentive de votre candidature, nous ne donnerons pas suite pour ce poste. Cette décision ne remet pas en cause vos qualités, et vos résultats restent consultables dans votre espace.\n\nNous vous souhaitons pleine réussite dans vos projets.\n\nL'équipe recrutement`;
  modal(`<h2>Refuser ${ids.length>1?ids.length+" candidats":esc(c.first+" "+c.last)}</h2><p class="note">Le message de refus est personnalisable. Démonstration : rien n'est envoyé.</p><label for="rm">Message</label><textarea id="rm" rows="11">${esc(msg)}</textarea><div class="acts" style="margin-top:12px"><button class="btn k" id="rok">Confirmer le refus</button><button class="btn g" id="rcp">Copier le message</button></div>`,()=>{
   $("rok").onclick=()=>{ids.forEach(id=>C.items[id].rej=true);st.sel=[];save();closeAll();render();toast(ids.length>1?"Candidats refusés : voir l'onglet « Refusés »":"Candidat refusé : voir l'onglet « Refusés »")};
   $("rcp").onclick=async()=>{try{await navigator.clipboard.writeText($("rm").value);toast("Message copié")}catch(e){toast("Copie impossible ici")}}})}

/* ---------- comparaison ---------- */
function pickCompare(id){const C=st.camp[st.job];const others=Object.keys(C.items).filter(x=>x!==id&&!C.items[x].rej);
  modal(`<h2>Comparer ${esc(CI[id].first)} avec…</h2><p class="note">Choisissez 1 ou 2 candidats.</p><div class="pick">${others.map(o=>`<label><input type="checkbox" value="${o}"> ${esc(CI[o].first+" "+CI[o].last)} <span class="note">${pct(score(st.jobs[st.job],CI[o]).glob)} %</span></label>`).join("")}</div><button class="btn" id="pok">Comparer</button>`,()=>{
   $("pok").onclick=()=>{const v=[...$("mod").querySelectorAll(".pick input:checked")].map(x=>x.value).slice(0,2);if(!v.length){toast("Choisissez au moins un candidat");return}$("drw").hidden=true;compare([id,...v])}})}
function compare(ids){const J=st.jobs[st.job],L=ids.map(id=>({c:CI[id],s:score(J,CI[id]),r:starsOf(st.camp[st.job].items[id])}));
  const row=(lbl,f,fmt,hi=true,none="à faire")=>{const vs=L.map(f),mx=Math.max(...vs.filter(v=>v!=null));return `<tr><td>${lbl}</td>${vs.map(v=>`<td>${v==null?`<span class="note">${none}</span>`:`<span class="${hi&&v===mx&&L.length>1?"best":""}">${fmt(v)}</span>`}</td>`).join("")}</tr>`};
  const p=v=>pct(v)+" %";
  let t=`<thead><tr><th></th>${L.map(o=>`<th>${avatar(o.c)}<br>${esc(o.c.first+" "+o.c.last)}</th>`).join("")}</tr></thead><tbody>`;
  t+=row("Adéquation globale",o=>o.s.glob,p)+row("Personnalité",o=>o.s.pFit,p)+row("Motivations",o=>o.s.mFit,p)+row("Raisonnement",o=>o.c.b,v=>v+"/10")+row("Note des recruteurs",o=>o.r||null,v=>fr(v)+" ★",true,"aucune");
  t+=`<tr><td colspan="${L.length+1}" style="text-align:left;padding-top:16px"><p class="kick">Traits clés du poste</p></td></tr>`;
  Object.keys(J.p).forEach(id=>t+=row(PI[id].n,o=>o.c.p[id],v=>v+"/10",J.p[id]==="h"));
  t+=`<tr><td colspan="${L.length+1}" style="text-align:left;padding-top:16px"><p class="kick">Comportements clés</p></td></tr>`;
  PERS.CC.filter(cc=>J.p[cc.x]||J.p[cc.y]).forEach(cc=>t+=row(cc.n,o=>{const z=o.s.ccs.find(q=>q.cc.n===cc.n);return z&&z.ks.length?z.w:null},p));
  t+=`<tr><td>Style</td>${L.map(o=>`<td>${styleOf(o.c).n}</td>`).join("")}</tr><tr><td>Moteur n° 1</td>${L.map(o=>`<td>${o.c.mDone?o.s.mTop[0].n:'<span class="note">à faire</span>'}</td>`).join("")}</tr></tbody>`;
  modal(`<h2>Comparaison · ${esc(J.n)}</h2><p class="note">Surligné : la meilleure valeur de la ligne.</p><div class="scroll"><table class="cmp">${t}</table></div>`)}

/* ---------- ajout de candidats ---------- */
function addCands(){const C=st.camp[st.job];const out=CANDS.filter(c=>!C.items[c.id]);
  modal(`<h2>Ajouter des candidats</h2><p class="note">Depuis le vivier. Ils arrivent dans « À trier », ou dans « Invités » si leurs tests ne sont pas terminés.</p>${out.length?`<div class="pick">${out.map(c=>`<label><input type="checkbox" value="${c.id}"> ${esc(c.first+" "+c.last)} <span class="note">${pct(score(st.jobs[st.job],c).glob)} %</span></label>`).join("")}</div><button class="btn" id="aok">Ajouter</button>`:'<p>Tous les candidats du vivier sont déjà dans cette campagne.</p>'}`,()=>{
   const a=$("aok");if(a)a.onclick=()=>{const v=[...$("mod").querySelectorAll(".pick input:checked")].map(x=>x.value);v.forEach(id=>C.items[id]={col:score(st.jobs[st.job],CI[id]).inc?0:1,rej:false,rev:[]});save();closeAll();render();toast(v.length+" candidat"+(v.length>1?"s":"")+" ajouté"+(v.length>1?"s":""))}})}

/* ---------- export ---------- */
let dl=null;(async()=>{try{if(window.claude&&window.claude.use)dl=await window.claude.use("downloads")}catch(e){}})();
function exportDlg(){const C=st.camp[st.job];
  modal(`<h2>Exporter la campagne</h2><label for="es">Candidats</label><select id="es"><option value="act">Actifs</option><option value="rej">Refusés</option><option value="all">Tous</option></select>
   <label><input type="checkbox" id="ea"> Mode anonymisé (nom remplacé par un code)</label>
   <div class="acts" style="margin-top:14px"><button class="btn" id="eok">Télécharger le CSV</button><button class="btn g" id="ecp">Copier le tableau</button></div>`,()=>{
   const build=()=>{const J=st.jobs[st.job],w=$("es").value,an=$("ea").checked;const rows=Object.entries(C.items).filter(([,x])=>w==="all"||(w==="rej")===x.rej).map(([id,x])=>{const c=CI[id],s=score(J,c);
      return [an?"Candidat "+id.slice(1).padStart(3,"0"):c.first+" "+c.last,x.rej?"Refusé":C.cols[x.col],pct(s.glob),pct(s.pFit),s.mFit==null?"":pct(s.mFit),c.b||"",fr(starsOf(x)),s.inc?"non":"oui",c.added]});
     const head=["Candidat","Étape","Adéquation %","Personnalité %","Motivations %","Raisonnement /10","Note recruteurs","Tests terminés","Ajouté le"];
     return [head,...rows].map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(";")).join("\n")};
   $("eok").onclick=async()=>{const csv="﻿"+build(),name="AIDEO - "+st.jobs[st.job].n.normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^\w ]+/g," ")+".csv";
     if(dl){try{await dl.save({filename:name,data:csv});toast("Fichier enregistré")}catch(e){toast(e&&e.code==="declined"?"Téléchargement annulé":"Téléchargement indisponible : utilisez « Copier le tableau »")}}
     else{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download=name;document.body.appendChild(a);a.click();a.remove()}};
   $("ecp").onclick=async()=>{try{await navigator.clipboard.writeText(build().replace(/;/g,"\t").replace(/"/g,""));toast("Tableau copié, à coller dans un tableur")}catch(e){toast("Copie impossible ici")}}})}

/* ---------- modèle de poste ---------- */
const KW=[[/accueil|public|usager|guichet/i,["soc","bie","mai"],["rel","uti"]],[/commerc|vente|prospect|client/i,["aff","soc","amb","res"],["rei","gai","rel"]],[/rigueur|administratif|dossier|courrier|planning/i,["org","fia","pru"],["str","sec"]],[/équipe|encadr|manag|chef/i,["aff","org","coo"],["inf","col"]],[/form|anim|pédago|accompagn/i,["soc","cur","ima"],["apr","uti","rel"]],[/autonom|initiative/i,["con","ass"],["aut"]],[/pression|urgence|stress/i,["res","ser"],["act"]],[/créat|innov|projet/i,["ima","cha","cur"],["cre","var"]],[/sécurité|qualité|norme/i,["pru","fia"],["str"]]];
const DISC=[[/\bjeune\b|moins de \d+ ans|\d+\s*[-à]\s*\d+\s*ans/i,"âge"],[/\bhomme\b|\bfemme\b/i,"sexe"],[/nationalité|français d'origine|origine/i,"origine"],[/sans enfant|célibataire|situation familiale/i,"situation de famille"],[/bonne présentation|physique/i,"apparence physique"],[/religion|religieu/i,"religion"]];
function newJob(){modal(`<h2>Nouveau poste</h2><p class="note">Collez l'annonce : un modèle est proposé à partir des mots-clés, puis vous l'ajustez. Les critères discriminatoires sont signalés.</p>
  <label for="jn">Intitulé du poste</label><input type="text" id="jn" placeholder="ex. Agent de médiathèque">
  <label for="ja">Annonce</label><textarea id="ja" rows="7" placeholder="Collez ici le texte de l'annonce"></textarea><div id="jw"></div>
  <div class="acts" style="margin-top:12px"><button class="btn" id="jok">Créer le modèle</button></div>`,()=>{
  $("ja").oninput=()=>{const t=$("ja").value,f=DISC.filter(([r])=>r.test(t)).map(x=>x[1]);$("jw").innerHTML=f.length?`<p class="warn">Critère${f.length>1?"s":""} discriminatoire${f.length>1?"s":""} repéré${f.length>1?"s":""} : ${f.join(", ")}. À retirer de l'annonce (Code du travail, art. L1132-1).</p>`:""};
  $("jok").onclick=()=>{const n=$("jn").value.trim(),t=$("ja").value;if(!n){toast("Donnez un intitulé");return}
    const p={},m=new Set();KW.forEach(([r,ps,ms])=>{if(r.test(t)||r.test(n)){ps.forEach(id=>p[id]="h");ms.forEach(id=>m.add(id))}});
    if(Object.keys(p).length<3)["fia","coo","org"].forEach(id=>p[id]="h");["equ","app","sec"].forEach(id=>{if(m.size<4)m.add(id)});
    const J={n,d:t.trim().split(/[.\n]/)[0].slice(0,140)||"Poste créé dans la démonstration.",p:Object.fromEntries(Object.entries(p).slice(0,7)),m:[...m].slice(0,5),r:5};
    st.jobs.push(J);const items={};CANDS.forEach(c=>{items[c.id]={col:score(J,c).inc?0:1,rej:false,rev:[]}});st.camp[st.jobs.length-1]={cols:["Invités","À trier","Entretien RH","Entretien manager","Embauche"],items};
    st.job=st.jobs.length-1;save();closeAll();show("camp");editModel(st.job);toast("Modèle créé : vérifiez-le avant de l'utiliser")}})}
function editModel(ji){const J=st.jobs[ji];
  modal(`<h2>Modèle du poste · ${esc(J.n)}</h2><p class="note">Cochez les traits attendus (7 au plus) et ce que le poste offre (5 au plus).</p>
   <p class="kick" style="margin-top:12px">Personnalité attendue</p><div class="pick">${PT.map(t=>`<label><input type="checkbox" data-p="${t.id}" ${J.p[t.id]?"checked":""}> ${t.n}</label>`).join("")}</div>
   <p class="kick">Ce que le poste offre</p><div class="pick">${MT.map(t=>`<label><input type="checkbox" data-m="${t.id}" ${J.m.includes(t.id)?"checked":""}> ${t.n}</label>`).join("")}</div>
   <label for="jr">Raisonnement attendu (1 à 10)</label><input type="text" id="jr" inputmode="numeric" value="${J.r}">
   <div class="acts" style="margin-top:12px"><button class="btn" id="mok">Enregistrer le modèle</button></div>`,()=>{
   $("mok").onclick=()=>{const p=[...$("mod").querySelectorAll("[data-p]:checked")].map(x=>x.dataset.p),m=[...$("mod").querySelectorAll("[data-m]:checked")].map(x=>x.dataset.m),r=+$("jr").value;
     if(!p.length||p.length>7||!m.length||m.length>5||!(r>=1&&r<=10)){toast("Entre 1 et 7 traits, 1 à 5 leviers, raisonnement de 1 à 10");return}
     J.p=Object.fromEntries(p.map(id=>[id,J.p[id]||"h"]));J.m=m;J.r=Math.round(r);save();closeAll();render();toast("Modèle enregistré, scores recalculés")}})}

/* ---------- vivier ---------- */
function vPool(){const rows=CANDS.map(c=>{const sc=st.jobs.map(J=>score(J,c).glob),bi=sc.indexOf(Math.max(...sc));
  return `<tr><td style="text-align:left"><div class="ct">${avatar(c)}<div><h4>${esc(c.first+" "+c.last)}</h4><small>${esc(c.job)}</small></div></div></td><td>${styleOf(c).n}</td><td>${c.mDone?[...MT].sort((a,b)=>c.m[b.id]-c.m[a.id])[0].n:"à faire"}</td><td>${c.b?c.b+"/10":"à faire"}</td><td><b style="color:${col(sc[bi])}">${esc(st.jobs[bi].n)}</b><br><span class="note">${pct(sc[bi])} %</span></td></tr>`}).join("");
  $("main").innerHTML=`<div class="hd"><div><h1>Vivier</h1><p class="note">Tous les candidats évalués, avec le poste qui leur correspond le mieux.</p></div></div>
   <div class="box scroll"><table class="cmp"><thead><tr><th style="text-align:left">Candidat</th><th>Style</th><th>Moteur n° 1</th><th>Raisonnement</th><th>Meilleur poste</th></tr></thead><tbody>${rows}</tbody></table></div>`}

document.querySelectorAll(".top nav button").forEach(b=>b.onclick=()=>show(b.dataset.v));
$("reset").onclick=()=>{st=fresh();save();closeAll();render();toast("Démonstration réinitialisée")};
render();
