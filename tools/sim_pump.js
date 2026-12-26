/* Hands-on pump: students choose the next step; plus a cell they can stress. Called as window.SIMS.pump(root, m) */
window.SIMS = window.SIMS || {};
window.SIMS.pump = function(root, m){
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const NA0=[[770,790],[850,850],[690,860]], NAS=[[960,548],[960,596],[960,644]], NAF=[[860,400],[1010,345],[1090,420]];
const K0=[[1190,385],[1280,440]], KS=[[960,572],[960,622]], KI=[[1110,805],[1200,865]];
const ACT=[["na","3 Na⁺ bind from inside"],["atp","ATP adds a phosphate"],["open","The pump opens outward and Na⁺ leave"],["k","2 K⁺ bind from outside"],["pi","The phosphate leaves and the pump flips back"],["kin","2 K⁺ are released inside"]];
const WHY={na:"Not yet. Sodium binds only when the pump is open to the inside (E1) and its sites are empty.",
 atp:"Not yet. ATP phosphorylates the pump after the three Na⁺ are bound.",
 open:"Not yet. The pump switches to its outward (E2) shape only after ATP adds a phosphate.",
 k:"Not yet. K⁺ binds from the outside, so the pump must first open outward and let its Na⁺ go.",
 pi:"Not yet. The phosphate comes off when K⁺ binds. K⁺ has to bind first.",
 kin:"Not yet. K⁺ is released inside only after the pump flips back to its E1 shape."};
const ORDER=[3,0,5,1,4,2];
function state(c){return{na:NA0.map((p,i)=>c===0?p:c<3?NAS[i]:NAF[i]),k:K0.map((p,i)=>c<4?p:c<6?KS[i]:KI[i]),m:c>=3&&c<=4?1:0,P:c>=2&&c<=4?1:0,atp:c<=1?1:0};}
const ion=(n,id)=>`<g id="${id}"><circle r="25" fill="${n?"#D9BC82":"#8B3A2E"}" stroke="${n?"#FFE7A8":"#F5F1E8"}" stroke-width="2"/><text y="7" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="800" font-size="19" fill="${n?"#1B1B1D":"#F5F1E8"}">${n?"Na⁺":"K⁺"}</text></g>`;
let mem="";for(let x=420;x<=1500;x+=26){if(x>800&&x<1120)continue;mem+=`<circle cx="${x}" cy="532" r="11" fill="rgba(207,207,211,.55)"/><circle cx="${x}" cy="658" r="11" fill="rgba(207,207,211,.55)"/><line x1="${x}" y1="544" x2="${x}" y2="646" stroke="rgba(207,207,211,.25)" stroke-width="6"/>`;}
root.innerHTML=`<h3>Try it: run the pump yourself</h3>
<p>Predict each step before it happens. Choose what you think comes next. A wrong choice tells you why it cannot happen yet.</p>
<div class="simgrid"><div class="stage"><svg viewBox="400 260 1120 680" role="img" aria-labelledby="pumpDesc"><title id="pumpDesc">A sodium potassium pump in the cell membrane. Outside the cell is at the top, inside is at the bottom.</title>
<rect x="400" y="260" width="1120" height="680" fill="#1B1B1D"/>
<text x="430" y="310" class="sl">OUTSIDE THE CELL</text><text x="430" y="910" class="sl">INSIDE THE CELL</text>${mem}
<g id="hL"><rect x="-62" y="-142" width="124" height="284" rx="54" fill="#3a3024" stroke="#C9A14A" stroke-width="3"/></g><g id="hR"><rect x="-62" y="-142" width="124" height="284" rx="54" fill="#3a3024" stroke="#C9A14A" stroke-width="3"/></g>
<g><rect x="1112" y="550" width="262" height="92" rx="12" fill="#121213" stroke="rgba(217,188,130,.45)"/><text id="eTag" x="1132" y="592" class="se">E1</text><text id="eSub" x="1132" y="624" class="ss">open to the inside</text></g>
${ion(1,"n0")}${ion(1,"n1")}${ion(1,"n2")}${ion(0,"k0")}${ion(0,"k1")}
<g id="atp"><rect x="-44" y="-22" width="88" height="44" rx="22" fill="#C9A14A"/><text y="8" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="800" font-size="21" fill="#1B1B1D">ATP</text></g>
<g id="pp"><circle r="21" fill="#F5F1E8" stroke="#8B3A2E" stroke-width="3"/><text y="7" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="800" font-size="20" fill="#8B3A2E">P</text></g>
</svg></div>
<div class="panel"><p class="q" id="simQ">Step 1 of 6: what happens first?</p><div class="choices" role="group" aria-labelledby="simQ">${ORDER.map(i=>`<button type="button" class="btn out ch" data-i="${i}">${ACT[i][1]}</button>`).join("")}</div>
<p class="fbk" id="simFb" role="status" aria-live="polite"></p>
<dl class="tally"><div><dt>Na⁺ moved out</dt><dd id="tNa">0</dd></div><div><dt>K⁺ moved in</dt><dd id="tK">0</dd></div><div><dt>ATP used</dt><dd id="tA">0</dd></div></dl>
<button type="button" class="btn" id="again" hidden>Run another cycle</button></div></div>
<h3>Try it: what if the pump slows or stops?</h3>
<p>Pick a condition and watch the cell. Then explain what you see. This is a teaching model: the directions are real, the sizes are not to scale.</p>
<div class="simgrid"><div class="stage"><svg viewBox="0 0 600 420" role="img" aria-labelledby="cellDesc"><title id="cellDesc">A cell whose size changes with the condition you choose.</title><rect width="600" height="420" fill="#1B1B1D"/>
<circle id="cellC" cx="300" cy="210" r="120" fill="#3a3024" stroke="#CFCFD3" stroke-width="8" stroke-dasharray="1 12" stroke-linecap="round"/><text id="cellT" x="300" y="218" text-anchor="middle" class="ss">normal size</text></svg></div>
<div class="panel"><fieldset><legend class="q">Condition</legend>${[["n","Normal: pumps working"],["s","No ATP: pumps stop"],["d","Digoxin: some pumps blocked"],["i","Insulin: pumps speed up"]].map((c,j)=>`<label class="rad"><input type="radio" name="cond" value="${c[0]}"${j?"":" checked"}> ${c[1]}</label>`).join("")}</fieldset>
<div class="bars">${[["na","Na⁺ inside the cell"],["ki","K⁺ inside the cell"],["kb","K⁺ outside the cell"],["vol","Cell volume"]].map(b=>`<div class="bar"><span>${b[1]}</span><span class="tr"><i id="b_${b[0]}"></i></span><span class="dir" id="d_${b[0]}">normal</span></div>`).join("")}</div>
<p class="fbk" id="cellFb" role="status" aria-live="polite"></p></div></div>`;
const $=id=>root.querySelector("#"+id);
let c=0,cur=state(0),tally=[0,0,0],busy=false;
function draw(S){const th=10*(1-2*S.m);$("hL").setAttribute("transform",`translate(880,596) rotate(${th})`);$("hR").setAttribute("transform",`translate(1040,596) rotate(${-th})`);
 S.na.forEach((p,i)=>$("n"+i).setAttribute("transform",`translate(${p[0]},${p[1]})`));S.k.forEach((p,i)=>$("k"+i).setAttribute("transform",`translate(${p[0]},${p[1]})`));
 $("atp").setAttribute("transform","translate(1250,800)");$("atp").setAttribute("opacity",S.atp);$("pp").setAttribute("transform","translate(1080,642)");$("pp").setAttribute("opacity",S.P);
 const e2=S.m>0.5;$("eTag").textContent=e2?"E2":"E1";$("eSub").textContent=e2?"open to the outside":"open to the inside";}
function lerpS(a,b,t){const L=(x,y)=>x+(y-x)*t,P=(p,q)=>[L(p[0],q[0]),L(p[1],q[1])];return{na:a.na.map((p,i)=>P(p,b.na[i])),k:a.k.map((p,i)=>P(p,b.k[i])),m:L(a.m,b.m),P:L(a.P,b.P),atp:L(a.atp,b.atp)};}
function go(to,done){const a=cur,b=state(to);if(RM){cur=b;draw(b);done();return;}busy=true;const t0=performance.now();
 (function f(now){const t=Math.min(1,(now-t0)/1100),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;draw(lerpS(a,b,e));if(t<1)requestAnimationFrame(f);else{cur=b;busy=false;done();}})(t0);}
draw(cur);
root.querySelectorAll(".ch").forEach(b=>b.addEventListener("click",()=>{if(busy||c>=6)return;const i=+b.dataset.i,fb=$("simFb");
 if(i!==c){fb.innerHTML=`<b class="no">${WHY[ACT[i][0]]}</b>`;return;}
 b.disabled=true;b.classList.add("done");go(c+1,()=>{});fb.innerHTML=`<b>Yes. Step ${c+1}: ${ACT[i][1]}.</b> ${m.steps[c].say}`;
 if(c===1){tally[2]++;}if(c===2){tally[0]+=3;}if(c===5){tally[1]+=2;}$("tNa").textContent=tally[0];$("tK").textContent=tally[1];$("tA").textContent=tally[2];
 c++;$("simQ").textContent=c<6?`Step ${c+1} of 6: what happens next?`:"Cycle complete: 3 Na⁺ out, 2 K⁺ in, 1 ATP.";if(c===6){$("again").hidden=false;}}));
$("again").addEventListener("click",()=>{c=0;cur=state(0);draw(cur);root.querySelectorAll(".ch").forEach(b=>{b.disabled=false;b.classList.remove("done")});$("again").hidden=true;$("simQ").textContent="Step 1 of 6: what happens first?";$("simFb").textContent="";root.querySelector(".ch").focus();});
/* cell model */
const P={n:1,s:0,d:0.8,i:1.25};const val={na:15,ki:150,kb:5,vol:1};
const tgt=p=>({na:Math.max(8,15+130*(1-p)),ki:Math.min(160,Math.max(20,150-130*(1-p))),kb:Math.min(8,Math.max(3.5,5+3*(1-p))),vol:1+Math.max(-0.05,(15+130*(1-p)-15)/260)});
const MAX={na:150,ki:170,kb:9,vol:1.6};
const SAY={n:"Pumps working. Na⁺ stays low inside, K⁺ stays high inside, and the cell keeps its size.",
 s:"No ATP. The leaks keep running but nothing pushes the ions back. Na⁺ rises inside, K⁺ falls inside and builds up outside, and water follows the extra solute in, so the cell swells.",
 d:"Digoxin. Fewer pumps are working, so Na⁺ inside rises a little and K⁺ inside falls a little. In heart cells the extra Na⁺ slows the Na⁺/Ca²⁺ exchanger, which is mechanism 3.",
 i:"Insulin. The pumps run faster, so more K⁺ moves from the blood into cells. K⁺ outside the cells falls, which is how insulin treats a dangerously high K⁺."};
let cond="n",T=tgt(1),last=performance.now(),cellTimer=null;const base=tgt(1);
function cellDraw(){for(const k in val){const pct=Math.min(100,val[k]/MAX[k]*100);$("b_"+k).style.width=pct+"%";const d=val[k]-base[k];$("d_"+k).textContent=Math.abs(d)<(k==="vol"?0.02:k==="kb"?0.2:3)?"normal":d>0?"higher":"lower";}
 $("cellC").setAttribute("r",(120*Math.sqrt(val.vol)).toFixed(1));$("cellT").textContent=val.vol>1.08?"swelling":"normal size";}
function tick(now){const dt=Math.min(0.1,(now-last)/1000);last=now;let moving=false;for(const k in val){const d=T[k]-val[k];val[k]+=d*Math.min(1,dt/1.6);if(Math.abs(d)>(k==="vol"||k==="kb"?0.005:0.3))moving=true;}cellDraw();if(moving)cellTimer=requestAnimationFrame(tick);else cellTimer=null;}
root.querySelectorAll("input[name=cond]").forEach(r=>r.addEventListener("change",()=>{cond=r.value;T=tgt(P[cond]);$("cellFb").textContent=SAY[cond];
 if(RM){Object.assign(val,T);cellDraw();return;}if(!cellTimer){last=performance.now();cellTimer=requestAnimationFrame(tick);}}));
cellDraw();
};
