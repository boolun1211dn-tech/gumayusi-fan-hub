/* Video mới và trận sắp tới từ data/official.json. File này do scripts/update-official.mjs đọc từ
   YouTube chính thức và lolesports.com, GitHub Actions chạy vài giờ một lần. */
(function(){
  const LOCAL=["localhost","127.0.0.1"].includes(location.hostname);
  const RAW="https://raw.githubusercontent.com/boolun1211dn-tech/gumayusi-fan-hub/main/data/official.json";
  const ID=/^[\w-]{11}$/, TZ={timeZone:"Asia/Ho_Chi_Minh"};
  async function load(){
    for(const u of LOCAL?["data/official.json"]:[RAW,"data/official.json"]){ try{ const r=await fetch(u,{cache:"no-cache"}); if(r.ok){ const j=await r.json(); if(Array.isArray(j.videos)) return j; } }catch(_){} }
    throw new Error("no data");
  }
  function ago(t){ const h=Math.floor((Date.now()-Date.parse(t))/3600000); return h<1?"Vừa đăng":h<24?h+" giờ trước":h<24*7?Math.floor(h/24)+" ngày trước":new Date(t).toLocaleDateString("vi-VN",TZ); }
  function videos(list){
    const ul=document.getElementById("offList"); ul.textContent="";
    list.filter(v=>ID.test(v.id)).forEach(v=>{
      const li=el("li"), b=el("button","vd"); b.type="button";
      const t=el("span","vd-t"), im=el("img"); im.src=`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`; im.alt=""; im.loading="lazy"; im.width=320; im.height=180; t.append(im,icon("i-play"));
      if(Date.now()-Date.parse(v.at)<3*86400000) t.appendChild(el("em",null,"MỚI"));
      const x=el("span","vd-b"), title=el("b",null,v.title); if(/[\uac00-\ud7af]/.test(v.title)) title.lang="ko";
      x.append(el("small",null,`${v.channel} · ${ago(v.at)}${v.short?" · Shorts":""}`),title); b.append(t,x);
      b.onclick=()=>window.playYT(v.id,v.title); li.appendChild(b); ul.appendChild(li);
    });
    document.getElementById("official").hidden=!ul.children.length;
  }
  function next(m){
    if(!m) return; const box=document.getElementById("nextMatch"), at=Date.parse(m.at); if(!box||Number.isNaN(at)) return;
    box.textContent=""; box.appendChild(el("b","nm-t","HLE vs "+m.vs));
    const when=el("p",null,`${m.league}${m.bo?" · Bo"+m.bo:""} · ${new Date(at).toLocaleString("vi-VN",{...TZ,weekday:"short",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})} (giờ Việt Nam)`), cd=el("p"); box.append(when,cd);
    const tick=()=>{ const s=at-Date.now(); cd.textContent=s<=0?"Đang diễn ra hoặc vừa xong":`Còn ${Math.floor(s/86400000)} ngày ${Math.floor(s%86400000/3600000)} giờ ${Math.floor(s%3600000/60000)} phút`; };
    tick(); setInterval(tick,30000);
  }
  document.addEventListener("DOMContentLoaded",()=>load().then(j=>{ videos(j.videos); next((j.next||[]).find(m=>Date.parse(m.at)>Date.now()-4*3600000)); }).catch(()=>{}));
})();
