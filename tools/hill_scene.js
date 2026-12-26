/* hill: each gradient as a hill. s.view 'na'|'k', s.act 'show'|'roll'|'push'|'all', s.n pushes */
(function(){
const TER={na:{pts:[[120,820],[740,820],[1180,430],[1800,430]],lo:[740,820],hi:[1180,430],loDir:-1,
  labLo:["INSIDE THE CELL","Na⁺ low · 15 mM",[150,890]],labHi:["OUTSIDE THE CELL","Na⁺ high · 145 mM",[1250,500]]},
 k:{pts:[[120,430],[740,430],[1180,820],[1800,820]],lo:[1180,820],hi:[740,430],loDir:1,
  labLo:["OUTSIDE THE CELL","K⁺ low · 5 mM",[1250,890]],labHi:["INSIDE THE CELL","K⁺ high · 150 mM",[150,500]]}};
const PILE=n=>{const a=[];for(let i=0;i<n;i++){a.push([i%7,Math.floor(i/7)]);}return a;};
const ball=(k)=>`<circle r="26" fill="${k==="na"?"#D9BC82":"#8B3A2E"}" stroke="${k==="na"?"#FFE7A8":"#F5F1E8"}" stroke-width="2"/><text y="7" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="800" font-size="19" fill="${k==="na"?"#1B1B1D":"#F5F1E8"}">${k==="na"?"Na⁺":"K⁺"}</text>`;
function terr(v){const T=TER[v],p=T.pts;const d=`M${p.map(q=>q.join(" ")).join(" L")}`;
 return `<g class="hl-t" data-v="${v}" opacity="0"><path d="${d} L1800 1000 L120 1000 Z" fill="url(#hlf)"/><path class="hl-line" d="${d}" fill="none" stroke="#C9A14A" stroke-width="4"/>
 <line x1="960" y1="300" x2="960" y2="960" stroke="rgba(207,207,211,.35)" stroke-width="3" stroke-dasharray="4 12"/><text x="975" y="320" class="pm-rl">MEMBRANE</text>
 <text x="${T.labLo[2][0]}" y="${T.labLo[2][1]}" class="pm-rl">${T.labLo[0]}</text><text x="${T.labLo[2][0]}" y="${T.labLo[2][1]+38}" class="pm-rs">${T.labLo[1]}</text>
 <text x="${T.labHi[2][0]}" y="${T.labHi[2][1]}" class="pm-rl">${T.labHi[0]}</text><text x="${T.labHi[2][0]}" y="${T.labHi[2][1]+38}" class="pm-rs">${T.labHi[1]}</text>
 ${PILE(10).map((q,i)=>`<g class="hl-pile" transform="translate(${v==="na"?1290+q[0]*62:200+q[0]*62},${(v==="na"?430:430)-28-q[1]*54})">${ball(v)}</g>`).join("")}
 <g transform="translate(${v==="na"?420:1500},${820-28})">${ball(v)}</g></g>`;}
B.hill=s=>`<div class="pm-eb">${esc(s.eb||"")}</div><div class="pm-h hl-h"></div><div class="hl-count"><div class="n"></div><div class="l"></div></div><div class="hl-big"></div>
<svg class="pm-svg" viewBox="0 0 1920 1080" width="1920" height="1080"><defs><linearGradient id="hlf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9A14A" stop-opacity=".16"/><stop offset="1" stop-color="#C9A14A" stop-opacity="0"/></linearGradient></defs><g class="hl-cam">
${terr("na")}${terr("k")}
<g class="hl-roll" opacity="0">${ball("na")}</g><text class="cl-tag hl-tagd" x="560" y="600" opacity="0">downhill · free</text>
<g class="hl-pump" opacity="0"><rect x="-30" y="-40" width="26" height="80" rx="11" fill="#4a3d28" stroke="#C9A14A" stroke-width="3"/><rect x="4" y="-40" width="26" height="80" rx="11" fill="#4a3d28" stroke="#C9A14A" stroke-width="3"/><text y="70" text-anchor="middle" class="pm-rl" style="font-size:16px">PUMP</text></g>
<g class="hl-atp" opacity="0"><circle r="34" fill="none" stroke="#FFE7A8" stroke-width="4"/><rect x="-40" y="-20" width="80" height="40" rx="20" fill="#C9A14A"/><text y="8" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="800" font-size="20" fill="#1B1B1D">ATP</text></g>
${[0,1,2].map(i=>`<g class="hl-pb" data-i="${i}" opacity="0"></g>`).join("")}
<text class="cl-tag hl-tagu" opacity="0">uphill · costs ATP</text>
</g></svg>`;
function path(T,x){/* point on terrain at param x in [0,1]: 0 = low start, .25 low edge, .75 high edge, 1 = high side */
 const lo=T.lo,hi=T.hi,ls=[lo[0]+T.loDir*200,lo[1]],hs=[hi[0]-T.loDir*200,hi[1]];
 const seg=x<0.25?[ls,lo,x/0.25]:x<0.75?[lo,hi,(x-0.25)/0.5]:[hi,hs,(x-0.75)/0.25];return[seg[0][0]+(seg[1][0]-seg[0][0])*seg[2],seg[0][1]+(seg[1][1]-seg[0][1])*seg[2]-28];}
A.hill=(el,s,u,su)=>{const E=el.querySelector(".pm-eb");if(E.textContent!==s.eb)E.textContent=s.eb;fu(E,ease(su/0.6));
 const H=el.querySelector(".hl-h");if(H.textContent!==s.h){H.textContent=s.h;}fu(H,s._sceneFirst||s._newk?eo((u-0.1)/0.7):1,18);
 const v=s.view,T=TER[v];const vt=s.view0&&s.view0!==v?eo((u-0.1)/1.0):1;
 el.querySelectorAll(".hl-t").forEach(g=>{const o=g.dataset.v===v?vt:(g.dataset.v===s.view0?1-vt:0);g.setAttribute("opacity",(o*(s.act==="all"?0.35:1)).toFixed(2));
  const ln=g.querySelector(".hl-line");const L=ln.getTotalLength();ln.style.strokeDasharray=L;ln.style.strokeDashoffset=s._sceneFirst?L*(1-eo(su/1.6)):0;});
 const z=1+Math.min(su,40)*0.002;el.querySelector(".hl-cam").setAttribute("transform",`translate(${960*(1-z)},${620*(1-z)}) scale(${z})`);
 /* roll */
 const rb=el.querySelector(".hl-roll");let ro=0;if(s.act==="roll"){const ph=((u-0.6)%3.4)/3.4,x=1-Math.min(1,Math.max(0,ph)*1.25);const p=path(T,x*0.85+0.1);rb.setAttribute("transform",`translate(${p[0]},${p[1]}) rotate(${-x*720})`);ro=u<0.6?0:(ph<0.85?1:1-(ph-0.85)/0.15);}rb.setAttribute("opacity",ro.toFixed(2));
 el.querySelector(".hl-tagd").setAttribute("opacity",s.act==="roll"?eo((u-0.8)/0.6).toFixed(2):0);
 /* push */
 const n=s.act==="push"?s.n:0,D=s._dur||8,per=Math.min(3.2,(D-1)/Math.max(1,n));let cur=-1,ph=0;if(n){cur=Math.min(n-1,Math.floor(Math.max(0,u-0.5)/per));ph=Math.min(1,Math.max(0,(u-0.5-cur*per)/(per*0.85)));}
 el.querySelectorAll(".hl-pb").forEach(g=>{const i=+g.dataset.i;if(g.dataset.v!==v){g.dataset.v=v;g.innerHTML=ball(v);}let o=0,p=[0,0];
  if(i<n){if(i<cur){p=path(T,1);p[0]+=T.loDir*-(i*0);o=1;p=[ (T.loDir<0?1300:620)-i*62*(T.loDir<0?-1:1)+ (T.loDir<0?400:-400)*0, 430-28-2*54];}else if(i===cur){p=path(T,0.05+0.9*eo(ph));o=1;}}
  if(i<n&&i<cur){p=[T.loDir<0?1290+(3+i)*62:200+(3+i)*62,430-28-54];}g.setAttribute("transform",`translate(${p[0]},${p[1]})`);g.setAttribute("opacity",o);});
 const pu=el.querySelector(".hl-pump"),at=el.querySelector(".hl-atp");if(n&&u>0.3){const bp=path(T,0.05+0.9*eo(ph));const back=T.loDir<0?-60:60;const pp=[bp[0]+back,bp[1]+8];
  const ang=(ph>0.05&&ph<0.95)?(T.loDir<0?-41.6:41.6):0;pu.setAttribute("transform",`translate(${pp[0]},${pp[1]}) rotate(${ang})`);pu.setAttribute("opacity",ph>0.97?0.4:1);
  const ap=ph<0.18?1-ph/0.18:0;at.setAttribute("transform",`translate(${pp[0]},${pp[1]-70}) scale(${1+(1-ap)*0.6})`);at.setAttribute("opacity",ap.toFixed(2));}else{pu.setAttribute("opacity",0);at.setAttribute("opacity",0);}
 const tu=el.querySelector(".hl-tagu");tu.setAttribute("x",T.loDir<0?820:860);tu.setAttribute("y",T.loDir<0?560:560);tu.setAttribute("opacity",n?eo((u-1)/0.6).toFixed(2):0);
 const cn=el.querySelector(".hl-count");if(n){cn.querySelector(".n").textContent=String(Math.min(n,cur+(ph>0.9?1:0)))||"0";cn.querySelector(".l").textContent=v==="na"?"Na⁺ pushed out":"K⁺ pushed in";cn.style.opacity=eo((u-0.5)/0.5);}else cn.style.opacity=0;
 const bg=el.querySelector(".hl-big");if(s.act==="all"){if(!bg.dataset.on){bg.dataset.on=1;bg.innerHTML=`<span>3 Na⁺ out</span><span>2 K⁺ in</span><span>1 ATP</span><div class="pat">Primary active transport</div>`;}
  bg.querySelectorAll("span").forEach((e,i)=>{const kk=eo((u-0.3-i*0.9)/0.6);e.style.opacity=kk;e.style.transform=`translateY(${(1-kk)*30}px) scale(${0.9+0.1*kk})`;});const pt=bg.querySelector(".pat");const kp=eo((u-(s.patAt||4))/0.8);pt.style.opacity=kp;pt.style.transform=`translateY(${(1-kp)*20}px)`;bg.style.opacity=1;}else bg.style.opacity=0;};
})();
