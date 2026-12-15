const TI=Object.fromEntries(T.map(t=>[t.id,t]));
const FEM={"directif":"directive","fédérateur":"fédératrice","Fédérateur":"Fédératrice","Leader":"Leader","centré":"centrée","discret":"discrète","affecté":"affectée","détaché":"détachée","froid":"froide","tranchant":"tranchante","réticent":"réticente","pressé":"pressée","contrôlé":"contrôlée","distant":"distante","impliqué":"impliquée","lent":"lente","déstabilisé":"déstabilisée","Exigeant":"Exigeante","seul":"seule",
 "Pionnier":"Pionnière","Animateur":"Animatrice","Fédérateur":"Fédératrice","Médiateur":"Médiatrice","Organisateur":"Organisatrice","Bâtisseur":"Bâtisseuse","Polyvalent":"Polyvalente",
 "Décidé":"Décidée","Persuasif":"Persuasive","Entraînant":"Entraînante","Chaleureux":"Chaleureuse","Ouvert":"Ouverte","Rassembleur":"Rassembleuse","Patient":"Patiente","Conciliant":"Conciliante","Posé":"Posée","Rigoureux":"Rigoureuse","Prudent":"Prudente","Précis":"Précise","Structuré":"Structurée","Concret":"Concrète","Déterminé":"Déterminée","Nuancé":"Nuancée",
 "Réseauteur":"Réseauteuse","Attentionné":"Attentionnée","Réservé":"Réservée","Coéquipier":"Coéquipière","Indépendant":"Indépendante","Argumentateur":"Argumentatrice","Discret":"Discrète","Convaincu":"Convaincue","Sûr":"Sûre","Ouvert":"Ouverte","engagé":"engagée","Ambitieux":"Ambitieuse","Régulier":"Régulière","Équilibré":"Équilibrée","Organisé":"Organisée","réactif":"réactive","Réfléchi":"Réfléchie","Intuitif":"Intuitive","Innovant":"Innovante","Créatif":"Créative","Explorateur":"Exploratrice","Attaché":"Attachée","Audacieux":"Audacieuse","Réactif":"Réactive","Spontané":"Spontanée"};
let st={first:"",last:"",g:"m",ans:[],t0:0,done:false,demo:false,view:"home",date:""};
const KEY="aideo-personnalite-v2";
try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(s)st=Object.assign(st,s)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const toast=m=>{const t=$("toast");t.textContent=m;t.classList.add("on");setTimeout(()=>t.classList.remove("on"),2200)};
const P=()=>st.first||(st.demo?"Camille":"La personne");
function tx(s){
  const f=st.g==="f";let o=String(s).replace(/\{P\}/g,esc(P())).replace(/\{il\}/g,f?"elle":"il").replace(/\{lui\}/g,f?"elle":"lui").replace(/\{le\}/g,f?"la":"le");
  if(f)o=o.replace(/[A-Za-zÀ-ÿ]+/g,w=>FEM[w]||w);
  return o;
}
const LV=s=>s<=4?"Peu mobilisé":s<=6?"Mobilisable":"Naturel";
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const clamp=v=>Math.max(1,Math.min(10,Math.round(v)));

/* ---------- calcul ---------- */
function compute(){
  const acc={},lat={};T.forEach(t=>{acc[t.id]=0;lat[t.id]=[]});
  PAIRS.forEach((p,i)=>{const a=st.ans[i];if(!a)return;
    const A=S[p[0]][p[1]],B=S[p[2]][p[3]];
    const selA=a.c===0||a.c===2,selB=a.c===1||a.c===2;
    acc[p[0]]+=selA?A[1]:-A[1];acc[p[2]]+=selB?B[1]:-B[1];
    lat[p[0]].push(a.t);lat[p[2]].push(a.t)});
  const sc={},mode={};
  T.forEach(t=>{const n=lat[t.id].length||1;sc[t.id]=clamp(5.5+2*(acc[t.id]/n)/0.45);
    const l=[...lat[t.id]].sort((a,b)=>a-b),med=l.length?l[Math.floor(l.length/2)]:4000;mode[t.id]=med<2500?"reflexe":med>6000?"reflechi":"spontane"});
  const tot=st.ans.reduce((a,b)=>a+(b?b.t:0),0);
  const cnt={reflexe:0,spontane:0,reflechi:0};Object.values(mode).forEach(m=>cnt[m]++);
  const fam=FAM.map((f,i)=>avg(T.filter(t=>t.f===i).map(t=>sc[t.id])));
  const X=avg(["soc","bie","con","coo"].map(k=>sc[k]))-avg(["org","pru","cur","fia"].map(k=>sc[k]));
  const Y=avg(["aff","ene","amb"].map(k=>sc[k]))-avg(["pru","mod"].map(k=>sc[k]));
  const mag=Math.hypot(X,Y);let ang=(Math.atan2(X,Y)*180/Math.PI+360)%360;const sty=mag<0.9?8:Math.round(ang/45)%8;
  const tal=TAL.map(x=>{const v=avg(x.ids.map(k=>sc[k]));return {...x,v,l:TLV.findIndex(l=>v>=l[1])}});
  const risk=RISK.map(r=>{const v=avg(r.ids.map(([k,s])=>s>0?sc[k]:11-sc[k]));return {...r,v,l:v>=8.5?2:v>=7?1:0}});
  return {sc,mode,cnt,tot,fam,X,Y,mag,ang,sty,tal,risk};
}

/* ---------- vues ---------- */
function show(v){
  st.view=v;save();
  for(const x of ["home","test","report","cc"])$("v-"+x).hidden=x!==v;
  document.querySelectorAll("nav button").forEach(b=>b.setAttribute("aria-current",b.dataset.v===v));
  document.body.dataset.v=v;
  if(v==="test")renderTest();if(v==="report")renderReport();if(v==="cc")renderCC();
  scrollTo(0,0);
}
const needDone=el=>{el.innerHTML=`<div class="empty"><h2>Le rapport apparaîtra à la fin du questionnaire</h2><p>${st.ans.filter(Boolean).length} réponses sur ${PAIRS.length} pour l'instant.</p><div class="row"><button class="cta" id="e-go">Aller au questionnaire</button><button class="ghost" id="e-demo">Voir un profil d'exemple</button></div></div>`;$("e-go").onclick=()=>show("test");$("e-demo").onclick=demo};

/* ---------- test ---------- */
let shownAt=0;
function renderTest(){
  if(st.done){$("t-intro").hidden=true;$("t-run").hidden=true;$("t-end").hidden=false;return}
  $("t-end").hidden=true;
  const started=st.ans.length>0||st.t0>0;
  $("t-intro").hidden=started;$("t-run").hidden=!started;
  $("fn").value=st.first;$("ln").value=st.last;document.querySelectorAll('input[name=g]').forEach(r=>r.checked=r.value===st.g);
  if(started)drawPair();
}
function drawPair(){
  const i=st.ans.length;if(i>=PAIRS.length){st.done=true;st.date=new Date().toLocaleDateString("fr-FR");save();renderTest();return}
  const p=PAIRS[i],A=S[p[0]][p[1]][0],B=S[p[2]][p[3]][0];
  $("pa").textContent=A;$("pb").textContent=B;
  $("qcount").textContent=(i+1)+" / "+PAIRS.length;
  $("qbar").style.width=(i/PAIRS.length*100)+"%";
  $("undo").disabled=i===0;
  const s=$("stage");s.classList.remove("out");void s.offsetWidth;s.classList.add("in");
  shownAt=performance.now();
}
function pick(c){
  if(st.done||!$("v-test")||$("t-run").hidden)return;
  const t=Math.round(performance.now()-shownAt);
  st.ans.push({c,t:Math.min(t,30000)});save();
  const s=$("stage");s.classList.remove("in");s.classList.add("out");
  const btn=c===0?$("pa"):c===1?$("pb"):null;if(btn){btn.classList.add("picked");setTimeout(()=>btn.classList.remove("picked"),260)}
  setTimeout(drawPair,matchMedia("(prefers-reduced-motion: reduce)").matches?0:230);
}

/* ---------- graphiques ---------- */
function radarSVG(R){
  const W=560,c=W/2,r0=60,r1=200,n=T.length,ang=i=>(-90+i*360/n)*Math.PI/180;
  let g="";
  for(let k=1;k<=10;k++){const r=r0+(r1-r0)*k/10;g+=`<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#e3e6e8" stroke-width="${k===4||k===6?1.6:1}"/>`}
  g+=`<circle cx="${c}" cy="${c}" r="${r0+(r1-r0)*0.4}" fill="#f4f6f7" opacity=".6"/>`;
  FAM.forEach((f,fi)=>{const ids=T.map((t,i)=>[t,i]).filter(x=>x[0].f===fi);const a0=ang(ids[0][1])-Math.PI/n,a1=ang(ids[ids.length-1][1])+Math.PI/n,rr=r1+14;
    g+=`<path d="M${c+rr*Math.cos(a0)} ${c+rr*Math.sin(a0)} A${rr} ${rr} 0 0 1 ${c+rr*Math.cos(a1)} ${c+rr*Math.sin(a1)}" fill="none" stroke="${f.c}" stroke-width="10" stroke-linecap="butt"/>`});
  T.forEach((t,i)=>{const a=ang(i);g+=`<line x1="${c+r0*Math.cos(a)}" y1="${c+r0*Math.sin(a)}" x2="${c+r1*Math.cos(a)}" y2="${c+r1*Math.sin(a)}" stroke="#d6dbde"/>`;
    const lr=r1+34,x=c+lr*Math.cos(a),y=c+lr*Math.sin(a),anc=Math.abs(Math.cos(a))<.2?"middle":Math.cos(a)>0?"start":"end";
    const w=t.n.split(" ");const lines=w.length>2?[w.slice(0,2).join(" "),w.slice(2).join(" ")]:t.n.length>14&&w.length===2?w:[t.n];
    g+=`<text x="${x}" y="${y-(lines.length-1)*6}" text-anchor="${anc}" font-size="11.5" fill="#1f262a">${lines.map((l,j)=>`<tspan x="${x}" dy="${j?12:0}">${l}</tspan>`).join("")}</text>`});
  const pts=T.map((t,i)=>{const a=ang(i),r=r0+(r1-r0)*R.sc[t.id]/10;return [c+r*Math.cos(a),c+r*Math.sin(a)]});
  g+=`<polygon points="${pts.map(p=>p.join(",")).join(" ")}" fill="rgba(38,194,183,.22)" stroke="#127f78" stroke-width="2.5" stroke-linejoin="round"/>`;
  pts.forEach((p,i)=>{g+=`<circle cx="${p[0]}" cy="${p[1]}" r="11" fill="#fff" stroke="${FAM[T[i].f].c}" stroke-width="2.5"/><text x="${p[0]}" y="${p[1]+4}" text-anchor="middle" font-size="11" font-weight="700" fill="#1f262a">${R.sc[T[i].id]}</text>`});
  return `<svg viewBox="-60 -10 ${W+120} ${W+20}" class="radar" role="img" aria-label="Radar des 20 traits">${g}</svg>`;
}
function wheelSVG(R){
  const c=170,r=140,cols=["#fc8902","#f6a64a","#26c2b7","#5fd0c7","#2f80ed","#6aa7f2","#7a6ff0","#a49cf5"];
  let g="";
  for(let i=0;i<8;i++){const a0=(-90+i*45-22.5)*Math.PI/180,a1=(-90+i*45+22.5)*Math.PI/180;
    g+=`<path d="M${c} ${c} L${c+r*Math.cos(a0)} ${c+r*Math.sin(a0)} A${r} ${r} 0 0 1 ${c+r*Math.cos(a1)} ${c+r*Math.sin(a1)}Z" fill="${cols[i]}" opacity="${i===R.sty?1:.28}" stroke="#fff" stroke-width="2"/>`;
    const am=(-90+i*45)*Math.PI/180,lr=r*.7;g+=`<text x="${c+lr*Math.cos(am)}" y="${c+lr*Math.sin(am)+4}" text-anchor="middle" font-size="11" font-weight="700" fill="${i===R.sty?"#fff":"#1f262a"}">${tx(STY[i].n)}</text>`}
  g+=`<circle cx="${c}" cy="${c}" r="34" fill="#fff" stroke="#e3e6e8"/><text x="${c}" y="${c+4}" text-anchor="middle" font-size="10" fill="#5b6670">${tx("Polyvalent")}</text>`;
  const k=Math.min(1,R.mag/4)*(r-18),a=(R.ang-90)*Math.PI/180;const px=c+(R.sty===8?0:k*Math.cos(a)),py=c+(R.sty===8?0:k*Math.sin(a));
  g+=`<circle cx="${px}" cy="${py}" r="13" fill="#1f262a" stroke="#fff" stroke-width="3"/><text x="${px}" y="${py+4}" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">${esc(initials())}</text>`;
  g+=`<text x="${c}" y="12" text-anchor="middle" font-size="11" fill="#5b6670">Rythme affirmé</text><text x="${c}" y="${2*c-2}" text-anchor="middle" font-size="11" fill="#5b6670">Rythme posé</text><text x="${2*c+4}" y="${c+4}" font-size="11" fill="#5b6670">Personnes</text><text x="-4" y="${c+4}" text-anchor="end" font-size="11" fill="#5b6670">Tâches</text>`;
  return `<svg viewBox="-70 0 480 345" class="wheel" role="img" aria-label="Roue des styles">${g}</svg>`;
}
const initials=()=>((st.first||P())[0]+(st.last||"")[0]||"").toUpperCase();
const gauge=(v,l,r)=>`<div class="gauge"><div class="gt"><i style="left:${Math.max(2,Math.min(98,v))}%"></i></div><div class="gl"><span>${l}</span><span>${r}</span></div></div>`;

/* ---------- rapport complet ---------- */
let pg=0;
const page=(sec,title,sub,body,cls="")=>{pg++;return `<section class="page ${cls}">${sec?`<div class="ph"><span class="pill">Partie ${sec}</span><h2>${title}</h2>${sub?`<p class="sub">${sub}</p>`:""}</div>`:""}${body}<footer><span>${esc(fullName())} · ${esc(st.date||today())}</span><span>${pg}</span></footer></section>`};
const fullName=()=>[st.first,st.last].filter(Boolean).join(" ")||(st.demo?"Camille Exemple":"Candidat");
const today=()=>new Date().toLocaleDateString("fr-FR");
const cover=(t,s)=>`<section class="page cover"><div class="cv"><div class="brand">AI<b>DEO</b></div><div><p class="kick">${s}</p><h1>${t}</h1><p class="who">${esc(fullName())}</p><p class="date">Questionnaire complété le ${esc(st.date||today())}</p></div><p class="proto">Prototype de démonstration · scores non étalonnés</p></div></section>`;
function renderReport(){
  const el=$("v-report");if(!st.done){needDone(el);return}
  const R=compute();pg=0;const s=R.sc;
  const top=[...T].sort((a,b)=>s[b.id]-s[a.id]);
  const talents=top.filter(t=>s[t.id]>=7).slice(0,9);
  const vig=[...T.filter(t=>s[t.id]>=9).map(t=>t.vh),...T.filter(t=>s[t.id]<=2).map(t=>t.vl),...R.risk.filter(r=>r.l>0).map(r=>r.n+" : "+r.d.charAt(0).toLowerCase()+r.d.slice(1))];
  const theme=th=>{const ids=[...th.ids].sort((a,b)=>Math.abs(s[b]-5.5)-Math.abs(s[a]-5.5)).slice(0,5);return ids.map(k=>{const t=TI[k],v=s[k];return t.t[v<=4?0:v<=6?1:2]}).map(tx).join(" ")};
  const sty=STY[R.sty];
  const durMin=R.tot/60000,durPct=100-Math.max(0,Math.min(100,(durMin-3)/9*100)),spont=(R.cnt.reflexe+R.cnt.spontane*0.5)/T.length*100;
  let h=cover("Profil de personnalité","Analyse complète");pg=1;
  h+=page(0,"","",`<div class="ph"><span class="pill">Introduction</span><h2>Ce que contient ce rapport</h2></div>
   <p class="lead">Ce rapport s'appuie sur les réponses de ${esc(fullName())} au questionnaire de personnalité AIDEO. Il décrit sa manière habituelle de se comporter en situation professionnelle et les comportements qu'${tx("{il}")} a le plus de chances d'adopter.</p>
   <p>Trois précautions de lecture. D'abord, un profil se lit toujours au regard du poste et de l'environnement de travail : aucun trait n'est bon ou mauvais en soi. Ensuite, le rapport reflète la perception que la personne a d'elle-même ; il gagne à être confronté à des faits lors d'un entretien. Enfin, ce prototype n'est pas encore étalonné sur une population de référence : les notes sont indicatives.</p>
   <div class="toc">${["Conditions de passation","Style de personnalité","Profil radar","Synthèse du profil","Analyse approfondie","Analyse par traits","Carte des talents","Points d'alerte"].map((x,i)=>`<div><b>${i+1}</b>${x}</div>`).join("")}</div>`);
  h+=page(1,"Conditions de passation","Comment le questionnaire a été rempli",`
   <div class="g2"><div class="card"><h3>Durée</h3><p class="big">${Math.floor(durMin)} min ${String(Math.round(durMin%1*60)).padStart(2,"0")}</p>${gauge(durPct,"Lent","Rapide")}<p class="note">Durée habituelle : 6 à 10 minutes.</p></div>
   <div class="card"><h3>Spontanéité</h3><p class="big">${Math.round(spont)} %</p>${gauge(spont,"Réfléchie","Spontanée")}<p class="note">Part des réponses données rapidement.</p></div></div>
   <div class="g3">${[["reflechi","Réponses réfléchies","Plus de 6 secondes en moyenne"],["spontane","Réponses spontanées","Entre 2,5 et 6 secondes"],["reflexe","Réponses réflexes","Moins de 2,5 secondes"]].map(([k,l,d])=>`<div class="tile"><strong>${R.cnt[k]}</strong><span>${l}</span><small>${d} · nombre de traits concernés</small></div>`).join("")}</div>
   <p>Un trait répondu de façon réflexe correspond généralement à une tendance profonde et stable. Un trait répondu de façon réfléchie traduit plutôt un comportement que la personne ajuste selon le contexte.</p>`);
  h+=page(2,"Style de personnalité","La façon dont "+esc(P())+" se présente aux autres",`
   <div class="g2 mid">${wheelSVG(R)}<div><p class="kick">Style dominant</p><h3 class="stn">${tx(sty.n)}</h3><div class="chips">${sty.k.map(k=>`<span>${tx(k)}</span>`).join("")}</div><p>${tx(sty.p)}</p></div></div>
   <p class="note">La roue croise deux axes : le rythme (affirmé ou posé) et l'orientation (vers les personnes ou vers les tâches). Plus le point est loin du centre, plus le style est marqué.</p>`);
  h+=page(3,"Profil radar","Les 20 traits en un coup d'œil",`${radarSVG(R)}
   <div class="g3 key">${[["1 à 4","Peu mobilisé","Comportements que la personne adopte rarement."],["5 et 6","Mobilisable","Comportements adoptés si la situation l'exige."],["7 à 10","Naturel","Comportements adoptés dans presque toutes les situations."]].map(([a,b,c])=>`<div class="tile"><strong>${a}</strong><span>${b}</span><small>${c}</small></div>`).join("")}</div>
   <div class="legend">${FAM.map(f=>`<span><i style="background:${f.c}"></i>${f.n}</span>`).join("")}</div>`);
  h+=page(4,"Synthèse du profil","Talents et points de vigilance",`<div class="g2 top"><div><h3 class="ok">Talents</h3><ul class="tl">${talents.map(t=>`<li>${t.tal}</li>`).join("")||"<li>Aucun trait n'atteint 7 : un profil équilibré, sans comportement dominant.</li>"}</ul></div>
   <div><h3 class="ko">Points de vigilance</h3><ul class="tl">${vig.slice(0,8).map(v=>`<li>${v}</li>`).join("")||"<li>Aucun point de vigilance marqué.</li>"}</ul></div></div>`);
  h+=page(5,"Analyse approfondie","Le profil raconté",THEMES.map(th=>`<div class="theme"><h3>${th.n}</h3><p class="q">${tx(th.q)}</p><p>${theme(th)}</p></div>`).join(""));
  h+=page(6,"Analyse par traits","Les 20 traits regroupés en 5 familles",`<div class="fams">${FAM.map((f,fi)=>`<div class="fb"><h3 style="color:${f.c}">${f.n} <small>${R.fam[fi].toFixed(1).replace(".",",")}</small></h3>${T.filter(t=>t.f===fi).map(t=>`<div class="tb"><span>${t.d}</span><div class="bt"><i style="width:${s[t.id]*10}%"></i></div><b>${s[t.id]}</b><em title="${R.mode[t.id]==="reflexe"?"Réponse réflexe":R.mode[t.id]==="reflechi"?"Réponse réfléchie":""}">${R.mode[t.id]==="reflexe"?"⚡":R.mode[t.id]==="reflechi"?"◷":""}</em></div>`).join("")}</div>`).join("")}</div>
   <p class="note">⚡ trait répondu de façon réflexe, plutôt stable · ◷ trait répondu de façon réfléchie, plutôt ajusté au contexte.</p>`);
  h+=page(7,"Carte des talents","15 talents professionnels",`<div class="tc">${TALROWS.map((rn,ri)=>`<div class="tr"><b>${rn}</b>${R.tal.filter(x=>x.r===ri).map(x=>`<div class="tal"><i style="--s:${[1,.85,.7,.55,.42][x.l]};background:${TLV[x.l][2]}"></i><span>${x.n}</span><small>${TLV[x.l][0]}</small></div>`).join("")}</div>`).join("")}</div>
   <div class="legend">${TLV.map(l=>`<span><i style="background:${l[2]}"></i>${l[0]}</span>`).join("")}</div>
   <p class="note">Chaque talent combine deux ou trois traits. Une fois l'outil étalonné, les niveaux correspondront à des tranches de la population (par exemple, « Signature » pour les 10 % les plus marqués).</p>`);
  h+=page(8,"Points d'alerte","Analyse des facteurs de risque",`<div class="scroll"><table class="rk"><thead><tr><th>Facteur de risque</th><th>Faible</th><th>Modéré</th><th>Élevé</th></tr></thead><tbody>${R.risk.map(r=>`<tr><td><b>${r.n}</b><small>${r.d}</small></td>${[0,1,2].map(l=>`<td class="${r.l===l?"on l"+l:""}">${r.l===l?["Faible","Modéré","Élevé"][l]:""}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
   <div class="g3 key">${[["Faible","Environ 75 % des personnes. Pas de vigilance particulière."],["Modéré","Environ 20 % des personnes. À garder en tête."],["Élevé","Environ 5 % des personnes. Demande une attention particulière."]].map(([a,b])=>`<div class="tile"><span>${a}</span><small>${b}</small></div>`).join("")}</div>`);
  h+=page(0,"","",`<div class="ph"><span class="pill">À propos</span><h2>Méthode</h2></div>
   <p>Le questionnaire présente 70 paires d'affirmations. Pour chaque paire, la personne choisit celle qui lui ressemble le plus, les deux, ou aucune. Ce format en choix forcé limite les réponses flatteuses. Les 20 traits correspondent à 20 facettes du modèle des cinq grands facteurs de personnalité (Big Five), chacun mesuré par 7 comparaisons.</p>
   <p>Les affirmations proviennent de l'International Personality Item Pool (IPIP-NEO, domaine public), dans la traduction française du projet open source b5-johnson-120 (licence MIT), légèrement adaptée au contexte professionnel. Les textes du rapport sont rédigés par AIDEO et assemblés automatiquement à partir des scores.</p>
   <p><b>Limites du prototype.</b> Les notes de 1 à 10 reposent sur une norme provisoire. Un étalonnage sur 300 à 500 personnes, puis une validation par un psychométricien, sont nécessaires avant tout usage en recrutement. Ce rapport est une aide au dialogue : la décision reste humaine (AI Act, RGPD).</p>`);
  el.innerHTML=`<div class="rtools"><button class="cta" id="cp-j">Copier les scores</button><button class="ghost" id="to-cc">Voir les comportements clés</button></div>`+h;
  $("cp-j").onclick=()=>copyScores(R);$("to-cc").onclick=()=>show("cc");
}
async function copyScores(R){try{await navigator.clipboard.writeText(JSON.stringify({nom:fullName(),date:st.date,scores:Object.fromEntries(T.map(t=>[t.n,R.sc[t.id]]))},null,2));toast("Scores copiés : collez-les dans l'outil d'adéquation")}catch(e){toast("Copie refusée par le navigateur")}}

/* ---------- comportements clés ---------- */
function renderCC(){
  const el=$("v-cc");if(!st.done){needDone(el);return}
  const R=compute(),s=R.sc;pg=0;
  let h=cover("Comportements clés","Profil de personnalité");pg=1;
  h+=page(0,"","",`<div class="ph"><span class="pill">Introduction</span><h2>Lire les comportements clés</h2></div>
   <p class="lead">Chaque comportement clé croise deux traits de personnalité. Leur combinaison place ${esc(P())} dans l'une des quatre cases d'une matrice, chacune décrivant une façon typique d'agir.</p>
   <p>Pour chaque comportement, le rapport présente la case de la personne, ce qui caractérise ce comportement au quotidien, puis ce qui peut se produire à l'excès ou sous stress. Une note de 6 ou plus sur un trait compte comme élevée.</p>
   <div class="toc">${CC.map((m,i)=>`<div><b>${i+1}</b>${m.n}</div>`).join("")}</div>`);
  CC.forEach((m,i)=>{const hx=s[m.x]>=6,hy=s[m.y]>=6,q=hx&&hy?0:hx?1:hy?2:3,c=m.q[q];
    const cell=j=>`<div class="mc ${j===q?"me":""}"><b>${tx(m.q[j][0])}</b>${j===q?`<span>${tx(m.q[j][1])}</span>`:""}</div>`;
    h+=page(i+1,m.n,m.s,`<div class="mx"><div class="ay">${m.yl} <small>${TI[m.y].n} : ${s[m.y]}/10</small></div><div class="mg">${cell(2)}${cell(0)}${cell(3)}${cell(1)}</div><div class="ax">${m.xl} <small>${TI[m.x].n} : ${s[m.x]}/10</small> →</div></div>
     <div class="g2 top"><div><h3 class="ok">Comprendre son comportement</h3><ul class="tl">${c[2].map(b=>`<li>${tx(b)}</li>`).join("")}</ul></div><div><h3 class="ko">À l'excès ou sous stress</h3><ul class="tl">${c[3].map(b=>`<li>${tx(b)}</li>`).join("")}</ul></div></div>`)});
  el.innerHTML=`<div class="rtools"><button class="ghost" id="to-r">Voir l'analyse complète</button></div>`+h;
  $("to-r").onclick=()=>show("report");
}

/* ---------- démo ---------- */
function demo(){
  const bias=Object.fromEntries(T.map(t=>[t.id,Math.random()*2.4-1.2]));
  st.ans=PAIRS.map(p=>{const A=S[p[0]][p[1]],B=S[p[2]][p[3]];const ua=bias[p[0]]*A[1]+(Math.random()-.5),ub=bias[p[2]]*B[1]+(Math.random()-.5);
    let c=ua>ub?0:1;if(Math.random()<.06)c=ua>.6&&ub>.6?2:3;return {c,t:Math.round(1500+Math.random()*7000)}});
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
$("pa").onclick=()=>pick(0);$("pb").onclick=()=>pick(1);$("both").onclick=()=>pick(2);$("none").onclick=()=>pick(3);
$("undo").onclick=()=>{if(st.ans.length){st.ans.pop();save();drawPair()}};
$("restart").onclick=()=>{st.ans=[];st.done=false;st.t0=0;save();renderTest()};
$("see").onclick=()=>show("report");
addEventListener("keydown",e=>{if(st.view!=="test"||$("t-run").hidden||e.target.tagName==="INPUT")return;
  if(e.key==="ArrowLeft"||e.key==="1")pick(0);else if(e.key==="ArrowRight"||e.key==="2")pick(1);else if(e.key.toLowerCase()==="d")pick(2);else if(e.key.toLowerCase()==="a")pick(3)});
show(st.view||"home");
