const $=s=>document.querySelector(s);
const SVGNS="http://www.w3.org/2000/svg";
function icon(id,cls){const s=document.createElementNS(SVGNS,"svg");s.setAttribute("class",cls||"ic");s.setAttribute("aria-hidden","true");const u=document.createElementNS(SVGNS,"use");u.setAttribute("href","#"+id);s.appendChild(u);return s;}
function el(tag,cls,text){ const e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; }
const vn=v=>String(v).replace(".",",");

/* ảnh tướng: db "champs/<Id>" (ô vuông) và "champs/load-<Id>" (ảnh dọc skin) */
let champImg={};
function champSrc(key){ const a=champImg[key]; return a&&/^[0-9a-f]{32}$/.test(a)?BLOB(a):null; }
function champEl(id,cls){
  const box=el("span","ch "+(cls||"")); const src=champSrc(id); const nm=CNAME[id]||id;
  if(src){ const i=el("img"); i.src=src; i.alt=""; i.loading="lazy"; box.appendChild(i); }
  else { /* tướng chưa có ảnh trong media: lấy ảnh của Riot, không được thì hiện 2 chữ đầu */
    const i=el("img"); i.alt=""; i.loading="lazy"; i.onerror=()=>i.replaceWith(el("span","mono",nm.slice(0,2)));
    i.src="https://ddragon.leagueoflegends.com/cdn/16.24.1/img/champion/"+id+".png"; box.appendChild(i); }
  box.title=nm; return box;
}
function kdaOf(list){ let k=0,d=0,a=0; list.forEach(s=>{const [x,y,z]=s.split("/").map(Number); k+=x; d+=y; a+=z;}); return {k,d,a,r:(k+a)/Math.max(1,d)}; }

function renderEvents(){
  const box=$("#events"); box.textContent="";
  EVENTS.forEach(ev=>{
    const card=el("article","event"+(ev.series.length?"":" slim"));
    const hd=el("div","ev-h");
    const t=el("div","ev-t"); t.append(el("span","ev-d",ev.date), el("h3",null,ev.name)); hd.appendChild(t);
    const games=ev.series.flatMap(s=>s.g);
    if(games.length){
      const s=kdaOf(games.map(g=>g[2])), w=games.filter(g=>g[1]==="W").length;
      const sum=el("div","ev-sum");
      sum.append(el("span",null,`${w} thắng · ${games.length-w} thua`),el("span",null,`${s.k}/${s.d}/${s.a}`), el("span","kda",`KDA ${vn(s.r.toFixed(1))}`));
      hd.appendChild(sum);
    }
    const pill=el("span","res cut "+ev.res[0],ev.res[1]); hd.appendChild(pill);
    card.appendChild(hd);
    if(ev.note) card.appendChild(el("p","ev-note",ev.note));
    ev.series.forEach(s=>{
      const row=el("div","srow");
      const info=el("div","s-info");
      info.append(el("span","sd",s.d));
      const who=el("div","s-who"); if(s.r) who.appendChild(el("small",null,s.r)); who.appendChild(el("b",null,"vs "+s.o)); info.appendChild(who);
      info.appendChild(el("b","sc "+(s.w?"w":"l"),s.s));
      row.appendChild(info);
      const gl=el("ol","games");
      s.g.forEach((g,i)=>{
        const li=el("li","gm "+(g[1]==="W"?"gw":"gl"));
        li.appendChild(champEl(g[0]));
        const tx=el("div","gm-t");
        tx.append(el("small",null,`Ván ${i+1} · ${g[1]==="W"?"Thắng":"Thua"}`), el("b",null,CNAME[g[0]]||g[0]), el("span",null,`${g[2]} · ${g[3]} DPM`));
        li.appendChild(tx); gl.appendChild(li);
      });
      row.appendChild(gl); card.appendChild(row);
    });
    box.appendChild(card);
  });
}
function renderChampTable(){
  const tb=$("#champTable tbody"); tb.textContent=""; const max=Math.max(...CHAMPS.map(c=>c.g));
  CHAMPS.forEach((c,i)=>{
    const tr=document.createElement("tr");
    tr.innerHTML=`<td class="rk">${String(i+1).padStart(2,"0")}</td><td class="cn"></td><td><div class="gcell"><div class="bar"><i style="width:${(c.g/max*100).toFixed(1)}%"></i></div><b>${c.g}</b></div></td><td class="n ${c.wr>=70?"hi":""}">${vn(c.wr.toFixed(1))}%</td><td class="n">${vn(c.kda.toFixed(1))}</td>`;
    const w=el("span","cnw"); w.append(champEl(c.n,"sm"), el("span",null,CNAME[c.n]||c.n)); tr.querySelector(".cn").appendChild(w); tb.appendChild(tr);
  });
}
function renderPentas(){
  const box=$("#pentas"); box.textContent="";
  PENTAS.forEach(p=>{
    const c=el("article","pk "+(p.team==="HLE"?"hle":"t1"));
    const bg=champSrc("load-"+p.champ);
    if(bg){ const i=el("img","pk-art"); i.src=bg; i.alt=(CNAME[p.champ]||p.champ)+" toàn thân"; i.loading="lazy"; c.appendChild(i); } else { const ph=el("div","pk-noart"); ph.appendChild(champEl(p.champ,"lg")); c.appendChild(ph); }
    c.appendChild(el("span","pk-n","#"+p.n));
    const b=el("div","pk-b");
    b.append(el("small",null,`${p.date} · ${p.ev}`), el("b","pk-word","PENTAKILL"));
    b.appendChild(el("div","pk-vs",`${p.team} vs ${p.vs}`));
    const line=el("div","pk-line"); line.append(champEl(p.champ,"sm"), el("span",null,CNAME[p.champ]||p.champ));
    const st=el("div","pk-st"); st.append(el("span","k",p.kda), el("span","r",p.res+(p.dur?" · "+p.dur:"")));
    b.append(line, st);
    b.appendChild(el("p",null,p.note)); c.appendChild(b); box.appendChild(c);
  });
}
function renderSkins(){
  const box=$("#skins"); box.textContent="";
  SKINS.forEach(s=>{
    const c=el("figure","skin"); const src=champSrc("load-"+s.id);
    const f=el("div","skin-img"); if(src){ const i=el("img"); i.src=src; i.alt=s.name; i.loading="lazy"; f.appendChild(i); } else { f.appendChild(champEl(s.id,"lg")); }
    c.appendChild(f); const cap=el("figcaption"); cap.append(el("b",null,s.name), el("span",null,s.when)); c.appendChild(cap); box.appendChild(c);
  });
}
let curYear=2026;
function renderTimeline(){
  const ol=$("#tline"); ol.textContent="";
  YEARS.forEach(Y=>{
    const li=el("li","tn "+Y.c); const b=el("button","tn-b"); b.type="button"; b.setAttribute("role","tab"); b.id="yr-"+Y.y;
    b.setAttribute("aria-selected",String(Y.y===curYear)); b.tabIndex=Y.y===curYear?0:-1;
    b.append(el("span","tn-dot"), el("b",null,String(Y.y)), el("small",null,Y.c==="hle"?"HLE":Y.c==="t1"?"T1":"KeG"));
    b.onclick=()=>{ curYear=Y.y; renderTimeline(); renderYear(); };
    b.onkeydown=e=>{ const i=YEARS.findIndex(x=>x.y===curYear); let j=i; if(e.key==="ArrowRight") j=Math.min(YEARS.length-1,i+1); if(e.key==="ArrowLeft") j=Math.max(0,i-1); if(j!==i){ e.preventDefault(); curYear=YEARS[j].y; renderTimeline(); renderYear(); $("#yr-"+curYear).focus(); } };
    li.appendChild(b); ol.appendChild(li);
  });
}
function renderYear(){
  const Y=YEARS.find(x=>x.y===curYear), p=$("#yearcard"); p.textContent=""; p.className="yearcard "+Y.c; p.setAttribute("aria-labelledby","yr-"+Y.y);
  const h=el("div","yc-h"); h.append(el("span","yc-y",String(Y.y)), el("div","yc-t")); h.lastChild.append(el("b",null,Y.team), el("span",null,Y.role)); p.appendChild(h);
  const body=el("div","yc-b");
  if(Y.roster){ const r=el("div","yc-r"); r.appendChild(el("small",null,"ĐỘI HÌNH")); const ul=el("ul"); Y.roster.forEach(n=>ul.appendChild(el("li",n==="Gumayusi"?"me":null,n))); r.appendChild(ul); body.appendChild(r); }
  const a=el("div","yc-a"); a.appendChild(el("small",null,"DẤU ẤN")); const ul=el("ul"); Y.items.forEach(t=>ul.appendChild(el("li",null,t))); a.appendChild(ul); body.appendChild(a);
  p.appendChild(body);
}
function renderDebut(){
  const box=$("#debut"); box.textContent="";
  const l=el("div","db-l");
  l.append(el("small",null,"DEBUT CHUYÊN NGHIỆP"), el("b","db-date",DEBUT.date), el("span",null,DEBUT.ev));
  const s=kdaOf(DEBUT.g.map(g=>g[2]));
  const kp=el("div","db-k"); kp.append(el("span",null,`${s.k}/${s.d}/${s.a}`), el("span","kda",`KDA ${vn(s.r.toFixed(1))}`)); l.appendChild(kp);
  const r=el("div","db-r");
  const head=el("div","db-h"); head.append(el("b",null,"T1 "), el("em",null,DEBUT.s), el("b",null," "+DEBUT.vs)); r.appendChild(head);
  const lu=el("ul","db-lu"); DEBUT.lineup.forEach(n=>lu.appendChild(el("li",n==="Gumayusi"?"me":null,n))); r.appendChild(lu);
  const gl=el("ol","games");
  DEBUT.g.forEach((g,i)=>{ const li=el("li","gm "+(g[1]==="W"?"gw":"gl")); li.appendChild(champEl(g[0])); const tx=el("div","gm-t"); tx.append(el("small",null,`Ván ${i+1} · ${g[1]==="W"?"Thắng":"Thua"}`), el("b",null,g[0]), el("span",null,`${g[2]} · ${g[3]} DPM`)); li.appendChild(tx); gl.appendChild(li); });
  r.appendChild(gl);
  const ul=el("ul","db-f"); DEBUT.facts.forEach(t=>ul.appendChild(el("li",null,t))); r.appendChild(ul);
  const src=el("p","src"); src.append("Nguồn: "); [["gol.gg","https://gol.gg/players/player-matchlist/3247/season-S10/split-ALL/tournament-ALL/"],["ONE Esports","https://www.oneesports.gg/league-of-legends/t1-debuts-new-adc-gumayusi-in-a-must-win-regional-final-match/"]].forEach(([t,u],i)=>{ if(i) src.append(" · "); const a=el("a",null,t); a.href=u; a.target="_blank"; a.rel="noopener"; src.appendChild(a); }); r.appendChild(src);
  box.append(l,r);
}
/* Góc fan: đếm ngược sinh nhật (giờ Hàn Quốc), số ngày thi đấu, nút lên đầu trang */
(function(){
  const KST=9*3600*1000, DEBUT_UTC=Date.UTC(2020,8,8);
  function nextBday(now){ const k=new Date(now+KST); let y=k.getUTCFullYear(); let t=Date.UTC(y,1,6)-KST; if(t+86400000<=now){ y++; t=Date.UTC(y,1,6)-KST; } return {t,age:y-2002}; }
  function tick(){
    const now=Date.now(), {t,age}=nextBday(now), card=document.querySelector(".fc-bday"); if(!card) return;
    const left=t-now;
    if(left<=0){ card.classList.add("today"); document.getElementById("bdNote").textContent=`Hôm nay là sinh nhật Guma! Chúc mừng tuổi ${age}.`; }
    else { card.classList.remove("today");
      const d=Math.floor(left/86400000), h=Math.floor(left%86400000/3600000), m=Math.floor(left%3600000/60000), s=Math.floor(left%60000/1000);
      document.getElementById("cdD").textContent=d; document.getElementById("cdH").textContent=String(h).padStart(2,"0"); document.getElementById("cdM").textContent=String(m).padStart(2,"0"); document.getElementById("cdS").textContent=String(s).padStart(2,"0");
      const bd=new Date(t+KST); document.getElementById("bdNote").textContent=`Guma tròn ${age} tuổi vào 06/02/${bd.getUTCFullYear()} (giờ Hàn Quốc).`; }
    const pd=Math.floor((now-DEBUT_UTC)/86400000); document.getElementById("proDays").textContent=`Đã thi đấu chuyên nghiệp ${pd.toLocaleString("vi-VN")} ngày, từ trận debut 08/09/2020.`;
  }
  tick(); setInterval(tick,1000);
  const tt=document.getElementById("toTop");
  if(tt){ addEventListener("scroll",()=>tt.classList.toggle("show",scrollY>900),{passive:true}); tt.onclick=()=>{ scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}); const b=document.querySelector(".brand"); if(b) b.focus({preventScroll:true}); }; }
})();
function renderChampViews(){ renderY26(); renderEvents(); renderChampTable(); renderPentas(); renderSkins(); renderDebut(); }

(function(){
  renderChampViews(); renderTimeline(); renderYear();
  const burger=$("#burger"), menu=$("#menu");
  const setMenu=o=>{ menu.classList.toggle("open",o); burger.setAttribute("aria-expanded",String(o)); burger.setAttribute("aria-label",o?"Đóng menu":"Mở menu"); };
  burger.addEventListener("click",()=>setMenu(!menu.classList.contains("open")));
  menu.addEventListener("click",e=>{ if(e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&menu.classList.contains("open")){ setMenu(false); burger.focus(); } });
  document.addEventListener("click",e=>{ if(menu.classList.contains("open")&&!e.target.closest(".topbar")) setMenu(false); });
  const tabs=document.querySelectorAll("#media .tab");
  tabs.forEach(t=>t.addEventListener("click",()=>{
    tabs.forEach(x=>x.setAttribute("aria-pressed",String(x===t)));
    document.querySelectorAll("#linkGrid .lk").forEach(a=>{a.hidden=!(t.dataset.f==="all"||a.dataset.g===t.dataset.f);});
  }));
})();

function renderY26(){
  const box=$("#y26"); if(!box) return; box.textContent="";
  const h=el("div","y26-h"); h.append(el("h3",null,"Năm 2026 qua số liệu"));
  const a=el("a","y26-src","Tổng hợp: @gumano.gacha"); a.href="https://www.threads.com/@gumano.gacha/post/DgH6Ro6kiKl"; a.target="_blank"; a.rel="noopener"; h.appendChild(a); box.appendChild(h);
  const tl=el("div","y26-t"); Y26.tiles.forEach(([v,l])=>{ const d=el("div","y26-n"); d.append(el("b",null,v), el("span",null,l)); tl.appendChild(d); }); box.appendChild(tl);
  const fl=el("div","y26-f"); Y26.facts.forEach(([l,v])=>{ const d=el("div"); d.append(el("small",null,l), el("b",null,v)); fl.appendChild(d); }); box.appendChild(fl);
  const wrap=el("div","tablebox"); const t=el("table","y26-tb");
  t.innerHTML='<thead><tr><th>Giải</th><th>Kết quả</th><th class="n">Ván</th><th class="n">K/D/A</th><th class="n">KDA</th><th class="n">Tướng</th><th>Mục tiêu "smite"</th></tr></thead>';
  const tb=el("tbody");
  Y26.ev.forEach(([n,r,g,k,c,s])=>{
    const tr=el("tr"); const s3=kdaOf([k]);
    const rc=/Vô địch|HCV/.test(r)?"w":/Á quân|Top 1$|Top 2|Hạt giống/.test(r)?"m":r?"o":"";
    const cells=[[n,"en"],[r||"—","rs "+rc],[String(g),"n"],[k,"n"],[vn(s3.r.toFixed(1)),"n"],[String(c),"n"],[s||"—","sm"]];
    cells.forEach(([v,cl])=>tr.appendChild(el("td",cl,v))); tb.appendChild(tr);
  });
  t.appendChild(tb); wrap.appendChild(t); box.appendChild(wrap);
}
