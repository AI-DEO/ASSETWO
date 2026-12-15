/* ---------- export PDF A4, page par page ---------- */
{
const LIBS=["https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js","https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"];
let dlNS=null,libP=null;
(async()=>{try{if(window.claude&&window.claude.use)dlNS=await window.claude.use("downloads")}catch(e){}})();
const loadLibs=()=>libP||(libP=LIBS.reduce((p,src)=>p.then(()=>new Promise((ok,ko)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>ko(new Error("lib"));document.head.appendChild(s)})),Promise.resolve()));
const clean=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^\w\- ]+/g," ").replace(/\s+/g," ").trim();
function pdfName(view){const c=view.querySelector(".page.cover");const k1=c&&c.querySelector("h1"),k2=c&&c.querySelector(".kick");const w=c&&c.querySelector(".who");
  return ("AIDEO - "+clean(k1?k1.textContent+(k2?" - "+k2.textContent:""):"Rapport")+(w?" - "+clean(w.textContent):"")).slice(0,120)+".pdf"}
async function exportPDF(view,btn){
  const pages=[...view.querySelectorAll(".page")];if(!pages.length)return;
  const lab=btn.textContent;btn.disabled=true;
  try{btn.textContent="Préparation…";await loadLibs();if(document.fonts&&document.fonts.ready)await document.fonts.ready;
    const {jsPDF}=window.jspdf,doc=new jsPDF({orientation:"p",unit:"mm",format:"a4",compress:true});
    const box=document.createElement("div");box.className="pdfbox";box.style.cssText="position:fixed;left:-12000px;top:0;width:794px;background:#fff;z-index:-1";document.body.appendChild(box);
    for(let i=0;i<pages.length;i++){btn.textContent="Page "+(i+1)+" sur "+pages.length+"…";
      const cl=pages[i].cloneNode(true);cl.classList.add("a4");box.innerHTML="";box.appendChild(cl);
      const cv=await window.html2canvas(cl,{scale:2,backgroundColor:"#ffffff",width:794,windowWidth:794,logging:false,useCORS:true});
      const r=cv.height/cv.width,W=210,H=297;let w=W,h=W*r,x=0;if(h>H){h=H;w=H/r;x=(W-w)/2}
      if(i)doc.addPage();doc.addImage(cv.toDataURL("image/jpeg",.92),"JPEG",x,0,w,h)}
    box.remove();const blob=doc.output("blob"),name=pdfName(view);btn.textContent="Enregistrement…";
    if(dlNS){try{await dlNS.save({filename:name,data:blob});btn.textContent="PDF enregistré"}catch(e){btn.textContent=e&&e.code==="declined"?"Enregistrement annulé":"Téléchargement indisponible ici"}}
    else{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();btn.textContent="PDF prêt"}
  }catch(e){btn.textContent="Échec de l'export, réessayer"}
  setTimeout(()=>{btn.textContent=lab;btn.disabled=false},3500)}
function addBtns(){document.querySelectorAll(".rtools").forEach(t=>{if(t.querySelector(".pdfb"))return;const view=t.parentElement;const n=view.querySelectorAll(".page").length;if(!n)return;
  const b=document.createElement("button");b.className="cta pdfb";b.type="button";b.textContent="Télécharger le PDF A4 ("+n+" pages)";b.onclick=()=>exportPDF(view,b);t.prepend(b)})}
new MutationObserver(addBtns).observe(document.body,{childList:true,subtree:true});addBtns();
/* accès direct : #rapport, #comportements */
const go=()=>{const v={rapport:"report",comportements:"cc"}[location.hash.slice(1)];const b=v&&document.querySelector(`nav button[data-v="${v}"]`);if(b)b.click()};
go();addEventListener("hashchange",go);
}
