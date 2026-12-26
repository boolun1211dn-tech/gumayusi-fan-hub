/* Bản tĩnh cho GitHub Pages: dữ liệu và ảnh được đóng gói sẵn, không cần claude.ai */
const YT_ID="BnokuoGxgSc";
function BLOB(id){ return (window.MEDIA&&MEDIA[id])||""; }
(function(){
  const S=window.STATIC||{};
  function rows(c){ const s=S[c]; if(Array.isArray(s)) return s.map(o=>({id:o.id,exists:true,data:()=>o,metadata:{fromCache:false}})); if(s) return Object.keys(s).map(k=>({id:k,exists:true,data:()=>s[k],metadata:{fromCache:false}})); return []; }
  const ro=()=>Promise.reject({code:"invalid_argument",message:"read-only"});
  function snap(d){ return {docs:d,size:d.length,empty:!d.length,metadata:{fromCache:false,hasPendingWrites:false},docChanges:()=>[]}; }
  function Q(c,ord){
    const list=()=>{ const d=rows(c); if(ord) d.sort((a,b)=>{ const x=a.data()[ord.f], y=b.data()[ord.f]; return (x>y?1:x<y?-1:0)*(ord.dir==="desc"?-1:1); }); return d; };
    return { orderBy:(f,dir)=>Q(c,{f,dir}), where:()=>Q(c,ord), limit:()=>Q(c,ord),
      onSnapshot:(cb)=>{ setTimeout(()=>cb(snap(list())),0); return ()=>{}; },
      get:async()=>snap(list()), doc:(id)=>D(c+"/"+(id||"x")), add:ro };
  }
  function D(p){ const i=p.lastIndexOf("/"), c=p.slice(0,i), id=p.slice(i+1);
    const one=()=>{ const s=S[c]; const o=s&&!Array.isArray(s)?s[id]:(Array.isArray(s)?s.find(x=>x.id===id):null); return {id,exists:!!o,data:()=>o||undefined,metadata:{fromCache:false}}; };
    return { get:async()=>one(), onSnapshot:(cb)=>{ setTimeout(()=>cb(one()),0); return ()=>{}; }, set:ro, update:ro, delete:ro, collection:(n)=>Q(p+"/"+n) };
  }
  const db={collection:c=>Q(c),doc:p=>D(p)};
  const user={can:async()=>false,canEdit:async()=>false,isOwner:async()=>false,id:async()=>null,me:async()=>null};
  window.claude={use:async n=>n==="db"?db:n==="user"?user:null};
})();
/* video YouTube: nền chạy không tiếng ở đầu trang + trình phát có tiếng khi bấm nút */
document.addEventListener("DOMContentLoaded",()=>{
  const poster=document.querySelector(".poster"); if(!poster) return;
  const bg=document.createElement("div"); bg.className="yt-bg"; bg.setAttribute("aria-hidden","true");
  const f=document.createElement("iframe");
  f.src=`https://www.youtube-nocookie.com/embed/${YT_ID}?autoplay=1&mute=1&loop=1&playlist=${YT_ID}&controls=0&playsinline=1&modestbranding=1&rel=0&disablekb=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
  f.title="Video nền HLE OFFICIAL #5"; f.tabIndex=-1; f.allow="autoplay; encrypted-media; picture-in-picture";
  bg.appendChild(f);
  const slot=poster.querySelector(".slot"); slot?slot.after(bg):poster.prepend(bg);
  const fit=()=>{ const r=poster.getBoundingClientRect(); const w=Math.max(r.width,r.height*16/9)*1.02; f.style.width=w+"px"; f.style.height=(w*9/16)+"px"; };
  fit(); addEventListener("resize",fit);
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduced) bg.remove();
  /* nút bật/tắt tiếng video nền: điều khiển trình phát YouTube qua IFrame API */
  const yt=(func,args)=>{ try{ f.contentWindow.postMessage(JSON.stringify({event:"command",func,args:args||[]}),"*"); }catch(_){} };
  const SVG_ON='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>';
  const SVG_OFF='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/></svg>';
  let soundOn=false;
  const sb=document.createElement("button"); sb.type="button"; sb.className="yt-sound";
  const paintSound=()=>{ sb.setAttribute("aria-pressed",String(soundOn)); sb.setAttribute("aria-label",soundOn?"Tắt tiếng video nền":"Bật tiếng video nền"); sb.innerHTML=(soundOn?SVG_ON:SVG_OFF)+"<span>"+(soundOn?"Tắt tiếng":"Bật tiếng")+"</span>"; };
  sb.addEventListener("click",()=>{ soundOn=!soundOn; if(soundOn){ yt("unMute"); yt("setVolume",[100]); yt("playVideo"); } else { yt("mute"); } paintSound(); });
  if(!reduced){ poster.appendChild(sb); paintSound(); }
  const muteBg=()=>{ if(soundOn){ soundOn=false; yt("mute"); paintSound(); } };
  /* cuộn qua đầu trang thì tạm dừng video nền cho nhẹ máy; đang bật tiếng thì để chạy tiếp */
  if(!reduced&&"IntersectionObserver" in window){ let away=false;
    new IntersectionObserver(([e])=>{ if(!e.isIntersecting&&!soundOn){ away=true; yt("pauseVideo"); } else if(e.isIntersecting&&away){ away=false; yt("playVideo"); } }).observe(poster); }
  const btn=document.querySelector(".yt-btn"), dlg=document.getElementById("ytDlg");
  if(btn&&dlg){
    window.playYT=(id,title)=>{ muteBg(); const p=document.createElement("iframe"); p.src=`https://www.youtube.com/embed/${id}?autoplay=1&rel=0`; p.title=title; p.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"; p.referrerPolicy="strict-origin-when-cross-origin"; p.allowFullscreen=true; dlg.querySelector(".yt-frame").replaceChildren(p); dlg.showModal(); };
    btn.addEventListener("click",e=>{ e.preventDefault(); window.playYT(YT_ID,"HLE OFFICIAL #5"); });
    const close=()=>{ dlg.close(); };
    dlg.querySelector(".yt-close").addEventListener("click",close);
    dlg.addEventListener("click",e=>{ if(e.target===dlg) close(); });
    dlg.addEventListener("close",()=>{ dlg.querySelector(".yt-frame").innerHTML=""; });
  }
});
