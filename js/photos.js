/* ---------- ảnh ---------- */
let photos={}, assets=null, pdb=null, pickSlot=null;
const ID_RE=/^[0-9a-f]{32}$/;
function buildSlots(){
  document.querySelectorAll(".slot").forEach(el=>{
    el.textContent="";
    const ph=document.createElement("div"); ph.className="ph";
    ph.appendChild(icon(el.dataset.icon||"cup",""));
    const t=document.createElement("span"); t.textContent=el.dataset.label||"Chưa có ảnh"; ph.appendChild(t);
    const img=document.createElement("img"); img.alt=el.dataset.label||""; img.hidden=true; img.loading="lazy";
    img.onerror=()=>{img.hidden=true;ph.hidden=false;};
    el.append(ph,img);
  });
}
function paintSlots(){
  document.querySelectorAll(".slot").forEach(el=>{
    const p=photos[el.dataset.slot], img=el.querySelector("img"), ph=el.querySelector(".ph");
    const ok=p&&typeof p.assetId==="string"&&ID_RE.test(p.assetId);
    if(ok){ const src=BLOB(p.assetId); if(img.getAttribute("src")!==src) img.src=src; img.hidden=false; ph.hidden=true; }
    else { img.hidden=true; img.removeAttribute("src"); ph.hidden=false; }
    const isHero=el.dataset.slot==="hero", hv=isHero&&photos.heroVideo&&ID_RE.test(photos.heroVideo.assetId||"")?photos.heroVideo.assetId:null;
    if(isHero){
      let v=el.querySelector("video");
      if(hv){
        if(!v){ v=document.createElement("video"); v.muted=true; v.loop=true; v.playsInline=true; v.setAttribute("playsinline",""); v.setAttribute("aria-hidden","true"); v.preload="metadata"; img.after(v); }
        const src=BLOB(hv); if(v.getAttribute("src")!==src){ v.src=src; if(!matchMedia("(prefers-reduced-motion: reduce)").matches){ v.autoplay=true; v.play().catch(()=>{}); } }
        ph.hidden=true;
      } else if(v){ v.remove(); }
    }
    let t=el.querySelector(".tools");
    if(assets){
      if(!t){ t=document.createElement("div"); t.className="tools"; el.appendChild(t); }
      t.textContent="";
      const label=el.dataset.label||"ảnh";
      if(ok){ const ed=document.createElement("button"); ed.type="button"; ed.className="up"; ed.append(icon("i-crop"),"Chỉnh"); ed.setAttribute("aria-label","Cắt và chỉnh "+label); ed.onclick=()=>editSlot(el.dataset.slot); t.appendChild(ed); }
      const b=document.createElement("button"); b.type="button"; b.className="up"; b.append(icon("i-up"), ok?"Đổi ảnh":"Tải ảnh");
      b.setAttribute("aria-label",(ok?"Đổi ":"Tải ")+label);
      b.onclick=()=>{pickSlot=el.dataset.slot; $("#filePick").value=""; $("#filePick").click();}; t.appendChild(b);
      if(isHero){
        const vb=document.createElement("button"); vb.type="button"; vb.className="up"; vb.append(icon("i-play"), hv?"Đổi video":"Tải video");
        vb.setAttribute("aria-label",(hv?"Đổi":"Tải")+" video nền đầu trang (mp4 hoặc webm, tối đa 20 MB)");
        vb.onclick=()=>{ $("#vidPick").value=""; $("#vidPick").click(); }; t.appendChild(vb);
        if(hv){ const rb=document.createElement("button"); rb.type="button"; rb.className="up"; rb.textContent="Bỏ video";
          rb.onclick=async()=>{ if(rb.dataset.sure!=="1"){ rb.dataset.sure="1"; rb.textContent="Bấm lần nữa để bỏ video"; return; }
            try{ await pdb.doc("photos/heroVideo").delete(); delete photos.heroVideo; paintSlots(); await dropIfUnused([hv]); }catch(err){ flashMsg(el,"Chưa bỏ được video."); } };
          t.appendChild(rb); }
      }
    } else if(t) t.remove();
  });
}
buildSlots(); paintSlots();

/* ---------- trình chỉnh ảnh ---------- */
const ED={img:null,rot:0,flip:false,z:1,ox:0,oy:0,ratio:"slot",slotA:null,W:0,H:0,resolve:null};
const RATIOS=[["slot","Theo ô"],["orig","Gốc"],["1","1:1"],["0.8","4:5"],["0.75","3:4"],["1.3333","4:3"],["1.7778","16:9"]];
function edDims(){ const iw=ED.img.naturalWidth, ih=ED.img.naturalHeight; return ED.rot%180?[ih,iw]:[iw,ih]; }
function edA(){ if(ED.ratio==="slot"&&ED.slotA) return ED.slotA; if(ED.ratio==="orig"||ED.ratio==="slot"){ const [w,h]=edDims(); return w/h; } return parseFloat(ED.ratio); }
function edScale(){ const [ew,eh]=edDims(); return Math.max(ED.W/ew,ED.H/eh)*ED.z; }
function edClamp(){ const [ew,eh]=edDims(), s=edScale(); const mx=Math.max(0,(ew*s-ED.W)/2), my=Math.max(0,(eh*s-ED.H)/2); ED.ox=Math.min(mx,Math.max(-mx,ED.ox)); ED.oy=Math.min(my,Math.max(-my,ED.oy)); }
function edFilter(){ const b=$("#edBri").value,c=$("#edCon").value,s=$("#edSat").value; return (b==100&&c==100&&s==100)?"":`brightness(${b}%) contrast(${c}%) saturate(${s}%)`; }
/* thu nhỏ từng nửa một để không răng cưa khi ảnh gốc lớn hơn nhiều so với ảnh xuất */
function stepDown(img,tw,th){
  let src=img, w=img.naturalWidth||img.width, h=img.naturalHeight||img.height;
  while(w/2>=tw&&h/2>=th&&w>4&&h>4){
    const c=document.createElement("canvas"); c.width=Math.round(w/2); c.height=Math.round(h/2);
    const x=c.getContext("2d"); x.imageSmoothingEnabled=true; x.imageSmoothingQuality="high"; x.drawImage(src,0,0,c.width,c.height);
    src=c; w=c.width; h=c.height;
  }
  return src;
}
function edPaint(ctx,W,H,k,src){
  const s=edScale()*k, iw=ED.img.naturalWidth, ih=ED.img.naturalHeight;
  ctx.save(); ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality="high"; ctx.fillStyle="#000"; ctx.fillRect(0,0,W,H);
  const f=edFilter(); if(f) ctx.filter=f;
  ctx.translate(W/2+ED.ox*k,H/2+ED.oy*k); ctx.scale(ED.flip?-1:1,1); ctx.rotate(ED.rot*Math.PI/180);
  ctx.drawImage(src||ED.img,-iw*s/2,-ih*s/2,iw*s,ih*s); ctx.restore();
}
function edOut(){ const s=edScale(), big=Math.max(ED.W,ED.H); const k=Math.min(1/s,(ED.maxEdge||2400)/big); return {k,w:Math.max(1,Math.round(ED.W*k)),h:Math.max(1,Math.round(ED.H*k))}; }
function edInfo(){
  const {w,h}=edOut(), ok=Math.max(w,h)>=(ED.minEdge||1000), box=$("#edInfo");
  box.textContent=`Ảnh xuất: ${w} × ${h} px · `+(ok?"Đủ nét":"Ảnh gốc nhỏ, có thể hơi mờ khi hiển thị lớn. Thu phóng ít lại hoặc chọn ảnh lớn hơn.");
  box.className="ed-info "+(ok?"ok":"warn");
}
function edDraw(){
  if(!ED.img) return; const cv=$("#edCv"), d=window.devicePixelRatio||1, ctx=cv.getContext("2d");
  const s=edScale()*d; if(!ED.prev||ED.prevS!==s){ ED.prev=stepDown(ED.img,ED.img.naturalWidth*s,ED.img.naturalHeight*s); ED.prevS=s; }
  ctx.setTransform(d,0,0,d,0,0); edPaint(ctx,ED.W,ED.H,1,ED.prev); edInfo();
  ctx.strokeStyle="rgba(255,255,255,.35)"; ctx.lineWidth=1; ctx.beginPath();
  for(let i=1;i<3;i++){ ctx.moveTo(ED.W*i/3,0); ctx.lineTo(ED.W*i/3,ED.H); ctx.moveTo(0,ED.H*i/3); ctx.lineTo(ED.W,ED.H*i/3); }
  ctx.stroke();
}
function edLayout(){
  if(!ED.img) return; const st=$("#edStage"), A=edA();
  const aw=Math.max(200,st.clientWidth-24), ah=Math.max(220,Math.min(window.innerHeight*0.56,560));
  ED.W=Math.min(aw,ah*A); ED.H=ED.W/A;
  const cv=$("#edCv"), d=window.devicePixelRatio||1; cv.width=Math.round(ED.W*d); cv.height=Math.round(ED.H*d); cv.style.width=ED.W+"px"; cv.style.height=ED.H+"px";
  edClamp(); edDraw();
}
function edSync(){ $("#oZoom").textContent=Math.round(ED.z*100)+"%"; $("#oBri").textContent=$("#edBri").value; $("#oCon").textContent=$("#edCon").value; $("#oSat").textContent=$("#edSat").value; $("#edFlip").setAttribute("aria-pressed",String(ED.flip)); }
function edRatios(){
  const box=$("#edRatios"); box.textContent="";
  RATIOS.forEach(([v,l])=>{ if(v==="slot"&&!ED.slotA) return; const b=document.createElement("button"); b.type="button"; b.className="tab"; b.textContent=l; b.setAttribute("aria-pressed",String(ED.ratio===v)); b.onclick=()=>{ED.ratio=v; ED.ox=ED.oy=0; edRatios(); edLayout();}; box.appendChild(b); });
}
function setZoom(z){ ED.z=Math.min(4,Math.max(1,z)); $("#edZoom").value=ED.z; edClamp(); edDraw(); edSync(); }
function edResetAll(){ ED.rot=0; ED.flip=false; ED.z=1; ED.ox=ED.oy=0; ED.ratio=ED.slotA?"slot":"orig"; ["edBri","edCon","edSat"].forEach(id=>$("#"+id).value=100); $("#edZoom").value=1; edRatios(); edSync(); edLayout(); }
function openEditor(o){
  return new Promise(res=>{
    const img=new Image();
    img.onload=()=>{
      ED.img=img; ED.slotA=o.aspect||null; ED.resolve=res; ED.prev=null; ED.maxEdge=o.maxEdge||2400; ED.minEdge=o.minEdge||1000;
      $("#edTitle").textContent=o.title||"Chỉnh ảnh"; $("#edStep").textContent=o.step||""; $("#edRaw").hidden=!o.allowRaw;
      $("#edSave").textContent=o.saveLabel||"Lưu ảnh";
      const d=$("#ed"); try{ d.showModal(); }catch(e){ d.setAttribute("open",""); }
      edResetAll(); requestAnimationFrame(edLayout); setTimeout(()=>$("#edCv").focus(),50);
    };
    img.onerror=()=>res(null);
    img.src=o.src;
  });
}
function edClose(v){ const d=$("#ed"); try{ d.close(); }catch(e){ d.removeAttribute("open"); } const r=ED.resolve; ED.resolve=null; ED.img=null; ED.prev=null; if(r) r(v); }
function edExport(){
  const {k,w,h}=edOut(), s=edScale()*k;
  const src=stepDown(ED.img,ED.img.naturalWidth*s,ED.img.naturalHeight*s);
  const c=document.createElement("canvas"); c.width=w; c.height=h;
  edPaint(c.getContext("2d"),w,h,k,src);
  return new Promise(r=>c.toBlob(b=>r(b),"image/jpeg",0.95));
}
(function(){
  const cv=$("#edCv"), pts=new Map(); let drag=null, pinch=null;
  cv.addEventListener("pointerdown",e=>{ pts.set(e.pointerId,{x:e.clientX,y:e.clientY}); cv.setPointerCapture(e.pointerId);
    if(pts.size===1) drag={x:e.clientX,y:e.clientY,ox:ED.ox,oy:ED.oy};
    if(pts.size===2){ const [a,b]=[...pts.values()]; pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:ED.z}; drag=null; } });
  cv.addEventListener("pointermove",e=>{ if(!pts.has(e.pointerId)) return; pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch&&pts.size===2){ const [a,b]=[...pts.values()]; setZoom(pinch.z*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d); return; }
    if(drag){ ED.ox=drag.ox+(e.clientX-drag.x); ED.oy=drag.oy+(e.clientY-drag.y); edClamp(); edDraw(); } });
  const up=e=>{ pts.delete(e.pointerId); if(pts.size<2) pinch=null; if(pts.size===0) drag=null; };
  cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up);
  cv.addEventListener("wheel",e=>{ e.preventDefault(); setZoom(ED.z*(e.deltaY<0?1.08:1/1.08)); },{passive:false});
  cv.addEventListener("keydown",e=>{ const st=e.shiftKey?40:10, m={ArrowLeft:[st,0],ArrowRight:[-st,0],ArrowUp:[0,st],ArrowDown:[0,-st]}[e.key];
    if(m){ e.preventDefault(); ED.ox+=m[0]; ED.oy+=m[1]; edClamp(); edDraw(); } else if(e.key==="+"||e.key==="="){ setZoom(ED.z*1.1); } else if(e.key==="-"){ setZoom(ED.z/1.1); } });
  $("#edZoom").addEventListener("input",e=>setZoom(parseFloat(e.target.value)));
  ["edBri","edCon","edSat"].forEach(id=>$("#"+id).addEventListener("input",()=>{edSync(); edDraw();}));
  $("#edRot").onclick=()=>{ ED.rot=(ED.rot+90)%360; ED.ox=ED.oy=0; edLayout(); };
  $("#edFlip").onclick=()=>{ ED.flip=!ED.flip; edSync(); edDraw(); };
  $("#edReset").onclick=edResetAll;
  $("#edCancel").onclick=()=>edClose(null);
  $("#edRaw").onclick=()=>edClose({raw:true});
  $("#edSave").onclick=async()=>{ const b=$("#edSave"); b.disabled=true; const blob=await edExport(); b.disabled=false; edClose(blob?{blob}:null); };
  $("#ed").addEventListener("cancel",e=>{ e.preventDefault(); edClose(null); });
  window.addEventListener("resize",()=>{ if($("#ed").open) edLayout(); });
})();

/* ---------- tải ảnh vào ô ---------- */
function slotAspect(slot){ return slot==="hero"?16/9:slot.startsWith("cup-")?4/3:0.75; }
function inUse(id){ return Object.values(photos).some(p=>p&&(p.assetId===id||p.origId===id))||gal.some(g=>g.assetId===id||g.origId===id); }
function slotSize(slot){ return slot==="hero"?{maxEdge:3200,minEdge:1800}:slot==="lift-w2025"?{maxEdge:2400,minEdge:1100}:{maxEdge:1800,minEdge:800}; }
async function upBlob(b){ return assets.upload(b, b.type?undefined:{type:"image/jpeg"}); }
async function dropIfUnused(ids){ for(const id of ids){ if(id&&ID_RE.test(id)&&!inUse(id)){ try{ await assets.delete(id);}catch(_){} } } }
function uploadErr(err){ const c=err&&err.code; return c==="too_large"?"Ảnh quá lớn.":c==="unsupported_type"?"Định dạng ảnh không được hỗ trợ.":c==="quota_or_state"?"Kho ảnh của trang đã đầy.":c==="rate_limited"?"Tải quá nhanh, đợi chút rồi thử lại.":"Chưa tải được ảnh ("+(c||"lỗi")+"), thử lại sau."; }
$("#vidPick").addEventListener("change",async e=>{
  const f=e.target.files&&e.target.files[0]; if(!f||!assets||!pdb) return;
  const el=document.querySelector('.slot[data-slot="hero"]');
  if(!/^video\/(mp4|webm)$/.test(f.type)){ flashMsg(el,"Chỉ nhận video MP4 hoặc WEBM."); return; }
  if(f.size>20*1024*1024){ flashMsg(el,"Video lớn hơn 20 MB. Hãy cắt ngắn hoặc nén nhỏ hơn."); return; }
  const busy=document.createElement("div"); busy.className="busy"; busy.textContent="Đang tải video…"; el.appendChild(busy);
  try{
    const r=await assets.upload(f);
    const old=photos.heroVideo&&photos.heroVideo.assetId;
    const doc={assetId:r.id,updatedAt:Date.now()};
    await pdb.doc("photos/heroVideo").set(doc); photos.heroVideo=doc; paintSlots();
    if(old&&old!==r.id) await dropIfUnused([old]);
    busy.remove();
  }catch(err){ busy.remove(); flashMsg(el,uploadErr(err)); }
});
/* opt.orig: file gốc cần lưu kèm; opt.origId: id ảnh gốc đã có */
async function putSlot(slot,blob,opt={}){
  const el=document.querySelector(`.slot[data-slot="${slot}"]`);
  const busy=document.createElement("div"); busy.className="busy"; busy.textContent="Đang lưu ảnh…"; el.appendChild(busy);
  try{
    const r=await upBlob(blob);
    let origId=opt.origId||null;
    if(opt.orig){ busy.textContent="Đang lưu ảnh gốc…"; try{ origId=(await upBlob(opt.orig)).id; }catch(_){ origId=null; } }
    const prev=photos[slot]||{};
    const doc={assetId:r.id,updatedAt:Date.now()}; if(origId&&origId!==r.id) doc.origId=origId;
    await pdb.doc("photos/"+slot).set(doc);
    photos[slot]=doc; paintSlots();
    await dropIfUnused([prev.assetId,prev.origId].filter(x=>x&&x!==r.id&&x!==origId));
    busy.remove();
  }catch(err){ busy.remove(); flashMsg(el,uploadErr(err)); }
}
async function editSlot(slot){
  const p=photos[slot]; if(!p||!ID_RE.test(p.assetId)||!assets) return;
  const el=document.querySelector(`.slot[data-slot="${slot}"]`);
  const src=p.origId&&ID_RE.test(p.origId)?p.origId:p.assetId;
  const r=await openEditor({src:BLOB(src),aspect:slotAspect(slot),...slotSize(slot),title:"Chỉnh ảnh: "+(el.dataset.label||""),step:p.origId?"Đang chỉnh từ ảnh gốc":"",saveLabel:"Lưu ảnh đã chỉnh"});
  if(r&&r.blob) await putSlot(slot,r.blob,{origId:src});
}
$("#filePick").addEventListener("change",async e=>{
  const file=e.target.files&&e.target.files[0], slot=pickSlot; if(!file||!slot||!assets||!pdb) return;
  const el=document.querySelector(`.slot[data-slot="${slot}"]`);
  if(!/^image\/(png|jpeg|webp|gif)$/.test(file.type)){ flashMsg(el,"Chỉ nhận ảnh PNG, JPG, WEBP hoặc GIF."); return; }
  if(file.size>20*1024*1024){ flashMsg(el,"Ảnh lớn hơn 20 MB, hãy chọn ảnh nhỏ hơn."); return; }
  const url=URL.createObjectURL(file);
  const r=await openEditor({src:url,aspect:slotAspect(slot),...slotSize(slot),title:"Cắt ảnh cho ô: "+(el.dataset.label||""),allowRaw:true,saveLabel:"Lưu và tải lên"});
  URL.revokeObjectURL(url);
  if(!r){ return; }
  if(r.raw) await putSlot(slot,file); else await putSlot(slot,r.blob,{orig:file});
});
function flashMsg(el,msg){ const d=document.createElement("div"); d.className="busy"; d.textContent=msg; el.appendChild(d); setTimeout(()=>d.remove(),3500); }
