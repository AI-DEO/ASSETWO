/* ---------- generateur de problemes ---------- */
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}}
const SHAPES=["cercle","carré","triangle","losange","hexagone"];
const FILLS=["vide","rayé","plein"];
const COLS=["#1f262a","#26c2b7","#fc8902"];
const COLN=["anthracite","turquoise","orange"];
const shuffle=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* attributs : shape(0-4) count(1-4) fill(0-2) col(0-2) rot(0-3, triangle seulement) */
const ATTR=["shape","count","fill","col"];
const ATTRN={shape:"la forme",count:"le nombre de figures",fill:"le remplissage",col:"la couleur"};
function makeMatrix(level,r){
  // nombre de regles variables et types
  const nVar=[1,1,2,2,3][level-1]+(level===5&&r()<.5?1:0);
  const vars=shuffle(ATTR,r).slice(0,Math.min(4,nVar));
  const base={shape:Math.floor(r()*5),count:1+Math.floor(r()*2),fill:Math.floor(r()*3),col:Math.floor(r()*3)};
  const rules={};
  vars.forEach(a=>{
    let type;
    if(a==="count")type=level<=2?"prog":r()<.5?"prog":"dist";
    else type="dist";
    if(level===1&&a!=="count")type=r()<.5?"row":"dist";
    // valeurs a distribuer
    let vals;
    if(a==="shape")vals=shuffle([0,1,2,3,4],r).slice(0,3);
    else if(a==="count")vals=[1,2,3];
    else vals=shuffle([0,1,2],r);
    // dist : carre latin, sens aleatoire ; row : chaque ligne a sa valeur
    const dir=r()<.5?1:2;
    rules[a]={type,vals,dir};
  });
  const cell=(i,j)=>{const c={...base};
    for(const a in rules){const R=rules[a];
      if(R.type==="prog")c.count=1+j+(level>=4?i%2:0);
      else if(R.type==="row")c[a]=R.vals[i];
      else c[a]=R.vals[(j+R.dir*i)%3];}
    return c};
  const grid=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)grid.push(cell(i,j));
  const ans=grid[8];
  // distracteurs : 5 variantes, chacune differe d'un attribut (dont au moins les attributs regles)
  const key=c=>[c.shape,c.count,c.fill,c.col].join("-");
  const seen=new Set([key(ans)]);const opts=[ans];
  const pool=shuffle([...vars,...vars,...ATTR],r);let k=0,guard=0;
  while(opts.length<6&&guard++<200){const a=pool[k++%pool.length];const c={...ans};
    if(a==="shape")c.shape=(c.shape+1+Math.floor(r()*4))%5;
    else if(a==="count")c.count=Math.max(1,Math.min(4,c.count+(r()<.5?-1:1)));
    else c[a]=(c[a]+1+Math.floor(r()*2))%3;
    // parfois deux attributs
    if(level>=3&&r()<.3){const b=vars[Math.floor(r()*vars.length)];if(b==="fill"||b==="col")c[b]=(c[b]+1)%3}
    if(!seen.has(key(c))){seen.add(key(c));opts.push(c)}}
  const order=shuffle(opts.map((_,i)=>i),r);
  const expl=vars.map(a=>{const R=rules[a];
    if(R.type==="prog")return level>=4?"le nombre de figures augmente de 1 d'une colonne à l'autre, avec un décalage d'une ligne sur deux":"le nombre de figures augmente de 1 d'une colonne à l'autre";
    if(R.type==="row")return ATTRN[a]+" est la même sur toute une ligne";
    return ATTRN[a]+" prend trois valeurs différentes sur chaque ligne et chaque colonne"}).join(" ; ");
  return {type:"m",level,grid,opts:order.map(i=>opts[i]),ans:order.indexOf(0),expl:"Règle : "+expl+"."};
}
function makeSeries(level,r){
  const R=()=>r();let s=[],ex="";
  const a0=2+Math.floor(R()*9),k=2+Math.floor(R()*7);
  if(level===1){s=[0,1,2,3,4,5].map(i=>a0+k*i);ex=`on ajoute ${k} à chaque fois`}
  else if(level===2){if(R()<.5){const m=2+Math.floor(R()*2),b=1+Math.floor(R()*4);s=[b];for(let i=1;i<6;i++)s.push(s[i-1]*m);ex=`on multiplie par ${m} à chaque fois`}
    else{const st=40+Math.floor(R()*60);s=[0,1,2,3,4,5].map(i=>st-k*i);ex=`on retire ${k} à chaque fois`}}
  else if(level===3){if(R()<.5){const d=1+Math.floor(R()*3);s=[a0];for(let i=1;i<6;i++)s.push(s[i-1]+d+i-1);ex=`l'écart augmente de 1 à chaque fois (+${d}, +${d+1}, +${d+2}...)`}
    else{const p=2+Math.floor(R()*5);s=[a0];for(let i=1;i<6;i++)s.push(i%2?s[i-1]+p:s[i-1]*2);ex=`on alterne +${p} et ×2`}}
  else if(level===4){if(R()<.5){const b=3+Math.floor(R()*5);const A=[a0,a0+k,a0+2*k],B=[b*3,b*3-2,b*3-4];s=[A[0],B[0],A[1],B[1],A[2],B[2]];ex=`deux suites s'intercalent : l'une ajoute ${k}, l'autre retire 2`}
    else{s=[a0];let d=1+Math.floor(R()*2);for(let i=1;i<6;i++){s.push(s[i-1]+d);d*=2}ex="l'écart double à chaque fois"}}
  else{const t=Math.floor(R()*3);
    if(t===0){const b=1+Math.floor(R()*3),c=1+Math.floor(R()*3);s=[b,c];for(let i=2;i<6;i++)s.push(s[i-1]+s[i-2]);ex="chaque nombre est la somme des deux précédents"}
    else if(t===1){const o=Math.floor(R()*5);s=[1,2,3,4,5,6].map(n=>n*n+o);ex=`ce sont les carrés (1, 4, 9, 16...)${o?` augmentés de ${o}`:""}`}
    else{const d=2+Math.floor(R()*2);s=[a0];let g=1;for(let i=1;i<6;i++){s.push(s[i-1]+g);g+=d}ex=`l'écart augmente de ${d} à chaque fois`}}
  const ans=s[5],shown=s.slice(0,5);
  const cand=new Set([ans]);const opts=[ans];
  const tries=[ans+1,ans-1,ans+2,ans-2,s[4]+(s[4]-s[3]),ans+(s[4]-s[3]),ans*2,ans-(s[4]-s[3]),ans+10,ans-10,Math.round(ans*1.5)];
  for(const v of shuffle(tries,r)){if(opts.length>=6)break;if(v>0&&!cand.has(v)){cand.add(v);opts.push(v)}}
  const order=shuffle(opts.map((_,i)=>i),r);
  return {type:"s",level,seq:shown,opts:order.map(i=>opts[i]),ans:order.indexOf(0),expl:"Règle : "+ex+". La réponse est "+ans+"."};
}
function makeItem(level,seed,kind){const r=rng(seed);return kind==="s"?makeSeries(level,r):makeMatrix(level,r)}

/* ---------- dessin ---------- */
function shapeSVG(c,size){
  const S=size,n=c.count,col=COLS[c.col],uid="p"+Math.random().toString(36).slice(2,8);
  const pos={1:[[.5,.5]],2:[[.3,.5],[.7,.5]],3:[[.5,.28],[.28,.72],[.72,.72]],4:[[.3,.3],[.7,.3],[.3,.7],[.7,.7]]}[n];
  const rr=S*(n===1?.3:n===2?.18:.16);
  const fill=c.fill===0?"#fff":c.fill===2?col:`url(#${uid})`;
  const one=(x,y)=>{const sw=2.4;
    switch(c.shape){
      case 0:return `<circle cx="${x}" cy="${y}" r="${rr}" fill="${fill}" stroke="${col}" stroke-width="${sw}"/>`;
      case 1:return `<rect x="${x-rr*.88}" y="${y-rr*.88}" width="${rr*1.76}" height="${rr*1.76}" fill="${fill}" stroke="${col}" stroke-width="${sw}"/>`;
      case 2:return `<polygon points="${x},${y-rr} ${x+rr*.95},${y+rr*.75} ${x-rr*.95},${y+rr*.75}" fill="${fill}" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round"/>`;
      case 3:return `<polygon points="${x},${y-rr} ${x+rr},${y} ${x},${y+rr} ${x-rr},${y}" fill="${fill}" stroke="${col}" stroke-width="${sw}"/>`;
      default:{const p=[0,1,2,3,4,5].map(k=>{const a=Math.PI/3*k;return (x+rr*Math.cos(a))+","+(y+rr*Math.sin(a))}).join(" ");return `<polygon points="${p}" fill="${fill}" stroke="${col}" stroke-width="${sw}"/>`}}};
  return `<svg viewBox="0 0 ${S} ${S}" aria-hidden="true"><defs><pattern id="${uid}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#fff"/><line x1="0" y1="0" x2="0" y2="6" stroke="${col}" stroke-width="3"/></pattern></defs>${pos.map(([x,y])=>one(x*S,y*S)).join("")}</svg>`;
}
const descr=c=>`${c.count} ${SHAPES[c.shape]}${c.count>1?"s":""} ${COLN[c.col]}, ${FILLS[c.fill]}`;
