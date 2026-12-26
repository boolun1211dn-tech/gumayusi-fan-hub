/* Bầu trời sau trang: hai lớp sao vẽ một lần (lớp sau nhấp nháy bằng CSS) và ba vệt sao băng. */
(function(){
  const sky=document.createElement("div"); sky.id="sky"; sky.setAttribute("aria-hidden","true");
  const A=document.createElement("canvas"), B=document.createElement("canvas"); sky.append(A,B);
  [["78%","6%"],["96%","22%"],["52%","3%"]].forEach(([l,t])=>{ const m=document.createElement("i"); m.style.left=l; m.style.top=t; sky.appendChild(m); });
  document.body.prepend(sky);
  let w0=0,h0=0;
  function draw(){
    const w=innerWidth,h=innerHeight; if(w===w0&&Math.abs(h-h0)<120) return; w0=w; h0=h;   /* thanh địa chỉ điện thoại ẩn hiện thì khỏi vẽ lại */
    const d=Math.min(2,devicePixelRatio||1); let s=7; const rnd=()=>(s=s*16807%2147483647)/2147483647;
    [[A,w*h/5200,1],[B,w*h/16000,1.7]].forEach(([c,n,size])=>{
      c.width=w*d; c.height=h*d; const g=c.getContext("2d"); g.scale(d,d);
      for(let i=0;i<n;i++){
        const x=rnd()*w, y=Math.pow(rnd(),1.3)*h, r=(.35+rnd()*.75)*size; g.globalAlpha=.3+rnd()*.7; g.fillStyle=rnd()<.28?"#ffd58a":"#e9ecff";
        g.beginPath(); g.arc(x,y,r,0,7); g.fill();
        if(c===B&&rnd()<.22){ const k=r*5; g.globalAlpha=.7; g.fillRect(x-k,y-.35,k*2,.7); g.fillRect(x-.35,y-k,.7,k*2); }
      }
    });
  }
  draw(); addEventListener("resize",draw);
})();
