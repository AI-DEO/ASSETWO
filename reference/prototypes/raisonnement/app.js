const FEM={};
const NITEM=12,LIMIT=60;
const DIST=[2,4,9,15,20,20,15,9,4,2];
const BS=[-2,-1,0,1,2];
let st={first:"",last:"",g:"m",seed:0,log:[],phase:"intro",tut:0,done:false,demo:false,view:"home",date:""};
const KEY="aideo-raisonnement-v2";
try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(s)st=Object.assign(st,s)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const toast=m=>{const t=$("toast");t.textContent=m;t.classList.add("on");setTimeout(()=>t.classList.remove("on"),2200)};
const P=()=>st.first||(st.demo?"Camille":"La personne");
function tx(s){const f=st.g==="f";let o=String(s).replace(/\{P\}/g,esc(P())).replace(/\{il\}/g,f?"elle":"il").replace(/\{le\}/g,f?"la":"le");if(f)o=o.replace(/[A-Za-zÀ-ÿ]+/g,w=>FEM[w]||w);return o}
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const med=a=>{if(!a.length)return 0;const b=[...a].sort((x,y)=>x-y),m=b.length>>1;return b.length%2?b[m]:(b[m-1]+b[m])/2};

/* ---------- estimation adaptative (modele de Rasch, estimation EAP) ---------- */
function theta(log){
  let num=0,den=0;
  for(let t=-4;t<=4.001;t+=.1){let l=Math.exp(-t*t/2);
    for(const x of log){const p=1/(1+Math.exp(-(t-BS[x.level-1])));l*=x.ok?p:1-p}
    num+=t*l;den+=l}
  return num/den;
}
const nextLevel=log=>log.length===0?2:Math.max(1,Math.min(5,Math.round(theta(log))+3));
const kindOf=i=>i%3===2?"s":"m";
const PHI=z=>{const t=1/(1+.2316419*Math.abs(z)),d=.3989423*Math.exp(-z*z/2),p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p};
function note(th){const pc=PHI(th/1.1)*100;let c=0;for(let i=0;i<10;i++){c+=DIST[i];if(pc<=c)return i+1}return 10}

/* ---------- rendu d'un probleme ---------- */
function itemHTML(it,small){
  if(it.type==="m")return `<div class="mat${small?" sm":""}">${it.grid.map((c,i)=>i===8?`<div class="cell slot" id="${small?"":"slot"}">${small?shapeSVG(c,80):"<span>?</span>"}</div>`:`<div class="cell">${shapeSVG(c,80)}</div>`).join("")}</div>`;
  return `<div class="ser${small?" sm":""}">${it.seq.map(v=>`<div class="num">${v}</div>`).join("")}<div class="num slot" id="${small?"":"slot"}">${small?it.opts[it.ans]:"<span>?</span>"}</div></div>`;
}
const optHTML=(it,o,i)=>`<button class="tok" data-i="${i}" aria-label="Réponse ${i+1}${it.type==="m"?" : "+descr(o):" : "+o}">${it.type==="m"?shapeSVG(o,80):`<b>${o}</b>`}</button>`;

/* ---------- vues ---------- */
function show(v){
  st.view=v;save();
  for(const x of ["home","test","report"])$("v-"+x).hidden=x!==v;
  document.querySelectorAll("nav button").forEach(b=>b.setAttribute("aria-current",b.dataset.v===v));
  stopTimer();
  if(v==="test")renderTest();if(v==="report")renderReport();
  scrollTo(0,0);
}
/* tutoriel : 4 exemples fixes */
const TUT=[[1,11,"m"],[1,23,"s"],[2,37,"m"],[1,51,"m"]];
let cur=null,placed=-1,t0=0,timer=null;
function stopTimer(){if(timer){clearInterval(timer);timer=null}}
function renderTest(){
  ["t-intro","t-tut","t-ready","t-run","t-end"].forEach(id=>$(id).hidden=true);
  if(st.done){$("t-end").hidden=false;return}
  if(st.phase==="intro"){$("t-intro").hidden=false;$("fn").value=st.first;$("ln").value=st.last;document.querySelectorAll('input[name=g]').forEach(r=>r.checked=r.value===st.g);return}
  if(st.phase==="tut"){$("t-tut").hidden=false;drawTut();return}
  if(st.phase==="ready"){$("t-ready").hidden=false;return}
  $("t-run").hidden=false;drawItem();
}
function board(it,host,onPlace){
  host.innerHTML=`<div class="board">${itemHTML(it)}<div class="toks">${it.opts.map((o,i)=>optHTML(it,o,i)).join("")}</div></div>`;
  placed=-1;
  const slot=host.querySelector("#slot");
  const place=i=>{placed=i;const o=it.opts[i];slot.innerHTML=it.type==="m"?shapeSVG(o,80):`<b>${o}</b>`;slot.classList.add("filled");
    host.querySelectorAll(".tok").forEach(b=>b.classList.toggle("used",+b.dataset.i===i));onPlace&&onPlace(i)};
  host.querySelectorAll(".tok").forEach(b=>{
    b.addEventListener("pointerdown",e=>{if(e.button)return;const i=+b.dataset.i,sx=e.clientX,sy=e.clientY;let ghost=null,moved=false;
      b.setPointerCapture(e.pointerId);
      const mv=ev=>{if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)<6)return;moved=true;
        if(!ghost){ghost=b.cloneNode(true);ghost.className="tok ghost";document.body.appendChild(ghost)}
        ghost.style.left=ev.clientX+"px";ghost.style.top=ev.clientY+"px";
        const r=slot.getBoundingClientRect();slot.classList.toggle("over",ev.clientX>r.left&&ev.clientX<r.right&&ev.clientY>r.top&&ev.clientY<r.bottom)};
      const up=ev=>{b.removeEventListener("pointermove",mv);b.removeEventListener("pointerup",up);b.removeEventListener("pointercancel",up);
        if(ghost)ghost.remove();slot.classList.remove("over");
        const r=slot.getBoundingClientRect();
        if(!moved||(ev.clientX>r.left&&ev.clientX<r.right&&ev.clientY>r.top&&ev.clientY<r.bottom))place(i)};
      b.addEventListener("pointermove",mv);b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up)});
    b.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();place(+b.dataset.i)}});
    b.addEventListener("click",e=>{if(e.detail===0)place(+b.dataset.i)});
  });
}
function drawTut(){
  const [L,sd,k]=TUT[st.tut];cur=makeItem(L,sd,k);
  $("tut-n").textContent=`Exemple ${st.tut+1} sur ${TUT.length}`;
  $("tut-q").textContent=cur.type==="m"?"Quelle figure complète le tableau ?":"Quel nombre complète la suite ?";
  $("tut-fb").hidden=true;$("tut-ok").disabled=true;$("tut-ok").hidden=false;$("tut-next").hidden=true;
  board(cur,$("tut-b"),()=>{$("tut-ok").disabled=false});
}
function checkTut(){
  const ok=placed===cur.ans,fb=$("tut-fb");fb.hidden=false;fb.className="fb "+(ok?"good":"bad");
  fb.innerHTML=`<b>${ok?"Bonne réponse.":"Ce n'est pas la bonne réponse."}</b> ${cur.expl}`;
  $("tut-b").querySelectorAll(".tok").forEach(b=>{b.disabled=true;if(+b.dataset.i===cur.ans)b.classList.add("right")});
  $("tut-ok").hidden=true;$("tut-next").hidden=false;$("tut-next").textContent=st.tut<TUT.length-1?"Exemple suivant":"J'ai compris";
}
function drawItem(){
  const i=st.log.length;if(i>=NITEM){finish();return}
  const L=nextLevel(st.log);cur=makeItem(L,st.seed+i*101,kindOf(i));cur.L=L;
  $("q-n").textContent=`Question ${i+1} sur ${NITEM}`;
  $("q-q").textContent=cur.type==="m"?"Quelle figure complète le tableau ?":"Quel nombre complète la suite ?";
  $("q-bar").style.width=(i/NITEM*100)+"%";
  $("q-ok").disabled=true;
  board(cur,$("q-b"),()=>{$("q-ok").disabled=false});
  t0=performance.now();stopTimer();
  const tick=()=>{const left=Math.max(0,LIMIT-(performance.now()-t0)/1000);$("q-time").style.width=(left/LIMIT*100)+"%";$("q-sec").textContent=Math.ceil(left)+" s";$("q-time").classList.toggle("low",left<15);if(left<=0)answer(placed>=0?"time":"skip")};
  tick();timer=setInterval(tick,250);
}
function answer(how){
  if(!cur||st.done)return;stopTimer();
  const t=Math.min(LIMIT,(performance.now()-t0)/1000);
  st.log.push({level:cur.L,kind:cur.type,seed:st.seed+st.log.length*101,c:how==="skip"?-1:placed,ok:how!=="skip"&&placed===cur.ans,t:Math.round(t*10)/10,skip:how==="skip"||(how==="time"&&placed<0)});
  save();cur=null;
  const s=$("q-b");s.classList.add("out");setTimeout(()=>{s.classList.remove("out");drawItem()},matchMedia("(prefers-reduced-motion: reduce)").matches?0:200);
}
function finish(){stopTimer();st.done=true;st.date=new Date().toLocaleDateString("fr-FR");save();renderTest()}

/* ---------- calcul ---------- */
function compute(){
  const log=st.log,th=theta(log),n=note(th);
  const answered=log.filter(x=>!x.skip),ok=log.filter(x=>x.ok);
  const prec=answered.length?ok.length/answered.length:0;
  const tm=med(answered.map(x=>x.t)),tot=log.reduce((a,x)=>a+x.t,0);
  const speed=Math.max(0,Math.min(100,100-(tm-8)/(45-8)*100));
  const fast=tm<22,acc=prec>=.6,hiLv=n>=6;
  const maxOk=ok.length?Math.max(...ok.map(x=>x.level)):0;
  const byKind=k=>{const a=log.filter(x=>x.kind===k);return a.length?a.filter(x=>x.ok).length/a.length:0};
  return {th,n,prec,tm,tot,speed,fast,acc,hiLv,ok:ok.length,ans:answered.length,skip:log.length-answered.length,maxOk,mat:byKind("m"),ser:byKind("s")};
}

/* ---------- rapport ---------- */
let pg=0;
const page=(sec,title,sub,body,cls="")=>{pg++;return `<section class="page ${cls}">${sec?`<div class="ph"><span class="pill">Partie ${sec}</span><h2>${title}</h2>${sub?`<p class="sub">${sub}</p>`:""}</div>`:""}${body}<footer><span>${esc(fullName())} · ${esc(st.date||today())}</span><span>${pg}</span></footer></section>`};
const fullName=()=>[st.first,st.last].filter(Boolean).join(" ")||(st.demo?"Camille Exemple":"Candidat");
const today=()=>new Date().toLocaleDateString("fr-FR");
const cover=(t,s)=>`<section class="page cover"><div class="cv"><div class="brand">AI<b>DEO</b></div><div><p class="kick">${s}</p><h1>${t}</h1><p class="who">${esc(fullName())}</p><p class="date">Test complété le ${esc(st.date||today())}</p></div><p class="proto">Prototype de démonstration · scores non étalonnés</p></div></section>`;
const gauge=(v,l,r)=>`<div class="gauge"><div class="gt"><i style="left:${Math.max(2,Math.min(98,v))}%"></i></div><div class="gl"><span>${l}</span><span>${r}</span></div></div>`;
function histSVG(n){
  const W=600,H=230,bw=W/10;let g="";const mx=20;
  DIST.forEach((d,i)=>{const h=d/mx*150,x=i*bw+8,on=i+1===n;
    g+=`<rect x="${x}" y="${H-40-h}" width="${bw-16}" height="${h}" rx="6" fill="${on?"#fc8902":i+1<n?"#9fded8":"#e3e7ea"}"/>`+
       `<text x="${x+(bw-16)/2}" y="${H-46-h}" text-anchor="middle" font-size="12" fill="#5b6670">${d} %</text>`+
       `<text x="${x+(bw-16)/2}" y="${H-18}" text-anchor="middle" font-size="15" font-weight="${on?800:600}" fill="${on?"#fc8902":"#1f262a"}">${i+1}</text>`});
  return `<svg viewBox="0 0 ${W} ${H}" class="hist" role="img" aria-label="Répartition des notes de 1 à 10, note obtenue ${n}">${g}</svg>`;
}
function pathSVG(log){
  const W=600,H=200,step=(W-60)/(NITEM-1);let g="";
  for(let L=1;L<=5;L++){const y=H-30-(L-1)*35;g+=`<line x1="40" x2="${W-10}" y1="${y}" y2="${y}" stroke="#eef1f3"/><text x="30" y="${y+4}" text-anchor="end" font-size="11" fill="#6b767d">${L}</text>`}
  const pts=log.map((x,i)=>[50+i*step,H-30-(x.level-1)*35]);
  g+=`<polyline points="${pts.map(p=>p.join(",")).join(" ")}" fill="none" stroke="#1f262a" stroke-width="2"/>`;
  log.forEach((x,i)=>{const [px,py]=pts[i];g+=`<circle cx="${px}" cy="${py}" r="8" fill="${x.ok?"#26c2b7":x.skip?"#fff":"#fc8902"}" stroke="${x.skip?"#9aa5ab":"#fff"}" stroke-width="2"/><text x="${px}" y="${H-6}" text-anchor="middle" font-size="11" fill="#6b767d">${i+1}</text>`});
  return `<svg viewBox="0 0 ${W} ${H}" class="hist" role="img" aria-label="Parcours adaptatif">${g}</svg>`;
}
const MX=(xl,yl,names,me,txts)=>{const cell=j=>`<div class="mc ${j===me?"me":""}"><b>${names[j]}</b>${j===me?`<span>${tx(txts[j])}</span>`:""}</div>`;
  return `<div class="mx"><div class="ay">${yl}</div><div class="mg">${cell(2)}${cell(0)}${cell(3)}${cell(1)}</div><div class="ax">${xl} →</div></div>`};
/* quadrants : 0 haut-droite, 1 bas-droite, 2 haut-gauche, 3 bas-gauche */
const ACT={n:["Approche éclair","Approche intuitive","Approche méthodique","Approche prudente"],
  p:["{P} va vite et juste : {il} repère rapidement la logique d'un problème et s'y fie à bon escient.","{P} répond vite et se fie à sa première impression, au prix de quelques erreurs.","{P} prend le temps d'analyser avant de répondre, ce qui lui assure une bonne fiabilité.","{P} avance pas à pas et a besoin de temps pour trouver ses repères face à un problème nouveau."],
  c:[["Comprend vite les situations nouvelles","Décide rapidement avec un bon niveau de fiabilité","Garde de l'aisance sous la pression du temps"],["Réagit rapidement face à l'imprévu","Ose proposer une réponse sans attendre","Avance même avec une information incomplète"],["Vérifie ses hypothèses avant de conclure","Produit un travail fiable","Analyse les problèmes en profondeur"],["Prend le temps de comprendre avant d'agir","Évite les décisions hâtives","Progresse avec des exemples et de la méthode"]],
  x:[["Peut s'impatienter face aux personnes plus lentes","Peut sous-estimer les détails d'un dossier"],["Peut conclure trop vite et laisser passer des erreurs","Gagne à se relire sur les sujets à fort enjeu"],["Peut manquer de temps dans l'urgence","Peut chercher une certitude que la situation n'offre pas"],["Peut être mis en difficulté par l'urgence","A besoin de consignes claires et d'exemples"]]};
const LRN={n:["Apprentissage autonome","Apprentissage par l'action","Apprentissage par la compréhension","Apprentissage guidé"],
  p:["{P} assimile vite des notions complexes et peut apprendre en autonomie, à partir de documents ou de situations nouvelles.","{P} apprend en faisant : des mises en situation courtes et concrètes lui conviennent mieux que la théorie.","{P} apprend en profondeur : {il} a besoin de comprendre la logique d'ensemble et de prendre le temps d'approfondir.","{P} apprend mieux avec un accompagnement : des étapes progressives, des exemples et de la répétition."],
  t:[["Lui confier des sujets nouveaux à défricher","Proposer des ressources en autonomie","Lui donner des responsabilités d'expertise"],["Privilégier les mises en pratique et les cas réels","Formats courts, retours immédiats","Apprendre avec un pair expérimenté"],["Expliquer le pourquoi avant le comment","Prévoir du temps pour approfondir","Proposer des supports écrits structurés"],["Découper les apprentissages en étapes","Montrer des exemples, puis faire faire","Prévoir des points de suivi réguliers"]]};
function renderReport(){
  const el=$("v-report");
  if(!st.done){el.innerHTML=`<div class="empty"><h2>Le rapport apparaîtra à la fin du test</h2><p>${st.log.length} questions sur ${NITEM} pour l'instant.</p><div class="row"><button class="cta" id="e-go">Aller au test</button><button class="ghost" id="e-demo">Voir un profil d'exemple</button></div></div>`;$("e-go").onclick=()=>show("test");$("e-demo").onclick=demo;return}
  const R=compute();pg=0;
  const qa=R.fast&&R.acc?0:R.fast?1:R.acc?2:3, ql=R.hiLv&&R.fast?0:R.fast?1:R.hiLv?2:3;
  const band=R.n<=3?"un raisonnement qui gagne à s'appuyer sur des consignes claires et des exemples":R.n<=7?"une aisance dans la moyenne pour traiter des informations nouvelles":"une grande aisance pour traiter des informations nouvelles et complexes";
  const sup=[],risk=[];
  if(R.acc)sup.push("Fiabilité : la plupart de ses réponses sont justes.");else risk.push("Précision : une part importante de réponses inexactes ; à vérifier sur des sujets à fort enjeu.");
  if(R.fast)sup.push("Rapidité : traite les problèmes en peu de temps.");else risk.push("Rythme : a besoin de temps pour trouver la solution, ce qui peut gêner dans l'urgence.");
  if(R.maxOk>=4)sup.push("Complexité : résout des problèmes de niveau "+R.maxOk+" sur 5.");else if(R.maxOk<=2)risk.push("Complexité : à l'aise sur les problèmes simples, moins sur les problèmes à plusieurs règles.");
  if(R.skip===0)sup.push("Persévérance : a répondu à toutes les questions.");else if(R.skip>=3)risk.push("Abandon : "+R.skip+" questions passées ou sans réponse dans le temps imparti.");
  if(Math.abs(R.mat-R.ser)>=.34)(R.mat>R.ser?sup:sup).push(R.mat>R.ser?"Plus à l'aise avec les formes (logique visuelle) qu'avec les nombres.":"Plus à l'aise avec les nombres qu'avec les formes (logique visuelle).");
  if(!risk.length)risk.push("Aucun facteur de risque marqué sur ce test.");
  let h=cover("Potentiel de raisonnement","Test de raisonnement");pg=1;
  h+=page(0,"","",`<div class="ph"><span class="pill">Introduction</span><h2>Ce que contient ce rapport</h2></div>
   <p class="lead">Ce rapport décrit la façon dont ${esc(fullName())} traite des informations nouvelles : sa capacité à repérer une logique, sa rapidité et sa façon d'aborder un problème.</p>
   <p>Le test est adaptatif : chaque question est choisie en fonction des réponses précédentes, plus difficile après une bonne réponse, plus simple après une erreur. Deux personnes ne voient donc pas les mêmes questions, et la note tient compte de la difficulté des questions réussies. Ce prototype n'est pas encore étalonné : la note est indicative.</p>
   <div class="toc">${["Potentiel de raisonnement","Conditions de passation","Façon d'agir","Prise de décision","Style d'apprentissage","Corrigé"].map((x,i)=>`<div><b>${i+1}</b>${x}</div>`).join("")}</div>`);
  h+=page(1,"Potentiel de raisonnement","Note de 1 à 10",`<div class="score"><strong>${R.n}</strong><span>/10</span></div>
   <p class="lead" style="text-align:center">${tx(`{P} montre ${band}.`)}</p>${histSVG(R.n)}
   <p class="note">La note se lit par rapport à une population de référence : 40 % des personnes obtiennent 5 ou 6, 4 % obtiennent 1 ou 10. La note mesure une aisance à résoudre des problèmes nouveaux à un moment donné ; elle ne mesure ni les connaissances, ni l'expérience, ni la motivation.</p>`);
  h+=page(2,"Conditions de passation","Le parcours du test",`<div class="g2"><div class="card"><h3>Rapidité</h3><p class="big">${Math.round(R.tm)} s</p>${gauge(R.speed,"Posée","Rapide")}<p class="note">Temps médian par question (limite : ${LIMIT} s).</p></div>
   <div class="card"><h3>Précision</h3><p class="big">${Math.round(R.prec*100)} %</p>${gauge(R.prec*100,"Faible","Élevée")}<p class="note">Part de bonnes réponses parmi les questions traitées.</p></div></div>
   <div class="g3">${[[R.ok,"Bonnes réponses","sur "+NITEM+" questions"],[R.skip,"Passées ou hors délai","sans réponse validée"],[R.maxOk||"–","Niveau maximal réussi","sur une échelle de 1 à 5"]].map(([a,b,c])=>`<div class="tile"><strong>${a}</strong><span>${b}</span><small>${c}</small></div>`).join("")}</div>
   <h3>Parcours adaptatif</h3>${pathSVG(st.log)}<div class="legend"><span><i style="background:#26c2b7"></i>Bonne réponse</span><span><i style="background:#fc8902"></i>Erreur</span><span><i style="background:#fff;border:2px solid #9aa5ab"></i>Passée</span></div>
   <p class="note">Durée totale : ${Math.floor(R.tot/60)} min ${String(Math.round(R.tot%60)).padStart(2,"0")}. Chaque point indique le niveau de difficulté de la question posée.</p>`);
  h+=page(3,"Façon d'agir","Rapidité et précision face à un problème",MX("Rapidité","Précision",ACT.n,qa,ACT.p)+`<div class="g2 top"><div><h3 class="ok">Comprendre son comportement</h3><ul class="tl">${ACT.c[qa].map(x=>`<li>${x}</li>`).join("")}</ul></div><div><h3 class="ko">À surveiller</h3><ul class="tl">${ACT.x[qa].map(x=>`<li>${x}</li>`).join("")}</ul></div></div>`);
  h+=page(4,"Prise de décision","Points d'appui et facteurs de risque",`<div class="g2 top"><div><h3 class="ok">Points d'appui</h3><ul class="tl">${(sup.length?sup:["Un profil sans point d'appui marqué sur ce test."]).map(x=>`<li>${x}</li>`).join("")}</ul></div><div><h3 class="ko">Facteurs de risque</h3><ul class="tl">${risk.map(x=>`<li>${x}</li>`).join("")}</ul></div></div>
   <div class="card"><h3>En pratique</h3><p>${tx(qa===0?"{P} peut prendre des décisions rapides sur des sujets nouveaux. Lui laisser de l'autonomie, en gardant un regard sur les détails.":qa===1?"{P} décide vite. Sur les sujets à fort enjeu, prévoir une relecture ou un temps de vérification.":qa===2?"{P} décide avec soin. Lui laisser le temps d'analyser et anticiper les échéances.":"{P} décide mieux avec des repères. Donner des consignes claires, des exemples et du temps.")}</p></div>`);
  h+=page(5,"Style d'apprentissage","Comment {P} apprend le mieux".replace("{P}",esc(P())),MX("Rythme","Complexité maîtrisée",LRN.n,ql,LRN.p)+`<h3 class="ok">Pour l'accompagner</h3><ul class="tl">${LRN.t[ql].map(x=>`<li>${x}</li>`).join("")}</ul>`);
  {const corr=(L,o)=>`<div class="corr">${L.map((x,j)=>{const i=j+o;const it=makeItem(x.level,x.seed,x.kind);return `<div class="ci"><div class="cih"><b>${i+1}</b><span>Niveau ${x.level} · ${x.ok?'<em class="ok">réussie</em>':x.skip?"passée":'<em class="ko">erreur</em>'} · ${String(x.t).replace(".",",")} s</span></div>${itemHTML(it,true)}<p class="note">${it.expl}</p></div>`}).join("")}</div>`;const h1=Math.ceil(st.log.length/2);h+=page(6,"Corrigé","Les questions posées et leurs réponses (1 à "+h1+")",corr(st.log.slice(0,h1),0));h+=page(6,"Corrigé (suite)","Questions "+(h1+1)+" à "+st.log.length,corr(st.log.slice(h1),h1));}
  h+=page(0,"","",`<div class="ph"><span class="pill">À propos</span><h2>Méthode</h2></div>
   <p>Le test comporte ${NITEM} questions de deux types : des tableaux de figures à compléter (logique visuelle) et des suites de nombres. Chaque question est limitée à ${LIMIT} secondes. Les problèmes sont générés automatiquement selon 5 niveaux de difficulté, à partir de règles combinées (forme, nombre, remplissage, couleur, progression).</p>
   <p>La note est estimée avec un modèle de réponse à l'item (modèle de Rasch) : après chaque réponse, le niveau de la personne est réévalué et la question suivante est choisie au plus près de ce niveau. La note de 1 à 10 suit une répartition de référence (2, 4, 9, 15, 20, 20, 15, 9, 4 et 2 %).</p>
   <p><b>Limites du prototype.</b> Les difficultés des questions sont fixées a priori. Il faut les calibrer sur 300 à 500 personnes, puis faire valider le test par un psychométricien, avant tout usage en recrutement. La décision reste humaine.</p>`);
  el.innerHTML=`<div class="rtools"><button class="cta" id="cp-j">Copier la note</button></div>`+h;
  $("cp-j").onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify({nom:fullName(),date:st.date,raisonnement:R.n,approche:ACT.n[qa],apprentissage:LRN.n[ql],rapidite:Math.round(R.speed),precision:Math.round(R.prec*100)},null,2));toast("Note copiée : collez-la dans l'outil d'adéquation")}catch(e){toast("Copie refusée par le navigateur")}};
}

/* ---------- demo ---------- */
function demo(){
  const ab=Math.random()*3-1.5,sp=Math.random();st.seed=Math.floor(Math.random()*1e6);st.log=[];
  for(let i=0;i<NITEM;i++){const L=nextLevel(st.log),p=1/(1+Math.exp(-(ab-BS[L-1])));const ok=Math.random()<p,skip=!ok&&Math.random()<.15;
    st.log.push({level:L,kind:kindOf(i),seed:st.seed+i*101,c:ok?0:1,ok,skip,t:Math.round((8+sp*35+Math.random()*10)*10)/10})}
  st.done=true;st.demo=true;st.first="Camille";st.last="Exemple";st.g=Math.random()<.5?"f":"m";st.phase="run";st.date=today();save();show("report");
}

/* ---------- evenements ---------- */
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>show(b.dataset.v));
const reset=()=>{st={first:"",last:"",g:"m",seed:0,log:[],phase:"intro",tut:0,done:false,demo:false,view:"test",date:""};save()};
$("h-go").onclick=()=>{if(st.demo)reset();show("test")};
$("h-demo").onclick=demo;
$("fn").oninput=e=>{st.first=e.target.value.trim();save()};
$("ln").oninput=e=>{st.last=e.target.value.trim();save()};
document.querySelectorAll('input[name=g]').forEach(r=>r.onchange=()=>{st.g=r.value;save()});
$("start").onclick=()=>{st.phase="tut";st.tut=0;st.log=[];st.done=false;st.demo=false;save();renderTest()};
$("tut-ok").onclick=checkTut;
$("tut-next").onclick=()=>{if(st.tut<TUT.length-1){st.tut++;save();drawTut()}else{st.phase="ready";save();renderTest()}};
$("go").onclick=()=>{st.phase="run";st.seed=Math.floor(Math.random()*1e6);st.log=[];save();renderTest()};
$("q-ok").onclick=()=>{if(placed>=0)answer("ok")};
$("q-skip").onclick=()=>answer("skip");
$("restart").onclick=()=>{const f=st.first,l=st.last,g=st.g;reset();st.first=f;st.last=l;st.g=g;save();renderTest()};
$("see").onclick=()=>show("report");
show(st.view||"home");
