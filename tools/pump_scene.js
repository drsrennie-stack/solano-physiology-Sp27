/* pump: animated Na+/K+-ATPase cycle. s.k = step (1..6, 7 = wrap). u = time in beat, su = time in scene */
(function(){
const lerp=(a,b,t)=>a+(b-a)*t, L2=(p,q,t)=>[lerp(p[0],q[0],t),lerp(p[1],q[1],t)];
const NA0=[[770,790],[850,850],[690,860]], NAS=[[960,548],[960,596],[960,644]], NAO=[[860,400],[1010,345],[1090,420]], NAF=[[760,390],[1040,315],[1170,300]];
const K0=[[1190,385],[1280,440]], KS=[[960,572],[960,622]], KI=[[1110,805],[1200,865]];
const BGO=[[600,360,"n"],[680,450,"n"],[1330,350,"n"],[1430,450,"n"],[1560,370,"n"],[1680,460,"n"],[1500,330,"k"],[540,470,"n"],[1270,470,"n"],[1740,345,"n"],[700,330,"k"],[1610,470,"n"]];
const BGI=[[600,760,"k"],[540,860,"k"],[1330,760,"k"],[1420,870,"k"],[1560,770,"k"],[1680,860,"k"],[1490,840,"n"],[680,900,"k"],[1300,900,"k"],[1740,760,"k"],[620,820,"n"],[1620,900,"k"]];
function ion(kind,id){const na=kind==="n";return `<g class="pi" data-id="${id}"><circle r="25" fill="${na?"#D9BC82":"#8B3A2E"}" stroke="${na?"#FFE7A8":"#F5F1E8"}" stroke-width="2"/><text y="7" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="800" font-size="19" fill="${na?"#1B1B1D":"#F5F1E8"}">${na?"Na⁺":"K⁺"}</text></g>`;}
function pill(id,txt,fill,col){return `<g class="pi" data-id="${id}" opacity="0"><rect x="-44" y="-22" width="88" height="44" rx="22" fill="${fill}" stroke="#F5F1E8" stroke-width="1.5"/><text y="8" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="800" font-size="21" fill="${col}">${txt}</text></g>`;}
function membrane(){let h="";for(let x=130;x<=1790;x+=26){if(x>800&&x<1120)continue;
 h+=`<line x1="${x-4}" y1="542" x2="${x-4}" y2="590" stroke="rgba(207,207,211,.28)" stroke-width="3"/><line x1="${x+4}" y1="542" x2="${x+4}" y2="590" stroke="rgba(207,207,211,.28)" stroke-width="3"/><circle cx="${x}" cy="532" r="11" fill="rgba(207,207,211,.55)"/>`;
 h+=`<line x1="${x-4}" y1="600" x2="${x-4}" y2="648" stroke="rgba(207,207,211,.28)" stroke-width="3"/><line x1="${x+4}" y1="600" x2="${x+4}" y2="648" stroke="rgba(207,207,211,.28)" stroke-width="3"/><circle cx="${x}" cy="658" r="11" fill="rgba(207,207,211,.55)"/>`;}return h;}
B.pump=s=>`<div class="pm-eb">${esc(s.eb||"")}</div><div class="pm-h"></div>
<div class="pm-chips"><span data-c="0">3 Na⁺ out</span><span data-c="1">2 K⁺ in</span><span data-c="2">1 ATP</span></div>
<div class="pm-dots">${[1,2,3,4,5,6].map(i=>`<i data-d="${i}"></i>`).join("")}</div>
<svg class="pm-svg" viewBox="0 0 1920 1080" width="1920" height="1080"><g class="pm-cam">
<text x="150" y="330" class="pm-rl">OUTSIDE THE CELL</text><text x="150" y="368" class="pm-rs">Na⁺ high · K⁺ low</text>
<text x="150" y="860" class="pm-rl">INSIDE THE CELL</text><text x="150" y="898" class="pm-rs">K⁺ high · Na⁺ low</text>
${membrane()}
<g class="pm-bg">${BGO.concat(BGI).map((p,i)=>`<g class="pb" data-i="${i}" opacity=".55">${ion(p[2],"b"+i).replace('class="pi"','')}</g>`).join("")}</g>
<g class="pm-halfL"><rect x="-62" y="-142" width="124" height="284" rx="54" fill="url(#pmg)" stroke="#C9A14A" stroke-width="3"/></g>
<g class="pm-halfR"><rect x="-62" y="-142" width="124" height="284" rx="54" fill="url(#pmg)" stroke="#C9A14A" stroke-width="3"/></g>
<defs><linearGradient id="pmg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a3d28"/><stop offset="1" stop-color="#2a2420"/></linearGradient></defs>
<g class="pm-tag"><rect x="1112" y="550" width="262" height="92" rx="12" fill="rgba(18,18,19,.94)" stroke="rgba(217,188,130,.45)"/><text x="1132" y="592" class="pm-e">E1</text><text x="1132" y="624" class="pm-es">open to the inside</text></g>
<g class="pm-flash" opacity="0"><circle cx="1040" cy="700" r="40" fill="none" stroke="#FFE7A8" stroke-width="4"/></g>
${ion("n","n0")}${ion("n","n1")}${ion("n","n2")}${ion("k","k0")}${ion("k","k1")}
${pill("atp","ATP","#C9A14A","#1B1B1D")}${pill("adp","ADP","#4A4A4F","#F5F1E8")}
<g class="pi" data-id="p" opacity="0"><circle r="21" fill="#F5F1E8" stroke="#8B3A2E" stroke-width="3"/><text y="7" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="800" font-size="20" fill="#8B3A2E">P</text></g>

<g class="pm-up" data-k="3" opacity="0"><path d="M930 470 C 900 400, 880 340, 840 270" fill="none" stroke="#FFE7A8" stroke-width="5" stroke-linecap="round"/><polygon points="840,250 826,282 856,280" fill="#FFE7A8"/><text x="430" y="262" class="cl-tag">uphill: Na⁺ out to high Na⁺</text></g>
<g class="pm-up" data-k="6" opacity="0"><path d="M985 720 C 1010 790, 1030 840, 1060 900" fill="none" stroke="#FFE7A8" stroke-width="5" stroke-linecap="round"/><polygon points="1068,920 1048,892 1076,888" fill="#FFE7A8"/><text x="1090" y="955" class="cl-tag">uphill: K⁺ in to high K⁺</text></g>
</g></svg>`;
function place(el,id,p,o){const g=el.querySelector(`.pi[data-id="${id}"]`);if(!g)return;g.setAttribute("transform",`translate(${p[0].toFixed(1)},${p[1].toFixed(1)})`);if(o!==undefined)g.setAttribute("opacity",o.toFixed(3));}
function st(k,u){ /* state after time u into step k */
 const T=(a,b)=>eo((u-a)/(b-a));const r={m:0,na:NA0.map(p=>p.slice()),k:K0.map(p=>p.slice()),atp:[1250,800,0],adp:[1040,700,0],p:[1080,642,0],fl:0,chips:[0,0,0],net:0};
 if(k===0)return r;
 r.atp[2]=1; r.na=NA0.map((p,i)=>k>1?NAS[i]:L2(p,NAS[i],T(0.3+i*0.35,1.8+i*0.35)));
 if(k===1)return r;
 if(k===2){const a=T(0.2,1.3);r.atp=[lerp(1250,1040,a),lerp(800,700,a),1];
  if(u>1.3){r.atp[2]=0;r.fl=1-cl((u-1.3)/0.9);const d=T(1.4,2.8);r.adp=[lerp(1040,1310,d),lerp(700,860,d),1-cl((u-2.6)/0.8)];r.p[2]=cl((u-1.3)/0.3);r.chips[2]=cl((u-1.3)/0.5);}return r;}
 r.atp[2]=0;r.p[2]=1;r.chips[2]=1;
 if(k===3){r.m=T(0.2,1.6);r.na=NAS.map((p,i)=>{const a=T(1.3+i*0.25,2.9+i*0.25);return a<1?L2(p,NAO[i],a):L2(NAO[i],NAF[i],T(2.9+i*0.25,6))});r.chips[0]=T(2.4,3.0);return r;}
 r.m=1;r.chips[0]=1;r.na=NAF.map(p=>p.slice());
 if(k===4){r.k=K0.map((p,i)=>L2(p,KS[i],T(0.3+i*0.4,1.9+i*0.4)));return r;}
 r.k=KS.map(p=>p.slice());
 if(k===5){const d=T(0.2,1.4);r.p=[lerp(1080,1200,d),lerp(642,900,d),1-cl((u-1.6)/0.8)];r.m=1-T(1.0,2.4);return r;}
 r.p[2]=0;r.m=0;
 r.k=KS.map((p,i)=>k>6?KI[i]:L2(p,KI[i],T(0.3+i*0.35,1.9+i*0.35)));r.chips[1]=k>6?1:T(1.6,2.3);
 if(k>6)r.net=eo(u/0.8);return r;}
A.pump=(el,s,u,su)=>{const k=s.k||0;const E=el.querySelector(".pm-eb");if(E.textContent!==s.eb)E.textContent=s.eb;fu(E,ease(su/0.6));
 const H=el.querySelector(".pm-h");if(H.dataset.k!==String(k)){H.dataset.k=String(k);H.textContent=s.steps[Math.min(k,s.steps.length)-1]||s.h||"";}
 fu(H,s._sceneFirst||s._newk?eo((u-0.05)/0.6):1,18);
 const r=st(k,u);const cam=el.querySelector(".pm-cam");const z=1+Math.min(su,80)*0.0012;cam.setAttribute("transform",`translate(${960*(1-z)},${600*(1-z)}) scale(${z})`);
 const th=10*(1-2*r.m);el.querySelector(".pm-halfL").setAttribute("transform",`translate(880,596) rotate(${th})`);el.querySelector(".pm-halfR").setAttribute("transform",`translate(1040,596) rotate(${-th})`);
 const tag=el.querySelector(".pm-tag");const e2=r.m>0.5;tag.querySelector(".pm-e").textContent=e2?"E2":"E1";tag.querySelector(".pm-es").textContent=e2?"open to the outside":"open to the inside";tag.setAttribute("opacity",(0.35+0.65*Math.abs(r.m-0.5)*2).toFixed(2));
 r.na.forEach((p,i)=>place(el,"n"+i,p,1));r.k.forEach((p,i)=>place(el,"k"+i,p,1));
 place(el,"atp",r.atp,r.atp[2]);place(el,"adp",r.adp,k===2?r.adp[2]:0);place(el,"p",r.p,r.p[2]);
 el.querySelector(".pm-flash").setAttribute("opacity",r.fl.toFixed(2));el.querySelector(".pm-flash circle").setAttribute("r",(40+(1-r.fl)*50).toFixed(1));
 el.querySelectorAll(".pm-chips span").forEach((c,i)=>{c.classList.toggle("on",r.chips[i]>0.5);c.style.opacity=0.45+0.55*r.chips[i];});
 el.querySelectorAll(".pm-up").forEach(g=>{const kk=+g.dataset.k;g.setAttribute("opacity",(k===kk?eo((u-(kk===3?1.4:0.6))/0.6):0).toFixed(2));});
 el.querySelectorAll(".pm-dots i").forEach(d=>{const n=+d.dataset.d;d.className=n===k?"on":n<k?"done":"";});
 
 const t=su;el.querySelectorAll(".pb").forEach(g=>{const i=+g.dataset.i,p=(i<BGO.length?BGO[i]:BGI[i-BGO.length]);g.setAttribute("transform",`translate(${(p[0]+Math.sin(t*0.5+i)*14).toFixed(1)},${(p[1]+Math.cos(t*0.4+i*1.7)*10).toFixed(1)})`);});};
})();
