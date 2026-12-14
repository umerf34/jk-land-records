"use strict";
(() => {
  const by = id => document.getElementById(id);
  const root=document.documentElement, body=document.body;
  const n = Number(body.dataset.lesson || -1), total=20, key="jk-land-study-v1";
  let state={done:{},bookmarks:{},notes:{},checks:{},theme:"",last:1}, available=true;
  try{const old=JSON.parse(localStorage.getItem(key)||"{}"); if(old&&typeof old==="object") for(const p of ["done","bookmarks","notes","checks","theme","last"]){if(old[p]!=null&&typeof old[p]===typeof state[p])state[p]=old[p];}}catch{available=false;}
  function save(){try{localStorage.setItem(key,JSON.stringify(state));return true;}catch{available=false;return false;}}
  function theme(t){root.dataset.theme=t|| (matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");by("theme")?.setAttribute("aria-pressed",String(root.dataset.theme==="dark"));}
  theme(state.theme);by("theme")?.addEventListener("click",()=>{state.theme=root.dataset.theme==="dark"?"light":"dark";theme(state.theme);save();});
  const nav=by("menu"); nav?.addEventListener("click",()=>{const mobile=matchMedia("(max-width: 740px)").matches;if(mobile){body.classList.toggle("show-side");nav.setAttribute("aria-expanded",String(body.classList.contains("show-side")));}else{body.classList.toggle("hide-side");nav.setAttribute("aria-expanded",String(!body.classList.contains("hide-side")));}});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&body.classList.contains("show-side")){body.classList.remove("show-side");nav?.setAttribute("aria-expanded","false");nav?.focus();}});
  by("focus-mode")?.addEventListener("click",()=>{body.classList.toggle("focus");const on=body.classList.contains("focus");by("focus-mode").textContent=on?"Exit reading mode":"Reading mode";by("focus-mode").setAttribute("aria-pressed",String(on));});
  by("full")?.addEventListener("click",async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(root.requestFullscreen)await root.requestFullscreen();else throw Error();}catch{body.classList.add("focus");by("full").textContent="Full screen unavailable";if(by("focus-mode")){by("focus-mode").textContent="Exit reading mode";by("focus-mode").setAttribute("aria-pressed","true");}}});
  by("print")?.addEventListener("click",()=>window.print());
  function renderState(){
    const count=Object.keys(state.done).filter(k=>+k>=1&&+k<=20&&state.done[k]).length;
    for(const p of document.querySelectorAll("progress"))p.value=count;
    for(const el of document.querySelectorAll(".progress-copy"))el.textContent=count+" / "+total+" lessons complete";
    for(const el of document.querySelectorAll("[data-navmark]"))el.textContent=state.done[el.dataset.navmark]?"✓":"";
    for(const [id,field,yes,no] of [["finish","done","Completed ✓","Mark complete"],["bookmark","bookmarks","Bookmarked ★","Bookmark"]]){const el=by(id);if(el){el.setAttribute("aria-pressed",String(!!state[field][n]));el.textContent=state[field][n]?yes:no;}}
    const resume=by("resume");if(resume&&Number.isInteger(state.last)&&state.last>=1&&state.last<=20){resume.href="lesson-"+String(state.last).padStart(2,"0")+".html";resume.textContent=state.last>1?"Resume lesson "+state.last:"Start lesson 1";}
    const shelf=by("shelf");if(shelf){shelf.textContent="";const saved=(window.LAND_INDEX||[]).filter(l=>state.bookmarks[l.n]||(state.notes[l.n]||"").trim());if(!saved.length)shelf.textContent="Bookmark a lesson or save a revision note to find it here.";for(const l of saved){const row=document.createElement("div"),a=document.createElement("a");a.href=l.file;a.textContent=(state.bookmarks[l.n]?"★ ":"")+l.title;row.append(a);if((state.notes[l.n]||"").trim()){const p=document.createElement("p");p.textContent=state.notes[l.n];p.className="help";row.append(p);}shelf.append(row);}}
  }
  if(n>=1){state.last=n;save();}
  for(const [id,field] of [["finish","done"],["bookmark","bookmarks"]])by(id)?.addEventListener("click",()=>{state[field][n]=!state[field][n];save();renderState();if(by("state-status"))by("state-status").textContent=available?"Saved on this browser.":"Browser storage unavailable; changes won’t persist.";});
  const notes=by("notes");if(notes){notes.value=state.notes[n]||"";notes.addEventListener("input",()=>{state.notes[n]=notes.value;const ok=save();by("note-status").textContent=ok?"Saved on this browser.":"Browser storage unavailable; the note won’t persist.";});}
  renderState();
  const selects=[...document.querySelectorAll("[data-check]")];
  function counts(){const e=by("check-count");if(!e)return;const v=selects.map(x=>x.value);e.textContent=v.filter(x=>x==="verified").length+" verified · "+v.filter(x=>x==="").length+" pending · "+v.filter(x=>x==="na").length+" not applicable";if(!available)e.textContent+=" · Browser storage unavailable";}
  for(const box of selects){box.value=state.checks[box.dataset.check]||"";box.addEventListener("change",()=>{state.checks[box.dataset.check]=box.value;save();counts();});}
  counts();
  const q=by("query"),results=by("results"),dialog=by("search-dialog");
  function clean(t){return t.toLowerCase().normalize("NFKC");}
  function search(){
    const tokens=clean(q.value).trim().split(/\s+/u).filter(Boolean).slice(0,12);
    results.replaceChildren();if(!tokens.length){results.textContent="Try “Intikhab”, “Khasra”, “ownership”, or “انتقال”.";return;}
    const matches=(window.LAND_INDEX||[]).filter(l=>tokens.every(w=>clean(l.title+" "+l.text).includes(w))).sort((a,b)=>tokens.filter(w=>clean(b.title).includes(w)).length-tokens.filter(w=>clean(a.title).includes(w)).length||a.n-b.n);
    if(!matches.length){results.textContent="No matching lessons. Try a shorter search.";return;}
    for(const l of matches){const a=document.createElement("a"), sub=document.createElement("small"),pos=clean(l.text).indexOf(tokens[0]);a.className="result";a.href=l.file;a.textContent=l.title;sub.textContent=l.text.slice(Math.max(0,pos-55),Math.max(0,pos-55)+145).trim()+"…";a.append(sub);results.append(a);}
  }
  by("open-search")?.addEventListener("click",()=>{dialog.showModal();q.focus();search();});q?.addEventListener("input",search);by("close-search")?.addEventListener("click",()=>dialog.close());
  document.querySelectorAll(".diagram-toggle").forEach(b=>b.addEventListener("click",()=>{const on=b.closest("figure").classList.toggle("expanded");b.setAttribute("aria-expanded",String(on));b.textContent=on?"Reset diagram size":"Enlarge diagram";}));
  document.querySelectorAll(".quiz").forEach(f=>{
    const feedback=f.querySelector(".feedback"),choices=[...f.querySelectorAll("input")];
    f.addEventListener("submit",e=>{e.preventDefault();const selected=choices.filter(x=>x.checked).map(x=>x.value), right=f.dataset.answer.split(",");if(!selected.length){feedback.textContent="Choose an answer first.";feedback.className="feedback bad";return;}const ok=right.length===selected.length && right.every(x=>selected.includes(x));feedback.className="feedback "+(ok?"good":"bad");feedback.textContent=(ok?"Correct. ":"Not quite. Correct answer: "+right.map(x=>choices.find(y=>y.value===x)?.parentElement.textContent.trim()||x).join("; ")+". ")+f.dataset.why;});
    f.addEventListener("reset",()=>{feedback.textContent="";feedback.className="feedback";});
  });
  const fmt=x=>new Intl.NumberFormat("en-IN",{maximumFractionDigits:4}).format(x);
  const unit={kanal:5445,marla:272.25,sarsai:30.25,acre:43560,sqft:1,sqyd:9,sqm:1/.09290304};
  function calculate(id,d){const get=k=>{const s=d.get(k);return typeof s==="string"&&s.trim()!==""?Number(s):NaN;};const finite=(...v)=>v.every(x=>Number.isFinite(x)&&x>=0);
    if(id==="area"){const v=get("amount"), f=unit[d.get("from")], t=unit[d.get("to")];if(!finite(v)||!f||!t)return null;return fmt(v*f/t)+" "+d.get("to")+" ("+fmt(v*f)+" ft²)";}
    if(id==="share"){const a=get("kanal"),m=get("marla"),x=get("numerator"),y=get("denominator");if(!finite(a,m,x,y)||y===0||x>y)return null;let v=(a*20+m)*x/y;return fmt(v)+" Marla ("+fmt(v/20)+" Kanal; "+fmt(v*272.25)+" ft²). This does not locate a physical parcel.";}
    if(id==="plot"){const a=get("a"),b=get("b"),h=get("h"),shape=d.get("shape");if(shape==="trapezium"?!finite(a,b,h):!finite(a,h))return null;let area=shape==="triangle"?a*h/2:shape==="trapezium"?(a+b)*h/2:a*h;return fmt(area)+" ft² ("+fmt(area/272.25)+" Marla).";}
    if(id==="budget"){const p=get("price"),a=get("duty"),b=get("fee"),c=get("extras");if(!finite(p,a,b,c)||a>100||b>100)return null;return "Illustrative total ₹"+fmt(p*(1+a/100+b/100)+c)+"; assumed duty ₹"+fmt(p*a/100)+" and fee ₹"+fmt(p*b/100)+".";}
    if(id==="scale"){const a=get("map"),b=get("ratio");if(!finite(a,b)||b===0)return null;return fmt(a*b/100)+" metres at the entered scale.";}
    return null;
  }
  document.querySelectorAll(".calc").forEach(f=>{const o=f.querySelector("output");const update=()=>{const r=calculate(f.dataset.calc,new FormData(f));o.textContent=r||"Enter valid, non-negative numbers and a non-zero denominator or scale, where applicable.";o.classList.toggle("error",!r);};f.addEventListener("submit",e=>{e.preventDefault();update();});f.addEventListener("input",update);update();});
  if(typeof module!=="undefined") module.exports={calculate};
})();
