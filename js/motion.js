/* Hiệu ứng khi cuộn: hiện từng khối, số đếm lên, chuỗi pentakill, thanh tiến độ, menu báo mục đang xem. */
(function(){
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* thanh tiến độ và mục đang xem: có ích cho mọi người nên chạy cả khi giảm chuyển động */
  const bar=document.querySelector(".topbar"), menu=document.getElementById("menu");
  const prog=el("div","prog"); prog.setAttribute("aria-hidden","true"); bar.appendChild(prog);
  const links=[...menu.querySelectorAll('a[href^="#"]')].map(a=>({a,s:document.getElementById(a.hash.slice(1))})).filter(x=>x.s);
  /* thanh dưới trên điện thoại: chỉ có 5 mục nên lấy mục gần nhất phía trên */
  const dock=[...document.querySelectorAll(".dock a")].map(a=>({a,s:document.getElementById(a.hash.slice(1))})).filter(x=>x.s); let dk=null;
  let cur=null, busy=false;
  function onScroll(){
    busy=false;
    const max=document.documentElement.scrollHeight-innerHeight;
    prog.style.transform=`scaleX(${max>0?Math.min(1,scrollY/max):0})`;
    let now=null; links.forEach(x=>{ if(x.s.getBoundingClientRect().top<=innerHeight*.35) now=x; });
    if(max>0&&scrollY>=max-2&&links.length) now=links[links.length-1];
    let dn=null; dock.forEach(x=>{ if(x.s.getBoundingClientRect().top<=innerHeight*.35) dn=x; });
    if(dn!==dk){ if(dk) dk.a.removeAttribute("aria-current"); dk=dn; if(dk) dk.a.setAttribute("aria-current","true"); }
    if(now!==cur){
      if(cur) cur.a.removeAttribute("aria-current");
      cur=now;
      if(cur){ cur.a.setAttribute("aria-current","true"); if(menu.scrollWidth>menu.clientWidth&&innerWidth>860) menu.scrollLeft=cur.a.offsetLeft-menu.clientWidth/2; }
    }
  }
  const ask=()=>{ if(!busy){ busy=true; requestAnimationFrame(onScroll); } };
  addEventListener("scroll",ask,{passive:true}); addEventListener("resize",ask); onScroll();

  if(reduced||!("IntersectionObserver" in window)) return;

  /* số đếm lên: "64,3%", "2.295", "859". Nếu số bị thay giữa chừng (stats.js vừa tải xong) thì dừng, giữ số mới */
  function countUp(b){
    const end=b.textContent, m=/^(\d[\d.]*)(?:,(\d+))?(\D*)$/.exec(end); if(!m) return;
    const thousands=m[1].includes("."), dec=(m[2]||"").length, val=Number(m[1].replace(/\./g,"")+"."+(m[2]||0));
    if(val<=5&&!dec) return;
    const t0=performance.now(), dur=1100; let last=end;
    (function step(t){
      if(b.textContent!==last) return;
      const p=Math.min(1,Math.max(0,(t-t0)/dur)), v=val*(1-Math.pow(1-p,4));
      last=p===1?end:v.toLocaleString("vi-VN",{minimumFractionDigits:dec,maximumFractionDigits:dec,useGrouping:thousands})+m[3];
      b.textContent=last; if(p<1) requestAnimationFrame(step);
    })(t0);
  }
  /* như thông báo trong game: DOUBLE, TRIPLE, QUADRA rồi PENTAKILL */
  function pentaCall(w,delay){
    const end=w.textContent;
    ["DOUBLE KILL","TRIPLE KILL","QUADRA KILL",end].forEach((t,i,all)=>setTimeout(()=>{
      w.textContent=t; w.classList.remove("hit"); void w.offsetWidth; w.classList.add(i===all.length-1?"last":"hit");
    },delay+i*330));
  }

  const NUM=".st>b,.kpi b,.minis b,.y26-n>b";
  const io=new IntersectionObserver(es=>{
    let n=0;
    es.forEach(e=>{
      const x=e.target, passed=e.boundingClientRect.bottom<0;
      if(!e.isIntersecting&&!passed) return;
      io.unobserve(x);
      if(passed){ x.classList.remove("rv"); return; }   /* đã cuộn qua: hiện luôn, không diễn lại */
      const d=Math.min(n++,7)*70; x.style.setProperty("--d",d+"ms"); x.classList.add("in");
      setTimeout(()=>{ x.classList.remove("rv","in"); x.style.removeProperty("--d"); },2600+d);
      (x.matches(NUM)?[x]:[...x.querySelectorAll(NUM)]).forEach(countUp);
      const w=x.matches(".pk")&&x.querySelector(".pk-word"); if(w) pentaCall(w,d+350);
    });
  },{rootMargin:"0px 0px -8% 0px",threshold:0});

  const BLOCKS=[".sec-h",".st",".era-head",".status27",".r27",".fc",".off",".quote",".y26",".event",".roster .pl",".cup",".award",".skin",".debut",".tl-wrap",".yearcard",".kpi",".minis>div",".board",".pk",".lift",".gt",".lk",".ff"].join(",");
  /* chờ một nhịp để ảnh và thư viện dựng xong rồi mới gắn */
  setTimeout(()=>document.querySelectorAll(BLOCKS).forEach(x=>{
    const r=x.getBoundingClientRect(); if(!r.height||r.top<innerHeight*.92) return;
    x.classList.add("rv"); io.observe(x);
  }),80);
})();
