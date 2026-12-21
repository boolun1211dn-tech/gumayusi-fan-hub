/* ---------- sổ tay ---------- */
const KINDS={all:"Tất cả",video:"Video",match:"Trận đấu",stat:"Chỉ số",news:"Tin tức",note:"Ghi chú"};
let items=[], filter="all", confirming=null, col=null, canWrite=true;
const statusEl=$("#nbStatus");
try{ filter=localStorage.getItem("guma-filter")||"all"; }catch(e){}
try{ $("#fDate").value=new Date().toISOString().slice(0,10);}catch(e){}
function renderFilters(){
  const box=$("#filters"); box.textContent="";
  Object.entries(KINDS).forEach(([k,v])=>{
    const n=k==="all"?items.length:items.filter(i=>i.kind===k).length;
    const b=document.createElement("button"); b.type="button"; b.className="tab";
    b.textContent=`${v} (${n})`; b.setAttribute("aria-pressed",String(filter===k));
    b.onclick=()=>{filter=k; try{localStorage.setItem("guma-filter",k)}catch(e){} render();};
    box.appendChild(b);
  });
}
function render(){
  renderFilters();
  const ul=$("#entries"); ul.textContent="";
  const list=items.filter(i=>filter==="all"||i.kind===filter);
  if(!list.length){ const d=document.createElement("li"); d.className="empty"; d.textContent=items.length?"Chưa có mục nào thuộc loại này.":"Sổ tay đang trống. Dán link video YouTube hoặc trang gol.gg, thêm ghi chú rồi bấm Lưu."; ul.appendChild(d); return; }
  list.forEach(it=>{
    const li=document.createElement("li"); li.className="entry";
    const top=document.createElement("div"); top.className="top";
    const k=document.createElement("span"); k.className="k"; k.textContent=(KINDS[it.kind]||"Mục")+(it.date?" · "+it.date:""); top.appendChild(k);
    if(canWrite){ const del=document.createElement("button"); del.className="del"; del.type="button"; del.setAttribute("aria-label","Xoá mục này"); del.appendChild(icon("i-trash")); del.onclick=()=>{confirming=it.id; render();}; top.appendChild(del); }
    li.appendChild(top);
    const b=document.createElement("b"); b.textContent=it.title||"(không tiêu đề)"; li.appendChild(b);
    if(typeof it.url==="string"&&it.url.startsWith("https://")){ const a=document.createElement("a"); a.href=it.url; a.target="_blank"; a.rel="noopener"; a.textContent=it.url; li.appendChild(a); }
    if(it.note){ const p=document.createElement("p"); p.textContent=it.note; li.appendChild(p); }
    if(confirming===it.id){
      const s=document.createElement("div"); s.className="sure"; s.append("Xoá vĩnh viễn mục này?");
      const y=document.createElement("button"); y.type="button"; y.className="yes"; y.textContent="Xoá";
      const n=document.createElement("button"); n.type="button"; n.textContent="Giữ lại";
      y.onclick=async()=>{ y.disabled=true; try{ await col.doc(it.id).delete(); statusEl.textContent="Đã xoá."; }catch(e){ statusEl.textContent="Không xoá được ("+(e&&e.code||"lỗi")+")."; } confirming=null; render(); };
      n.onclick=()=>{confirming=null; render();};
      s.append(y,n); li.appendChild(s);
    }
    ul.appendChild(li);
  });
}
render();

(async()=>{
  const db=await window.claude?.use?.("db");
  if(!db){ statusEl.textContent="Không mở được kho lưu trữ ở chế độ xem này (cần đăng nhập claude.ai)."; return; }
  pdb=db;
  const user=await window.claude.use("user");
  if(user){ try{ const w=await user.can("data.write"); if(w===false) canWrite=false; }catch(e){} }
  assets=await window.claude.use("assets");
  db.collection("champs").onSnapshot(s=>{ const m={}; s.docs.forEach(d=>{ const a=d.data().assetId; if(typeof a==="string") m[d.id]=a; }); champImg=m; renderChampViews(); },()=>{});
  db.collection("photos").onSnapshot(s=>{ photos={}; s.docs.forEach(d=>{photos[d.id]=d.data();}); paintSlots(); },()=>{});
  paintSlots();
  $("#galAdd").hidden=!assets;
  db.collection("gallery").orderBy("order","asc").onSnapshot(s=>{
    gal=s.docs.map(d=>({id:d.id,...d.data()})).filter(g=>typeof g.assetId==="string"&&ID_RE.test(g.assetId));
    renderGallery(); if($("#lb").open) paintLb();
  },()=>{ $("#galGrid").textContent="Không tải được thư viện ảnh."; });
  $("#stEditBtn").hidden=!canWrite; renderStatus();
  db.doc("status/y2027").onSnapshot(s=>{ st27=s.exists?s.data():null; renderStatus(); },()=>{});

  col=db.collection("journal");
  $("#addForm").hidden=!canWrite;
  let timer=setTimeout(()=>{statusEl.textContent="Chưa kết nối được kho lưu trữ, dữ liệu có thể chưa mới nhất.";},10000);
  col.orderBy("createdAt","desc").onSnapshot(snap=>{
    items=snap.docs.map(d=>({id:d.id,...d.data()}));
    if(!snap.metadata.fromCache){ clearTimeout(timer); statusEl.textContent=`${items.length} mục đã lưu${canWrite?"":" · chỉ xem"}`; }
    render();
  },err=>{ clearTimeout(timer); statusEl.textContent="Mất kết nối kho lưu trữ ("+err.code+")."; });

  $("#addForm").addEventListener("submit",async e=>{
    e.preventDefault();
    const title=$("#fTitle").value.trim(); if(!title) return;
    const url=$("#fUrl").value.trim();
    if(url&&!url.startsWith("https://")){ statusEl.textContent="Link cần bắt đầu bằng https://"; return; }
    const btn=$("#fSave"); btn.disabled=true;
    try{
      await col.add({kind:$("#fKind").value,title,url,note:$("#fNote").value.trim(),date:$("#fDate").value,createdAt:Date.now()});
      $("#fTitle").value=""; $("#fUrl").value=""; $("#fNote").value=""; statusEl.textContent="Đã lưu.";
    }catch(err){
      if(err&&err.code==="invalid_argument"){ canWrite=false; $("#addForm").hidden=true; statusEl.textContent="Bạn chỉ có quyền xem sổ tay này."; render(); }
      else statusEl.textContent="Chưa lưu được ("+(err&&err.code||"lỗi")+"), thử lại sau.";
    }finally{ btn.disabled=false; }
  });
})();
