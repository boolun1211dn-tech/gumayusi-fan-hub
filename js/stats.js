/* Số liệu từ data/stats.json. File này do scripts/update-stats.mjs đọc từ gol.gg, GitHub Actions chạy mỗi ngày. */
(function(){
  /* chạy trên máy thì đọc file ngay trong thư mục, trên web thì đọc bản mới nhất ở GitHub */
  const LOCAL=["localhost","127.0.0.1"].includes(location.hostname);
  const RAW="https://raw.githubusercontent.com/boolun1211dn-tech/gumayusi-fan-hub/main/data/stats.json";
  const vn1=(v,d)=>Number(v).toFixed(d).replace(".",",");
  const idOf=n=>String(n||"").replace(/[\s'.&]/g,"");
  const day=s=>String(s||"").split("-").reverse().join("/");
  const opp=m=>{ const p=String(m||"").split(" vs "); return p.find(x=>x!=="HLE")||m; };
  function setText(id,t){ const e=document.getElementById(id); if(e) e.textContent=t; }
  async function load(){
    for(const u of LOCAL?["data/stats.json"]:[RAW,"data/stats.json"]){ try{ const r=await fetch(u,{cache:"no-cache"}); if(r.ok){ const j=await r.json(); if(j.career&&j.career.games) return j; } }catch(_){} }
    throw new Error("no data");
  }
  function apply(j){
    const c=j.career;
    setText("kGames",String(c.games)); setText("kWL",`${c.wins} thắng · ${c.losses} thua`);
    setText("kWR",vn1(c.winRate,1)+"%"); const ring=(id,v)=>{ const r=document.getElementById(id); if(r) r.style.setProperty("--p",v); }; ring("kWRring",c.winRate); ring("kKPring",c.kp);
    setText("kKDA",vn1(c.kda,1)); setText("kDPM",vn1(c.dpm,1)); setText("kDPMsub",vn1(c.dmgPct,1)+"% sát thương của đội");
    setText("kKP",vn1(c.kp,1)+"%"); setText("kCS",vn1(c.csm,1)); setText("kGold",String(c.gpm)); setText("kVS",vn1(c.vspm,2));
    CHAMPS.length=0; c.champs.forEach(o=>{ const id=idOf(o.name); if(!CNAME[id]&&o.name!==id) CNAME[id]=o.name; CHAMPS.push({n:id,g:o.games,wr:o.winRate,kda:o.kda}); });
    renderChampTable();
    const hero=[...document.querySelectorAll(".herobar .st")].find(s=>/TỈ LỆ THẮNG/.test(s.textContent));
    if(hero){ hero.querySelector("b").textContent=vn1(c.winRate,1)+"%"; setText("heroGames",c.games+" ván"); }
    const R=j.recent||[], lm=document.getElementById("lastMatch"), box=document.getElementById("recent");
    if(lm&&R[0]){ const r=R[0]; lm.textContent=""; lm.appendChild(el("small",null,"VÁN GẦN NHẤT")); const p=el("p"); p.append(el("b",null,`${r.tournament.replace(" Main Event","")} · ${day(r.date)}`), `${r.win?"Thắng":"Thua"} ${opp(r.match)} · ${r.champion} ${r.kda}`); lm.appendChild(p); }
    if(box&&R.length){ box.textContent=""; const hd=el("div","hd"); hd.append(el("h3",null,"6 VÁN GẦN NHẤT"), el("span",null,"gol.gg")); box.appendChild(hd);
      const ol=el("ol","games");
      R.forEach(r=>{ const li=el("li","gm "+(r.win?"gw":"gl")); li.appendChild(champEl(idOf(r.champion)));
        const tx=el("div","gm-t"); tx.append(el("small",null,`${day(r.date)} · ${r.win?"Thắng":"Thua"} ${opp(r.match)}`), el("b",null,r.champion), el("span",null,r.kda+(r.dpm?` · ${r.dpm} DPM`:""))); li.appendChild(tx); ol.appendChild(li); });
      box.appendChild(ol); box.hidden=false; }
    const lb=document.getElementById("liveBar");
    if(lb){ lb.hidden=false; lb.className="livebar"; lb.textContent=""; lb.appendChild(el("span","dot")); lb.append("Số liệu từ "); const a=el("a",null,"gol.gg"); a.href=j.source; a.target="_blank"; a.rel="noopener"; lb.appendChild(a); lb.append(` · cập nhật ${new Date(j.updatedAt).toLocaleDateString("vi-VN")}`); }
  }
  document.addEventListener("DOMContentLoaded",()=>{ load().then(apply).catch(()=>{}); });
})();
