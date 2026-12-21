/* ---------- thư viện ảnh ---------- */
let gal=[], galYear="all", lbIdx=-1, lbConfirm=false;
function galList(){ return gal.filter(g=>galYear==="all"||String(g.year||"")===galYear); }
function renderGallery(){
  const years=[...new Set(gal.map(g=>String(g.year||"")).filter(Boolean))].sort();
  const yb=$("#galYears"); yb.textContent="";
  ["all",...years].forEach(y=>{ const b=document.createElement("button"); b.type="button"; b.className="tab"; b.textContent=y==="all"?"Tất cả":y; b.setAttribute("aria-pressed",String(galYear===y)); b.onclick=()=>{galYear=y; renderGallery();}; yb.appendChild(b); });
  $("#galCount").textContent=gal.length?`${gal.length} ảnh`:"";
  const grid=$("#galGrid"); grid.textContent="";
  const list=galList();
  if(!list.length){ const p=document.createElement("p"); p.className="empty"; p.style.gridColumn="1/-1"; p.textContent=gal.length?"Không có ảnh nào trong năm này.":"Thư viện đang trống. Bấm Thêm ảnh để tải ảnh lên."; grid.appendChild(p); return; }
  list.forEach((g,i)=>{
    const b=document.createElement("button"); b.type="button"; b.className="gt"; b.setAttribute("aria-label","Xem ảnh: "+(g.caption||"ảnh"));
    const img=document.createElement("img"); img.loading="lazy"; img.alt=g.caption||""; img.src=BLOB(g.assetId); b.appendChild(img);
    if(g.year){ const y=document.createElement("span"); y.className="gy"; y.textContent=g.year; b.appendChild(y); }
    if(g.caption){ const c=document.createElement("span"); c.className="gc"; c.textContent=g.caption; b.appendChild(c); }
    b.onclick=()=>openLb(i); grid.appendChild(b);
  });
}
function openLb(i){ lbIdx=i; lbConfirm=false; paintLb(); const d=$("#lb"); try{ d.showModal(); }catch(e){ d.setAttribute("open",""); } }
function paintLb(){
  const list=galList(); if(!list.length){ closeLb(); return; }
  lbIdx=(lbIdx+list.length)%list.length; const g=list[lbIdx];
  $("#lbImg").src=BLOB(g.assetId); $("#lbImg").alt=g.caption||"";
  const cap=$("#lbCap"); cap.textContent=""; const s=document.createElement("small"); s.textContent=`${lbIdx+1} / ${list.length}${g.year?" · "+g.year:""}`; cap.append(s, g.caption||"");
  const del=$("#lbDel"); del.hidden=!assets; del.textContent=lbConfirm?"Bấm lần nữa để xoá vĩnh viễn":"Xoá ảnh";
  $("#lbEdit").hidden=!assets;
  $("#lbMeta").hidden=!(canWrite&&pdb);
}
function openMeta(){
  const g=galList()[lbIdx]; if(!g) return;
  $("#lbCapIn").value=g.caption||""; $("#lbYearIn").value=g.year||"";
  $("#lbForm").hidden=false; $("#lbCapIn").focus();
}
$("#lbMeta").onclick=openMeta;
$("#lbMetaCancel").onclick=()=>{ $("#lbForm").hidden=true; };
$("#lbForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const g=galList()[lbIdx]; if(!g||!pdb) return;
  const year=$("#lbYearIn").value.trim();
  if(year&&!/^(19|20)\d\d$/.test(year)){ $("#lbYearIn").setCustomValidity("Nhập năm 4 chữ số, ví dụ 2026, hoặc để trống."); $("#lbYearIn").reportValidity(); return; }
  const caption=$("#lbCapIn").value.trim().slice(0,120);
  const btn=$("#lbMetaSave"); btn.disabled=true;
  try{ await pdb.doc("gallery/"+g.id).update({caption,year}); g.caption=caption; g.year=year; $("#lbForm").hidden=true; renderGallery(); paintLb(); }
  catch(err){ $("#lbCap").textContent="Chưa lưu được ("+(err&&err.code||"lỗi")+")."; }
  finally{ btn.disabled=false; }
});
$("#lbYearIn").addEventListener("input",e=>e.target.setCustomValidity(""));
$("#lbEdit").onclick=async()=>{
  const g=galList()[lbIdx]; if(!g||!assets||!pdb) return;
  const src=g.origId&&ID_RE.test(g.origId)?g.origId:g.assetId;
  const r=await openEditor({src:BLOB(src),aspect:null,maxEdge:2400,minEdge:1000,title:"Chỉnh ảnh: "+(g.caption||""),step:g.origId?"Đang chỉnh từ ảnh gốc":"",saveLabel:"Lưu ảnh đã chỉnh"});
  if(!r||!r.blob) return;
  try{
    const up=await upBlob(r.blob);
    await pdb.doc("gallery/"+g.id).update({assetId:up.id,origId:src});
    const old=g.assetId; g.assetId=up.id; g.origId=src; paintLb(); renderGallery();
    if(old!==src) await dropIfUnused([old]);
  }catch(err){ $("#lbCap").textContent=uploadErr(err); }
};
function closeLb(){ const d=$("#lb"); try{ d.close(); }catch(e){ d.removeAttribute("open"); } }
$("#lbPrev").onclick=()=>{lbIdx--; lbConfirm=false; $("#lbForm").hidden=true; paintLb();};
$("#lbNext").onclick=()=>{lbIdx++; lbConfirm=false; $("#lbForm").hidden=true; paintLb();};
$("#lbClose").onclick=closeLb;
$("#lb").addEventListener("click",e=>{ if(e.target.id==="lb") closeLb(); });
document.addEventListener("keydown",e=>{ if(!$("#lb").open||e.target.closest("input,textarea")) return; if(e.key==="ArrowLeft"){$("#lbPrev").click();} if(e.key==="ArrowRight"){$("#lbNext").click();} });
function openLbReset(){ $("#lbForm").hidden=true; }
$("#lb").addEventListener("close",openLbReset);

$("#lbDel").onclick=async()=>{
  if(!lbConfirm){ lbConfirm=true; paintLb(); return; }
  const g=galList()[lbIdx]; if(!g||!pdb) return;
  try{
    await pdb.doc("gallery/"+g.id).delete();
    gal=gal.filter(x=>x.id!==g.id);
    if(assets) await dropIfUnused([g.assetId,g.origId]);
  }catch(err){ $("#lbCap").textContent="Không xoá được ("+(err&&err.code||"lỗi")+")."; return; }
  lbConfirm=false; closeLb();
};
$("#galAdd").onclick=()=>{ $("#galPick").value=""; $("#galPick").click(); };
$("#galPick").addEventListener("change",async e=>{
  const files=[...(e.target.files||[])].filter(f=>/^image\/(png|jpeg|webp|gif)$/.test(f.type)&&f.size<=20*1024*1024);
  if(!files.length||!assets||!pdb) return;
  const btn=$("#galAdd"); btn.disabled=true;
  for(let i=0;i<files.length;i++){
    const f=files[i], url=URL.createObjectURL(f);
    const ed=await openEditor({src:url,aspect:null,maxEdge:2400,minEdge:1000,title:"Chỉnh ảnh trước khi thêm vào thư viện",step:files.length>1?`Ảnh ${i+1}/${files.length} · Huỷ để bỏ qua ảnh này`:"",allowRaw:true,saveLabel:"Lưu và tải lên"});
    URL.revokeObjectURL(url);
    if(!ed) continue;
    btn.textContent=`Đang tải ${i+1}/${files.length}…`;
    const blob=ed.raw?f:ed.blob;
    try{ const r=await upBlob(blob); let origId=null; if(!ed.raw){ try{ origId=(await upBlob(f)).id; }catch(_){} }
      await pdb.collection("gallery").doc().set({assetId:r.id,...(origId?{origId}:{}),caption:f.name.replace(/\.[^.]+$/,"").slice(0,90),year:String(new Date(f.lastModified||Date.now()).getFullYear()),order:Date.now()}); }
    catch(err){ if(err&&(err.code==="quota_or_state"||err.code==="rate_limited")) break; }
  }
  btn.disabled=false; btn.textContent=""; btn.append(icon("i-plus"),"Thêm ảnh");
});
