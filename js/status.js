/* ---------- tình trạng 2027 ---------- */
const ST_LABEL={stay:"Ở lại HLE",renew:"Gia hạn hợp đồng",move:"Chuyển đội",fa:"Tự do (FA)",break:"Tạm nghỉ"};
let st27=null;
function renderStatus(){
  const v=$("#stView"); v.textContent="";
  const has=st27&&(st27.state||st27.team||st27.note);
  if(!has){ const p=document.createElement("p"); p.className="s-empty"; p.textContent=canWrite&&pdb?"Chưa có thông tin cho mùa 2027. Bấm Cập nhật khi có tin hợp đồng hoặc chuyển nhượng.":"Chưa có thông tin cho mùa 2027."; v.appendChild(p); return; }
  const m=document.createElement("div"); m.className="s-main";
  const b=document.createElement("b"); b.textContent=st27.team||"Chưa rõ đội"; m.appendChild(b);
  if(st27.state){ const s=document.createElement("span"); s.className="s-pill"; s.textContent=ST_LABEL[st27.state]||st27.state; m.appendChild(s); }
  v.appendChild(m);
  if(st27.note){ const n=document.createElement("p"); n.className="s-note"; n.textContent=st27.note; v.appendChild(n); }
  const meta=document.createElement("p"); meta.className="s-meta";
  if(st27.updatedAt){ meta.append("Cập nhật "+new Date(st27.updatedAt).toLocaleDateString("vi-VN")); }
  if(typeof st27.url==="string"&&st27.url.startsWith("https://")){ meta.append(meta.textContent?" · ":""); const a=document.createElement("a"); a.href=st27.url; a.target="_blank"; a.rel="noopener"; a.textContent="Nguồn"; meta.appendChild(a); }
  if(meta.childNodes.length) v.appendChild(meta);
}
$("#stEditBtn").onclick=()=>{ const s=st27||{}; $("#stState").value=s.state||""; $("#stTeam").value=s.team||""; $("#stNote").value=s.note||""; $("#stUrl").value=s.url||""; $("#stForm").hidden=false; $("#stView").hidden=true; $("#stEditBtn").hidden=true; $("#stState").focus(); };
$("#stCancel").onclick=()=>{ $("#stForm").hidden=true; $("#stView").hidden=false; $("#stEditBtn").hidden=false; };
$("#stForm").addEventListener("submit",async e=>{
  e.preventDefault(); if(!pdb) return;
  const url=$("#stUrl").value.trim();
  if(url&&!url.startsWith("https://")){ $("#stUrl").setCustomValidity("Link cần bắt đầu bằng https://"); $("#stUrl").reportValidity(); return; }
  const data={state:$("#stState").value,team:$("#stTeam").value.trim(),note:$("#stNote").value.trim(),url,updatedAt:Date.now()};
  const btn=$("#stSave"); btn.disabled=true;
  try{ await pdb.doc("status/y2027").set(data); st27=data; $("#stCancel").click(); renderStatus(); }
  catch(err){ btn.textContent="Chưa lưu được, thử lại"; }
  finally{ btn.disabled=false; }
});
$("#stUrl").addEventListener("input",e=>e.target.setCustomValidity(""));
