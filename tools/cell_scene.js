/* cell: one big cell with ion particles, leaks, pumps, signals, water. Each beat gives p0 (start) and p (target) props and cam0/cam. */
(function(){
const C=[800,600];
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const R=rng(7);
function outside(n){const a=[];let g=0;while(a.length<n&&g<5000){g++;const ang=R()*Math.PI*2,d=50+R()*250;const x=C[0]+Math.cos(ang)*(300+d),y=C[1]+Math.sin(ang)*(300+d);if(y<250||y>960||x<60||x>1240)continue;a.push([ang,d,R()*6.28]);}return a;}
function inside(n){const a=[];for(let i=0;i<n;i++){a.push([R()*Math.PI*2,Math.sqrt(R())*0.82,R()*6.28]);}return a;}
const SET={naO:outside(42),naI:inside(4),kI:inside(44),kO:outside(3),kOx:outside(22),naIx:inside(18)};
const KIND={naO:"n",naI:"n",naIx:"n",kI:"k",kO:"k",kOx:"k"};
const DEF={naO:0,naI:0,kI:0,kO:0,kOx:0,naIx:0,naL:0,kL:0,panNa:0,panK:0,leak:0,pumps:0,pflux:0,dig:0,noatp:0,sglt:0,signal:0,water:0,r:300,mem:0,pspd:1};
const ion=(k,r=17)=>`<circle r="${r}" fill="${k==="n"?"#D9BC82":"#8B3A2E"}" stroke="${k==="n"?"#FFE7A8":"#F5F1E8"}" stroke-width="1.5"/><text y="5" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="800" font-size="13" fill="${k==="n"?"#1B1B1D":"#F5F1E8"}">${k==="n"?"Na⁺":"K⁺"}</text>`;
const LEAK_NA=[200,325],LEAK_K=[35,150],PUMPA=[0,60,120,180,240,300].map(a=>a+15),SGLT=170,SIG=0;
const DROP='<path d="M0,-18 C12,0 12,13 0,13 C-12,13 -12,0 0,-18 Z" fill="#E8E4DC" opacity=".9"/>';
B.cell=s=>{let h=`<div class="pm-eb cl-eb">${esc(s.eb||"")}</div><div class="pm-h cl-h">${esc(s.h||"")}</div><div class="cl-cap"></div>`;
 h+=`<svg class="pm-svg" viewBox="0 0 1920 1080" width="1920" height="1080"><defs><radialGradient id="cyto" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#3a2f22" stop-opacity=".55"/><stop offset="1" stop-color="#241f1a" stop-opacity=".35"/></radialGradient></defs><g class="cl-cam">`;
 h+=`<text class="cl-big na" x="250" y="420" text-anchor="middle">Na⁺</text><text class="cl-sm na" x="800" y="800" text-anchor="middle">Na⁺</text>`;
 h+=`<circle class="cl-in" cx="${C[0]}" cy="${C[1]}" r="300" fill="url(#cyto)"/>`;
 h+=`<text class="cl-big k" x="800" y="630" text-anchor="middle">K⁺</text><text class="cl-sm k" x="300" y="900" text-anchor="middle">K⁺</text>`;
 h+=`<circle class="cl-m1" cx="${C[0]}" cy="${C[1]}" r="312" fill="none" stroke="rgba(207,207,211,.6)" stroke-width="11" stroke-linecap="round" stroke-dasharray="0 21"/><circle class="cl-m2" cx="${C[0]}" cy="${C[1]}" r="288" fill="none" stroke="rgba(207,207,211,.6)" stroke-width="11" stroke-linecap="round" stroke-dasharray="0 21"/><circle class="cl-m3" cx="${C[0]}" cy="${C[1]}" r="300" fill="none" stroke="rgba(207,207,211,.14)" stroke-width="20"/>`;
 for(const k in SET)SET[k].forEach((p,i)=>{h+=`<g class="cp" data-s="${k}" data-i="${i}" opacity="0">${ion(KIND[k])}</g>`;});
 [...LEAK_NA,...LEAK_K].forEach((a,i)=>{h+=`<g class="cl-ch" data-a="${a}" opacity="0"><rect x="-16" y="-34" width="32" height="68" rx="8" fill="#121213" stroke="#CFCFD3" stroke-width="2"/></g>`;});
 for(let j=0;j<4;j++){LEAK_NA.forEach((a,i)=>h+=`<g class="fx" data-t="lna" data-a="${a}" data-j="${j}" opacity="0">${ion("n",15)}</g>`);LEAK_K.forEach((a,i)=>h+=`<g class="fx" data-t="lk" data-a="${a}" data-j="${j}" opacity="0">${ion("k",15)}</g>`);}
 PUMPA.forEach((a,i)=>{h+=`<g class="cl-pu" data-i="${i}" opacity="0"><rect x="-22" y="-30" width="20" height="60" rx="9" fill="#4a3d28" stroke="#C9A14A" stroke-width="2.5"/><rect x="2" y="-30" width="20" height="60" rx="9" fill="#4a3d28" stroke="#C9A14A" stroke-width="2.5"/><circle class="spark" cx="0" cy="0" r="10" fill="none" stroke="#FFE7A8" stroke-width="3" opacity="0"/><g class="dg" opacity="0"><circle r="20" cx="0" cy="-52" fill="#8B3A2E" stroke="#F5F1E8" stroke-width="2"/><text x="0" y="-45" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="800" font-size="20" fill="#F5F1E8">D</text></g></g>`;
  for(let j=0;j<3;j++)h+=`<g class="fx" data-t="pna" data-a="${a-4}" data-j="${j}" data-p="${i}" opacity="0">${ion("n",15)}</g>`;for(let j=0;j<2;j++)h+=`<g class="fx" data-t="pk" data-a="${a+4}" data-j="${j}" data-p="${i}" opacity="0">${ion("k",15)}</g>`;});
 for(let j=0;j<10;j++)h+=`<g class="fx" data-t="sig" data-j="${j}" opacity="0">${ion("n",15)}</g>`;
 h+=`<path class="cl-arc" fill="none" stroke="#FFE7A8" stroke-width="16" stroke-linecap="round" opacity="0"/>`;
 h+=`<g class="cl-sg" opacity="0"><rect x="-26" y="-40" width="52" height="80" rx="12" fill="#2a2420" stroke="#F5F1E8" stroke-width="2.5"/></g>`;
 for(let j=0;j<3;j++)h+=`<g class="fx" data-t="sgn" data-j="${j}" opacity="0">${ion("n",15)}</g><g class="fx" data-t="sgg" data-j="${j}" opacity="0"><polygon points="0,-16 14,-8 14,8 0,16 -14,8 -14,-8" fill="#F5F1E8" stroke="#C9A14A" stroke-width="2"/><text y="5" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="800" font-size="12" fill="#1B1B1D">Glu</text></g>`;
 for(let j=0;j<20;j++)h+=`<g class="fx" data-t="w" data-j="${j}" opacity="0">${DROP}</g>`;
 h+=`<g class="cl-tags"><text class="cl-tag t-leak" x="0" y="0" opacity="0">downhill</text><text class="cl-tag t-pump" opacity="0">uphill · ATP</text></g>`;
 h+=`</g>`;
 /* right panel */
 h+=`<g class="cl-pan na" opacity="0"><text x="1440" y="470" class="cl-x">10×</text><text x="1446" y="515" class="pm-rs">more sodium outside</text><rect class="b1" x="1450" width="120" fill="#D9BC82"/><rect class="b2" x="1620" width="120" fill="#D9BC82" opacity=".55"/><text x="1510" y="940" text-anchor="middle" class="pm-rs">outside</text><text x="1680" y="940" text-anchor="middle" class="pm-rs">inside</text><text class="v1" x="1510" text-anchor="middle" class="pm-rs" style="font:800 26px 'Plus Jakarta Sans';fill:#F5F1E8">145 mM</text><text class="v2" x="1680" text-anchor="middle" style="font:800 26px 'Plus Jakarta Sans';fill:#F5F1E8">15 mM</text></g>`;
 h+=`<g class="cl-pan k" opacity="0"><text x="1440" y="470" class="cl-x">30×</text><text x="1446" y="515" class="pm-rs">more potassium inside</text><rect class="b1" x="1450" width="120" fill="#8B3A2E" stroke="#F5F1E8" stroke-width="1.5"/><rect class="b2" x="1620" width="120" fill="#8B3A2E" stroke="#F5F1E8" stroke-width="1.5"/><text x="1510" y="940" text-anchor="middle" class="pm-rs">inside</text><text x="1680" y="940" text-anchor="middle" class="pm-rs">outside</text><text class="v1" x="1510" text-anchor="middle" style="font:800 26px 'Plus Jakarta Sans';fill:#F5F1E8">150 mM</text><text class="v2" x="1680" text-anchor="middle" style="font:800 26px 'Plus Jakarta Sans';fill:#F5F1E8">5 mM</text></g>`;
 return h+`</svg>`;};
const fr=x=>x-Math.floor(x);
A.cell=(el,s,u,su)=>{const E=el.querySelector(".cl-eb");if(E.textContent!==s.eb)E.textContent=s.eb;fu(E,ease(su/0.6));const H=el.querySelector(".cl-h");if(H.textContent!==s.h)H.textContent=s.h;fu(H,eo((su-0.2)/0.8),18);
 const cap=el.querySelector(".cl-cap");if(cap.dataset.t!==(s.cap||"")){cap.dataset.t=s.cap||"";cap.textContent=s.cap||"";}fu(cap,s.cap?eo((u-0.5)/0.8):0,20);
 const k=eo(u/(s.lerp||1.2));const P={};for(const n in DEF){const a=(s.p0||{})[n]??DEF[n],b=(s.p||{})[n]??DEF[n];P[n]=a+(b-a)*k;}
 const c0=s.cam0||[960,560,1],c1=s.cam||[960,560,1],kc=eo(u/(s.camT||2.2));const cx=c0[0]+(c1[0]-c0[0])*kc,cy=c0[1]+(c1[1]-c0[1])*kc,z=(c0[2]+(c1[2]-c0[2])*kc)*(1+Math.min(su,60)*0.0008);
 el.querySelector(".cl-cam").setAttribute("transform",`translate(960,560) scale(${z.toFixed(4)}) translate(${-cx},${-cy})`);
 const r=P.r,t=su;
 [[".cl-m1",r+12],[".cl-m2",r-12],[".cl-m3",r],[".cl-in",r]].forEach(([q,rr])=>{const c=el.querySelector(q);c.setAttribute("r",rr.toFixed(1));c.setAttribute("opacity",P.mem.toFixed(2));});
 el.querySelectorAll(".cp").forEach(g=>{const S=g.dataset.s,i=+g.dataset.i,p=SET[S][i];let x,y;
  if(S==="naI"||S==="kI"||S==="naIx"){const rr=p[1]*(r-30);x=C[0]+Math.cos(p[0]+0.05*Math.sin(t*0.3+p[2]))*rr+Math.sin(t*0.7+p[2])*6;y=C[1]+Math.sin(p[0])*rr+Math.cos(t*0.6+p[2])*6;}
  else{const d=Math.max(p[1]+300,r+45);x=C[0]+Math.cos(p[0])*d+Math.sin(t*0.5+p[2])*9;y=C[1]+Math.sin(p[0])*d+Math.cos(t*0.45+p[2])*9;}
  g.setAttribute("transform",`translate(${x.toFixed(1)},${y.toFixed(1)})`);g.setAttribute("opacity",P[S].toFixed(3));});
 const big=(q,o)=>el.querySelectorAll(q).forEach(e=>e.setAttribute("opacity",o.toFixed(3)));big(".cl-big.na,.cl-sm.na",P.naL);big(".cl-big.k,.cl-sm.k",P.kL);
 const pol=(a,d)=>[C[0]+Math.cos(a*Math.PI/180)*d,C[1]+Math.sin(a*Math.PI/180)*d];
 el.querySelectorAll(".cl-ch").forEach(g=>{const a=+g.dataset.a,p=pol(a,r);g.setAttribute("transform",`translate(${p[0]},${p[1]}) rotate(${a+90})`);g.setAttribute("opacity",P.leak.toFixed(2));});
 el.querySelectorAll(".cl-pu").forEach(g=>{const i=+g.dataset.i,a=PUMPA[i],p=pol(a,r);g.setAttribute("transform",`translate(${p[0]},${p[1]}) rotate(${a+90})`);g.setAttribute("opacity",P.pumps.toFixed(2));
  const blk=P.dig>0.5&&i%2===0;g.querySelector(".dg").setAttribute("opacity",(i%2===0?P.dig:0).toFixed(2));
  g.querySelectorAll("rect").forEach(rc=>rc.setAttribute("stroke",P.noatp>0.5?"#6a6a70":"#C9A14A"));
  const ph=fr(t*0.5*P.pspd+i*0.17);const sp=g.querySelector(".spark");sp.setAttribute("opacity",(blk||P.noatp>0.5?0:(ph<0.25?1-ph*4:0)*P.pflux).toFixed(2));sp.setAttribute("r",(10+ph*80).toFixed(1));});
 el.querySelectorAll(".fx").forEach(g=>{const ty=g.dataset.t,j=+g.dataset.j;let x=-99,y=-99,o=0;
  if(ty==="lna"||ty==="lk"){const a=+g.dataset.a,ph=fr(t*0.28+j/4+a/97);const d=ty==="lna"?r+120-ph*220:r-100+ph*220;[x,y]=pol(a,d);o=P.leak*Math.sin(Math.PI*ph);}
  else if(ty==="pna"||ty==="pk"){const pi=+g.dataset.p,a=+g.dataset.a,ph=fr(t*0.5*P.pspd+pi*0.17+j*0.12);const d=ty==="pna"?r-80+ph*220:r+140-ph*220;[x,y]=pol(a,d);const blk=P.dig>0.5&&pi%2===0;o=(blk?0:1)*(1-P.noatp)*P.pflux*Math.sin(Math.PI*ph);}
  else if(ty==="sig"){const ph=fr(t*0.9+j/10);const a=SIG+(j-4.5)*3;[x,y]=pol(a,r+140-ph*280);o=P.signal*Math.sin(Math.PI*ph);}
  else if(ty==="sgn"||ty==="sgg"){const ph=fr(t*0.35+j/3);[x,y]=pol(SGLT+(ty==="sgn"?-3:3),r+150-ph*300);o=P.sglt*Math.sin(Math.PI*ph);}
  else if(ty==="w"){const a=j*(360/20)+10,ph=fr(t*0.3+j*0.37);[x,y]=pol(a,r+140-ph*200);o=P.water*Math.sin(Math.PI*ph);}
  g.setAttribute("transform",`translate(${x.toFixed(1)},${y.toFixed(1)})`);g.setAttribute("opacity",Math.max(0,o).toFixed(3));});
 const arc=el.querySelector(".cl-arc");if(P.signal>0.01){const a0=(t*90)%360,a1=a0+50;const p0=pol(a0,r),p1=pol(a1,r);arc.setAttribute("d",`M${p0[0]} ${p0[1]} A${r} ${r} 0 0 1 ${p1[0]} ${p1[1]}`);}arc.setAttribute("opacity",(P.signal*0.85).toFixed(2));
 const sg=el.querySelector(".cl-sg");const sp=pol(SGLT,r);sg.setAttribute("transform",`translate(${sp[0]},${sp[1]}) rotate(${SGLT+90})`);sg.setAttribute("opacity",P.sglt.toFixed(2));
 const tl=el.querySelector(".t-leak");const lp=pol(LEAK_NA[0]-14,r+150);tl.setAttribute("x",lp[0]-60);tl.setAttribute("y",lp[1]);tl.setAttribute("opacity",(P.leak*(1-P.pflux)).toFixed(2));
 const tp=el.querySelector(".t-pump");const pp=pol(PUMPA[0]-8,r+170);tp.setAttribute("x",pp[0]-40);tp.setAttribute("y",pp[1]+40);tp.setAttribute("opacity",(P.pflux*(1-P.noatp)*(1-P.dig)).toFixed(2));
 [["na",P.panNa,[319,33]],["k",P.panK,[330,11]]].forEach(([n,o,hh])=>{const g=el.querySelector(".cl-pan."+n);g.setAttribute("opacity",o.toFixed(2));const kb=eo((u-0.8)/1.4)*(o>0.5?1:1);
  const h1=hh[0]*kb,h2=hh[1]*kb;const b1=g.querySelector(".b1"),b2=g.querySelector(".b2");b1.setAttribute("y",900-h1);b1.setAttribute("height",h1);b2.setAttribute("y",900-h2);b2.setAttribute("height",h2);
  g.querySelector(".v1").setAttribute("y",888-h1);g.querySelector(".v2").setAttribute("y",888-h2);});};
})();
