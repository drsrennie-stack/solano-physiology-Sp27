/* BIO 005 mechanism engine: draws each visual state as an animated SVG. Shared by the student slides and the recording studio. */
const LEVELS = ["Atoms","Molecules","Cells","Tissues","Organs","Organ systems","Organism","Population","Ecosystem","Biosphere"];
const EXAMPLES = ["C, H, O, N","glucose, insulin, GLUT4","a muscle fiber","muscle tissue","the pancreas","endocrine system","you","",""," "];
const LV = {organism:6, cell:2, molecule:1, organelle:"org", tissue:3, organ:4, system:5};
const MECH = [
  ["↑ Blood glucose after a meal","organism"],
  ["Beta cells release insulin","cell"],
  ["Insulin binds its receptor-enzyme","molecule"],
  ["GLUT4 vesicles move to the surface","organelle"],
  ["Exocytosis: GLUT4 into the membrane","molecule"],
  ["Glucose enters by facilitated diffusion","tissue"],
  ["Blood glucose back toward baseline","organism"]];
var esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* ---------- small drawing helpers ---------- */
function T(x,y,s,o={}){ const sz=o.size||16, w=o.w||400, f=o.fill||"var(--ink)", a=o.anchor||"start";
  return `<text x="${x}" y="${y}" font-size="${sz}" font-weight="${w}" fill="${f}" text-anchor="${a}"${o.ls?` letter-spacing="${o.ls}"`:""}>${esc(s)}</text>`; }
function TW(x,y,s,max,o={}){ // wrapped text
  const words=String(s).split(" "), lines=[]; let cur="";
  const per = Math.floor(max/((o.size||16)*0.53));
  words.forEach(w=>{ if((cur+" "+w).trim().length>per){ lines.push(cur.trim()); cur=w; } else cur+=" "+w; }); if(cur.trim()) lines.push(cur.trim());
  const lh=(o.size||16)*1.4; return lines.map((l,i)=>T(x,y+i*lh,l,o)).join(""); }
const F = (d, inner) => `<g class="fi" style="animation-delay:${d}s">${inner}</g>`;
function eyebrow(x,y,s){ return T(x,y,s.toUpperCase(),{size:12,w:600,fill:"var(--ox)",ls:"2.4"}); }
function rule(x,y,w){ return `<line x1="${x}" y1="${y}" x2="${x+w}" y2="${y}" stroke="var(--gold)" stroke-width="1.5"/>`; }
function card(x,y,w,h,o={}){ return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${o.fill||"var(--paper)"}" stroke="${o.stroke||"var(--line)"}" stroke-width="${o.sw||1}" filter="url(#sh)"/>`; }
function arrowD(x1,y1,x2,y2,c="var(--mute)"){ return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="1.6" marker-end="url(#ah)"/>`; }
function hex(x,y,r=9,fill="var(--gold)"){ let p=""; for(let i=0;i<6;i++){const a=Math.PI/3*i; p+=`${(x+r*Math.cos(a)).toFixed(1)},${(y+r*Math.sin(a)).toFixed(1)} `;} return `<polygon points="${p}" fill="${fill}" stroke="var(--ink)" stroke-width=".8"/>`; }
function ins(x,y,s=8){ return `<rect x="${x-s}" y="${y-s}" width="${2*s}" height="${2*s}" rx="2" transform="rotate(45 ${x} ${y})" fill="var(--ox)"/>`; }

const DEFS = `<defs>
<marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--mute)"/></marker>
<marker id="aho" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--ox)"/></marker>
<filter id="sh" x="-5%" y="-5%" width="110%" height="120%"><feDropShadow dx="0" dy="1" stdDeviation="1.5" flood-opacity=".10"/></filter>
</defs>`;

/* ---------- ladder ---------- */
function ladder(active, o={}){
  const x0=o.x||40, w=o.w||178, h=34, gap=o.gap||52, base=o.base||640, show=o.show??10, bodyOnly=o.bodyOnly!==false;
  const Y = p => base - p*gap;
  let s="";
  for(let i=0;i<10;i++){
    if(i>=show) break;
    const y=Y(i + (i>=2? .6:0)), outside = bodyOnly && i>6;
    const on = Array.isArray(active)? active.includes(i) : active===i;
    const fill = on? "var(--ox)" : "var(--paper)", tf = on? "#fff" : outside? "var(--mute)" : "var(--ink)";
    s += F(o.stagger? i*.08:0, `<rect x="${x0}" y="${y-h}" width="${w}" height="${h}" rx="3" fill="${fill}" stroke="${on?"var(--ox)":"var(--line)"}" ${outside?'stroke-dasharray="4 3"':""}/>`+
      T(x0+14,y-12,LEVELS[i],{size:15,w:on?600:400,fill:tf}) + (o.examples? T(x0+w+18,y-12,EXAMPLES[i],{size:13,fill:"var(--mute)"}):""));
  }
  if(show>2){ const on = active==="org", y=Y(1)-h-5, hh=22;
    s += F(o.stagger? .15:0, `<rect x="${x0+22}" y="${y-hh}" width="${w-22}" height="${hh}" rx="3" fill="${on?"var(--ox)":"var(--paper)"}" stroke="${on?"var(--ox)":"var(--mute)"}" stroke-dasharray="${on?"0":"3 3"}"/>`+
      T(x0+32,y-7,"Organelles (inside cells)",{size:12,w:on?600:400,fill:on?"#fff":"var(--mute)"}) + (o.examples? T(x0+w+18,y-7,"GLUT4 vesicles",{size:12,fill:"var(--mute)"}):"")); }
  return s;
}

/* ---------- chain panel ---------- */
function chain(items, n, o={}){
  const x=o.x||930, y0=o.y||118, w=o.w||310, h=o.h||46, gap=o.gap||64; let s = o.title? eyebrow(x,y0-26,o.title):"";
  items.slice(0,n).forEach((it,i)=>{ const y=y0+i*gap, cur = (o.allOn? false : i===n-1), txt = Array.isArray(it)?it[0]:it, strike = o.strike&&o.strike.includes(i);
    s += F(o.stagger? i*.35 : (cur? .1:0), `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="var(--paper)" stroke="${cur?"var(--ox)":"var(--line)"}" stroke-width="${cur?1.8:1}"/>`+
      TW(x+12,y+(String(txt).length>36?19:28),txt,w-22,{size:14,w:cur?600:400,fill:strike?"var(--mute)":cur?"var(--ox)":"var(--ink)"})+
      (strike?`<line x1="${x+10}" y1="${y+h/2}" x2="${x+w-10}" y2="${y+h/2}" stroke="var(--ox)" stroke-width="1.5"/>`:"")+
      (i<n-1? arrowD(x+w/2,y+h+2,x+w/2,y+gap-3):"")); });
  return s;
}

/* ---------- pieces ---------- */
function gauge(x,y,from,to,o={}){ const H=300,W=54, lv=v=>y+H-v*H;
  const dur=o.dur||2.2;
  return `<g>${T(x+W/2,y-16,o.label||"Blood glucose",{size:13,w:600,anchor:"middle",fill:"var(--ink)"})}
  <rect x="${x}" y="${y}" width="${W}" height="${H}" rx="4" fill="var(--paper)" stroke="var(--line)"/>
  <rect x="${x}" y="${lv(.6)}" width="${W}" height="${.2*H}" fill="var(--tint)"/>
  ${T(x+W+8,lv(.5)+4,"normal range",{size:11,fill:"var(--mute)"})}
  <rect x="${x+12}" y="${lv(from)}" width="${W-24}" height="${from*H}" fill="var(--ox)" opacity=".85">
   <animate attributeName="y" from="${lv(from)}" to="${lv(to)}" dur="${dur}s" begin="${o.begin||.4}s" fill="freeze"/>
   <animate attributeName="height" from="${from*H}" to="${to*H}" dur="${dur}s" begin="${o.begin||.4}s" fill="freeze"/></rect>
  ${o.note? F(dur+.5, T(x+W/2,y+H+24,o.note,{size:13,anchor:"middle",fill:"var(--ox)",w:600})):""}</g>`; }
function membrane(y=330,x1=300,x2=880){ let heads=""; for(let x=x1+6;x<x2;x+=14){ heads+=`<circle cx="${x}" cy="${y}" r="5" fill="var(--paper)" stroke="var(--mute)" stroke-width="1"/><circle cx="${x}" cy="${y+40}" r="5" fill="var(--paper)" stroke="var(--mute)" stroke-width="1"/>`; }
  return `<rect x="${x1}" y="${y+5}" width="${x2-x1}" height="30" fill="var(--tint)"/>${heads}`+T(x2,y-14,"Outside the cell (ECF)",{size:13,fill:"var(--mute)",anchor:"end"})+T(x2,y+66,"Inside the muscle fiber (cytosol)",{size:13,fill:"var(--mute)",anchor:"end"}); }
function receptor(x,y,active){ return `<g><rect x="${x-22}" y="${y-58}" width="10" height="58" rx="3" fill="var(--ink)"/><rect x="${x+12}" y="${y-58}" width="10" height="58" rx="3" fill="var(--ink)"/>
  <rect x="${x-12}" y="${y-30}" width="24" height="8" fill="var(--ink)"/><rect x="${x-6}" y="${y}" width="12" height="44" fill="var(--ink)"/>
  <rect x="${x-26}" y="${y+46}" width="52" height="30" rx="4" fill="${active?"var(--ox)":"var(--paper)"}" stroke="var(--ink)">${active?`<animate attributeName="opacity" values="1;.55;1" dur="1.6s" repeatCount="indefinite"/>`:""}</rect></g>`; }
function glut(x,y){ return `<rect x="${x-10}" y="${y}" width="8" height="40" rx="2" fill="var(--gold)" stroke="var(--ink)" stroke-width=".8"/><rect x="${x+2}" y="${y}" width="8" height="40" rx="2" fill="var(--gold)" stroke="var(--ink)" stroke-width=".8"/>`; }
function vesicle(x,y,move){ const g = `<circle cx="0" cy="0" r="26" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.2"/>`+glut(-2,-26).replace(/height="40"/g,'height="14"')+glut(-2,12).replace(/height="40"/g,'height="14"');
  return `<g transform="translate(${x} ${y})">${g}${move?`<animateTransform attributeName="transform" type="translate" from="${x} ${y}" to="${x} ${move}" dur="2.4s" begin=".5s" fill="freeze"/>`:""}</g>`; }
function islet(cx,cy,o={}){ let s=`<circle cx="${cx}" cy="${cy}" r="140" fill="var(--tint)" stroke="var(--line)"/>`+T(cx,cy-150,"Pancreatic islet",{size:13,w:600,anchor:"middle",fill:"var(--mute)"});
  const pts=[[0,0],[-70,-40],[70,-40],[-75,45],[75,45],[0,-85],[0,88]];
  pts.forEach(([dx,dy],i)=>{ const x=cx+dx,y=cy+dy; s+=`<circle cx="${x}" cy="${y}" r="30" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.2"/>`+T(x,y+6,"β",{size:18,w:600,anchor:"middle"});
    if(o.dead){ s+=F(.4+i*.15,`<path d="M${x-16} ${y-16}L${x+16} ${y+16}M${x+16} ${y-16}L${x-16} ${y+16}" stroke="var(--ox)" stroke-width="3"/>`); }
    else if(o.release){ for(let k=0;k<2;k++){ s+=`<g opacity="0">${ins(0,0,6)}<animate attributeName="opacity" values="0;1;1" dur="2.6s" begin="${.3+i*.18+k*1.3}s" repeatCount="indefinite"/><animateMotion dur="2.6s" begin="${.3+i*.18+k*1.3}s" repeatCount="indefinite" path="M${x} ${y} L${x+ (dx*.3)} ${cy+215}"/></g>`; } } });
  if(o.release) s+=`<rect x="${cx-260}" y="${cy+200}" width="520" height="34" rx="17" fill="none" stroke="var(--ox)" stroke-width="1.2"/>`+T(cx+270,cy+222,"capillary",{size:13,fill:"var(--mute)"});
  if(o.dead){ for(let i=0;i<4;i++){ const ax=cx-200+i*130, ay=cy+(i%2?-170:170); s+=F(.2+i*.1,`<circle cx="${ax}" cy="${ay}" r="16" fill="var(--paper)" stroke="var(--gold)" stroke-width="2" stroke-dasharray="3 2"/>`); } s+=F(.6,T(cx,cy+190,"immune cells destroy the beta cells",{size:13,anchor:"middle",fill:"var(--ox)",w:600})); }
  return s; }
function plate(x,y){ return `<ellipse cx="${x}" cy="${y}" rx="90" ry="34" fill="var(--paper)" stroke="var(--ink)"/><ellipse cx="${x}" cy="${y-4}" rx="64" ry="20" fill="var(--tint)"/>`+
  `<circle cx="${x-24}" cy="${y-10}" r="12" fill="var(--gold)"/><circle cx="${x+8}" cy="${y-12}" r="10" fill="var(--ox)" opacity=".7"/><circle cx="${x+30}" cy="${y-6}" r="9" fill="var(--gold)" opacity=".7"/>`; }

/* ---------- mechanism illustration, steps 1-7 ---------- */
function mechPic(n, cond="normal"){
  let s=""; const cx=590;
  if(n===1){ s+=F(0,plate(470,420))+F(.3,T(470,480,"a meal",{size:14,anchor:"middle",fill:"var(--mute)"}))+F(.4,arrowD(570,410,660,360))+gauge(700,170,.5,.85,{note:"↑ blood glucose"}); }
  if(n===2){ s+=islet(cx,330,{release:true})+F(1.2,T(cx,620,"insulin into the blood",{size:14,anchor:"middle",fill:"var(--ox)",w:600})); }
  if(n>=3 && n<=6){ s+=T(300,150,"Skeletal muscle fiber, magnified",{size:14,w:600,fill:"var(--ink)"})+membrane(330);
    // receptor
    s+=receptor(380,330,n>=3);
    if(n===3){ s+=`<g>${ins(380,140,8)}<animateTransform attributeName="transform" type="translate" from="0 0" to="0 150" dur="1.6s" begin=".3s" fill="freeze"/></g>`+F(1.9,T(420,470,"receptor-enzyme (tyrosine kinase)",{size:13,fill:"var(--ox)",w:600})+T(420,488,"the enzyme part switches on",{size:13,fill:"var(--mute)"})); }
    else s+=ins(380,290,8);
    if(n===4){ s+=vesicle(560,620,450)+vesicle(680,640,455)+vesicle(800,610,452)+F(2.6,T(560,560,"vesicles (organelles) carrying GLUT4",{size:13,fill:"var(--ox)",w:600})); }
    if(n>=5){ [560,680,800].forEach((x,i)=>{ s+=F(n===5? .6+i*.3:0, glut(x,335)); }); if(n===5) s+=F(1.6,T(560,470,"exocytosis: more GLUT4 in the membrane",{size:13,fill:"var(--ox)",w:600})); }
    if(n===6){ for(let i=0;i<9;i++){ s+=hex(470+i*45, 230+(i%3)*28, 8); }
      [560,680,800].forEach((x,j)=>{ for(let k=0;k<2;k++){ s+=`<g opacity="0">${hex(0,0,8)}<animate attributeName="opacity" values="0;1;1;0" dur="2.4s" begin="${.4+j*.4+k*1.2}s" repeatCount="indefinite"/><animateMotion dur="2.4s" begin="${.4+j*.4+k*1.2}s" repeatCount="indefinite" path="M${x} 280 L${x} 420 L${x+20} 470"/></g>`; } });
      s+=hex(520,470,8)+hex(760,490,8);
      s+=T(880,240,"high",{size:13,anchor:"end",fill:"var(--mute)"})+T(880,500,"low",{size:13,anchor:"end",fill:"var(--mute)"})+F(.8,T(300,560,"facilitated diffusion, down the gradient · no ATP",{size:14,fill:"var(--ox)",w:600})); }
  }
  if(n===7){ s+=F(0,`<rect x="340" y="260" width="250" height="150" rx="60" fill="var(--tint)" stroke="var(--line)"/>`+T(465,340,"muscle took up glucose",{size:13,anchor:"middle",fill:"var(--mute)"}))+F(.3,arrowD(600,335,680,335))+gauge(700,170,.85,.5,{note:"back toward normal"}); }
  return s; }

/* ---------- each visual state ---------- */
function draw(v, opts={}){
  const st = opts.state||{};
  let s="";
  switch(v.s){
  case "open":
    s+=eyebrow(80,150,"BIO 005 · L01 · C001")+T(80,210,"Physiology and levels of function",{size:42,w:600})+rule(80,236,120)+
      F(.6,T(80,300,"Where does it happen?",{size:22,fill:"var(--ox)",w:600}))+F(1.0,T(80,340,"How does it happen?",{size:22,fill:"var(--ox)",w:600}))+
      ladder(-1,{x:860,base:660,gap:53,stagger:true});
    break;
  case "ladder": {
    const n=v.n; const act = n===2? [0,1] : n===3? 2 : n===7? [2,3,4,5,6] : -1;
    s+=eyebrow(80,96,"Levels of organization · Silverthorn Fig. 1.1")+ (n===0? F(.2,TW(700,180,"Physiology: the normal functioning of a living organism and its parts, including all its chemical and physical processes.",470,{size:18})) : "")+
      (n===0? F(1.2,T(700,300,"10 levels, atoms to biosphere.",{size:16,fill:"var(--ink)"})+T(700,328,"This course: the first seven.",{size:16,fill:"var(--ox)",w:600})) : "")+
      (n===3? F(.4,TW(700,250,"The cell is the smallest unit that can carry out all the processes of life.",470,{size:18,fill:"var(--ox)",w:600})):"")+
      (n===7? F(.4,TW(700,250,"Each level is built from the one below it.",470,{size:18,fill:"var(--ox)",w:600})):"")+
      (n===2? F(.4,TW(700,250,"Atoms join into molecules. Inside cells, molecules build organelles.",470,{size:18,fill:"var(--ox)",w:600})):"")+
      ladder(act,{x:110,base:670,gap:53,examples:true,stagger:n===0});
    break; }
  case "emergent": {
    s+=eyebrow(80,96,"Emergent properties");
    s+=F(0,`<g transform="translate(280 380)"><circle r="22" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.4"/>${[0,60,120,200,260,320].map(a=>`<line x1="${22*Math.cos(a*Math.PI/180)}" y1="${22*Math.sin(a*Math.PI/180)}" x2="${55*Math.cos(a*Math.PI/180)}" y2="${55*Math.sin(a*Math.PI/180)}" stroke="var(--ink)" stroke-width="1.4"/>`).join("")}<line x1="22" y1="0" x2="140" y2="0" stroke="var(--ink)" stroke-width="1.4"/></g>`+T(300,500,"One neuron can't think.",{size:16,anchor:"middle"}));
    let net=""; const P=[]; for(let i=0;i<34;i++){ P.push([700+((i*97)%360), 240+((i*53)%260)]); }
    P.forEach((p,i)=>{ const q=P[(i*7+3)%P.length], r=P[(i*5+11)%P.length]; net+=`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="var(--line)"/><line x1="${p[0]}" y1="${p[1]}" x2="${r[0]}" y2="${r[1]}" stroke="var(--line)"/>`; });
    P.forEach((p,i)=>{ net+=`<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="var(--paper)" stroke="var(--ink)"><animate attributeName="fill" values="var(--paper);var(--ox);var(--paper)" dur="2s" begin="${(i%9)*.22+.8}s" repeatCount="indefinite"/></circle>`; });
    s+=F(.6,net+T(880,560,"Billions of them, wired together, can.",{size:16,anchor:"middle"}))+F(1.4,T(640,640,"A property of the whole that no single part has.",{size:17,anchor:"middle",fill:"var(--ox)",w:600}));
    break; }
  case "fm": {
    const n=v.n; s+=eyebrow(80,96,"Two ways to explain anything the body does");
    s+=F(0,card(80,150,520,420,{stroke:n===1?"var(--ox)":"var(--line)",sw:n===1?1.8:1})+T(110,200,"Teleological approach",{size:22,w:600,fill:"var(--ox)"})+T(110,230,"Why? What purpose does it serve?",{size:16,fill:"var(--mute)"})+
      T(110,320,"Sweating cools the body.",{size:20,w:600}));
    if(n===2) s+=F(.2,card(680,150,520,420,{stroke:"var(--ox)",sw:1.8})+T(710,200,"Mechanistic approach",{size:22,w:600,fill:"var(--ox)"})+T(710,230,"How? What are the cause-and-effect steps?",{size:16,fill:"var(--mute)"})+
      ["Sympathetic neurons signal sweat glands","Sweat glands secrete sweat","Sweat evaporates from the skin","Heat leaves the body"].map((t,i)=>F(.5+i*.4,T(710,300+i*62,t,{size:17,w:i===3?600:400})+(i<3?arrowD(730,310+i*62,730,342+i*62):""))).join(""))+
      F(2.4,T(640,630,"In this course: answer with the mechanism.",{size:18,anchor:"middle",fill:"var(--ox)",w:600}));
    break; }
  case "mech": {
    const n=v.n, lvl = LV[MECH[n-1][1]];
    s+=eyebrow(40,72,"Level")+ladder(lvl,{x:40,base:700,gap:50,w:170,show:7})+mechPic(n)+chain(MECH,n,{title:"After a meal"});
    break; }
  case "check": {
    s+=eyebrow(80,96,"Quick check")+T(80,170,"Is a GLUT4 transporter a molecule or an organelle?",{size:28,w:600});
    s+=card(80,230,500,300)+T(110,290,"GLUT4 transporter",{size:20,w:600})+glut(330,330).replace(/height="40"/g,'height="90"')+T(110,480,"a protein",{size:16,fill:"var(--mute)"});
    s+=card(700,230,500,300)+T(730,290,"The vesicle that carries it",{size:20,w:600})+vesicle(950,400,0)+T(730,480,"a membrane-bound sac",{size:16,fill:"var(--mute)"});
    if(opts.reveal!==false) s+=F(opts.reveal===true? 0 : 2.2, T(330,580,"molecule",{size:22,w:600,anchor:"middle",fill:"var(--ox)"})+T(950,580,"organelle",{size:22,w:600,anchor:"middle",fill:"var(--ox)"}));
    break; }
  case "predict": {
    s+=eyebrow(80,90,"Predict")+TW(80,140,PREDICT.q,1100,{size:22,w:600});
    PREDICT.opts.forEach((o,i)=>{ const y=222+i*108, good=o[2], show=v.n===1, pick=st.pick===o[0];
      const stroke = show? (good?"var(--ox)":"var(--line)") : pick? "var(--gold)":"var(--line)";
      s+=card(80,y,1120,98,{stroke,sw:(show&&good)||pick?2:1})+T(110,y+36,o[0]+".",{size:18,w:600,fill:"var(--ox)"})+T(150,y+36,o[1],{size:18,w:show&&good?600:400,fill:show&&!good?"var(--mute)":"var(--ink)"})+
        (show? F(.3+i*.25,TW(150,y+62,(good?"Correct. ":"")+o[3],1020,{size:13,fill:good?"var(--ox)":"var(--mute)"})) : ""); });
    break; }
  case "study":
    s+=eyebrow(80,96,"Study move")+T(80,170,"For every symptom, write two labels.",{size:30,w:600})+
      F(.3,card(80,240,520,260)+T(110,300,"1. Where the patient feels it",{size:22,w:600,fill:"var(--ox)"})+T(110,350,"thirst, frequent urination",{size:17})+T(110,380,"→ organism level",{size:17,fill:"var(--mute)"}))+
      F(.9,card(680,240,520,260)+T(710,300,"2. Where it starts",{size:22,w:600,fill:"var(--ox)"})+T(710,350,"lost beta cells, no insulin signal",{size:17})+T(710,380,"→ cell and molecule levels",{size:17,fill:"var(--mute)"}));
    break;
  case "case": s+=drawCase(v.k); break;
  case "explain":
    s+=eyebrow(80,96,"Explain it")+T(80,170,"Pause and explain it out loud.",{size:30,w:600})+
      card(80,230,1120,240)+TW(120,300,"A patient with type 1 diabetes says she is always thirsty.",1040,{size:26,w:600})+T(120,400,"Start at the cell. Finish at the whole person.",{size:20,fill:"var(--ox)",w:600});
    break;
  case "model": {
    const M=[["Beta cells destroyed","cell"],["↓ Insulin","molecule"],["↓ GLUT4 inserted in muscle membrane","organelle + molecule"],["↓ Glucose uptake by muscle","tissue"],["↑ Blood glucose","organism"],["Filtered glucose exceeds transport maximum → glucosuria","organ"],["Osmotic diuresis → ↑ urine volume","organ"],["Water loss → ↑ plasma osmolarity → thirst","system + organism"]];
    s+=eyebrow(80,72,"Model answer");
    M.forEach((m,i)=>{ const y=96+i*76; s+=F(.2+i*.35,`<rect x="240" y="${y}" width="640" height="52" rx="4" fill="var(--paper)" stroke="var(--line)"/>`+T(262,y+32,m[0],{size:17})+
      `<rect x="900" y="${y+10}" width="200" height="32" rx="3" fill="var(--tint)"/>`+T(1000,y+31,m[1],{size:13,anchor:"middle",fill:"var(--ox)",w:600})+(i<M.length-1?arrowD(560,y+54,560,y+74):"")); });
    break; }
  case "draw":
    s+=eyebrow(80,96,"Draw it for your packet")+
      card(80,140,540,460)+T(110,190,"Drawing 1",{size:20,w:600,fill:"var(--ox)"})+TW(110,232,"Draw one insulin receptor in a magnified piece of muscle membrane. Zoom out step by step to the whole person. Label every level.",480,{size:18})+
      card(660,140,540,460)+T(690,190,"Drawing 2",{size:20,w:600,fill:"var(--ox)"})+TW(690,232,"Draw the ladder as a column of rungs. Place these five events on the right rung:",480,{size:18})+
      ["insulin binding its receptor","a GLUT4 vesicle moving","a muscle taking up glucose","kidneys spilling glucose into urine","a person feeling thirsty"].map((t,i)=>T(710,330+i*40,"• "+t,{size:17})).join("")+
      T(640,660,"Next: C002 Structure and function relationship",{size:16,anchor:"middle",fill:"var(--mute)"});
    break;
  case "try": s+=drawTry(st.cond||"normal", st.run); break;
  }
  return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(opts.label||"")}">${DEFS}${s}</svg>`;
}

function drawCase(k){
  let s="";
  if(k===1){ s+=eyebrow(40,72,"Case 1 · Type 1 diabetes")+islet(520,330,{dead:true})+gauge(780,190,.85,.85,{note:"stays high"})+
    chain(["Immune attack destroys beta cells","↓ Insulin release","↓ Insulin signaling in muscle","↓ GLUT4 recruitment after a meal","↓ Muscle glucose uptake","↑ Blood glucose"],6,{stagger:true,allOn:true,x:930,y:110,gap:88}); }
  if(k===2){ s+=eyebrow(40,72,"Case 2 · Why she urinates often");
    s+=`<rect x="80" y="260" width="760" height="120" rx="60" fill="var(--tint)" stroke="var(--line)"/>`+T(80,196,"Proximal tubule",{size:14,w:600,fill:"var(--mute)"})+T(850,330,"→ urine",{size:15,fill:"var(--mute)"});
    for(let i=0;i<8;i++){ const x=140+i*80; s+=`<rect x="${x}" y="250" width="22" height="16" rx="3" fill="var(--gold)" stroke="var(--ink)" stroke-width=".8"/>`+F(.6+i*.08,hex(x+11,282,7)); }
    s+=F(.9,T(140,226,"every carrier busy = transport maximum",{size:14,fill:"var(--ox)",w:600}));
    for(let i=0;i<6;i++){ s+=`<g opacity="0">${hex(0,0,8)}<animate attributeName="opacity" values="0;1;1;0" dur="4s" begin="${1+i*.6}s" repeatCount="indefinite"/><animateMotion dur="4s" begin="${1+i*.6}s" repeatCount="indefinite" path="M110 ${320+(i%2)*28} L860 ${320+(i%2)*28}"/></g>`;
      s+=`<g opacity="0"><path d="M0 -9 C5 -2 7 2 0 7 C-7 2 -5 -2 0 -9Z" fill="var(--paper)" stroke="var(--ink)" stroke-width="1"/><animate attributeName="opacity" values="0;1;1;0" dur="4s" begin="${1.3+i*.6}s" repeatCount="indefinite"/><animateMotion dur="4s" begin="${1.3+i*.6}s" repeatCount="indefinite" path="M110 ${334+(i%2)*20} L860 ${334+(i%2)*20}"/></g>`; }
    s+=F(2,T(80,430,"glucose stays in the tubule → glucosuria",{size:15,fill:"var(--ink)",w:600})+T(80,458,"water stays with it → osmotic diuresis → polyuria",{size:15,fill:"var(--ink)",w:600}));
    s+=chain(["↑ Blood glucose","↑ Glucose filtered","Tubule carriers saturate (transport maximum)","Glucose stays in tubule: glucosuria","Water stays with it: osmotic diuresis","↑ Urine volume: polyuria"],6,{stagger:true,allOn:true,x:930,y:110,gap:88}); }
  if(k===3){ s+=eyebrow(40,72,"Case 2 · Why she is always thirsty");
    s+=`<circle cx="400" cy="320" r="150" fill="var(--tint)" stroke="var(--line)"/>`+T(400,150,"Brain",{size:14,w:600,anchor:"middle",fill:"var(--mute)"})+
      `<circle cx="420" cy="380" r="16" fill="var(--ox)"><animate attributeName="r" values="14;20;14" dur="1.4s" repeatCount="indefinite"/></circle>`+T(420,430,"hypothalamic osmoreceptors",{size:13,anchor:"middle",fill:"var(--ox)",w:600})+
      F(1,`<path d="M640 300 L720 300 L708 470 L652 470 Z" fill="var(--paper)" stroke="var(--ink)"/><rect x="655" y="380" width="50" height="86" fill="var(--tint)"/>`+T(680,510,"thirst: polydipsia",{size:15,anchor:"middle",fill:"var(--ox)",w:600}))+F(.6,arrowD(570,330,630,350));
    s+=chain(["Large urine volume","Water loss","↑ Plasma osmolarity","Hypothalamic osmoreceptors detect it","Thirst: polydipsia"],5,{stagger:true,allOn:true,x:930,y:120,gap:100}); }
  if(k===4){ s+=eyebrow(40,72,"Case 3 · Insulin replacement");
    s+=`<g transform="translate(120 170)"><rect x="0" y="0" width="150" height="34" rx="4" fill="var(--paper)" stroke="var(--ink)"/><rect x="10" y="6" width="90" height="22" fill="var(--ox)" opacity=".6"/><rect x="150" y="12" width="60" height="10" fill="var(--ink)"/><rect x="-30" y="8" width="30" height="18" fill="var(--ink)"/></g>`+T(120,240,"injected insulin",{size:14,fill:"var(--ox)",w:600})+
      F(.6,`<g transform="translate(-80 40) scale(.9)">${membrane(330,300,800)}${receptor(380,330,true)}${ins(380,290,8)}${glut(560,335)}${glut(680,335)}</g>`)+gauge(780,190,.85,.5,{begin:1.4,note:"blood glucose comes down"});
    s+=chain(["Injected insulin reaches muscle","Insulin activates its receptor","Signaling inside the cell increases","More GLUT4 reaches the membrane","↑ Glucose uptake","↓ Blood glucose"],6,{stagger:true,allOn:true,x:930,y:110,gap:88}); }
  return s;
}

function drawTry(cond, run){
  const C = {
    normal:{ items:["↑ Blood glucose after a meal","Beta cells release insulin","Insulin binds its receptor-enzyme","GLUT4 vesicles move to the surface","GLUT4 into the membrane","↑ Glucose uptake","Blood glucose back toward normal"], strike:[], to:.5, note:"back to normal"},
    none:{ items:["↑ Blood glucose after a meal","Beta cells destroyed: no insulin","No insulin binds the receptor","GLUT4 vesicles stay inside","Few GLUT4 in the membrane","Little glucose uptake","Blood glucose stays high"], strike:[2,3,4,5], to:.88, note:"stays high"},
    injected:{ items:["↑ Blood glucose after a meal","No insulin from beta cells","Injected insulin binds the receptor","GLUT4 vesicles move to the surface","GLUT4 into the membrane","↑ Glucose uptake","Blood glucose back toward normal"], strike:[], to:.5, note:"back to normal"} }[cond];
  let s=eyebrow(40,72,"Try it · change the insulin")+T(40,104,{normal:"Normal insulin",none:"No insulin (type 1 diabetes)",injected:"Insulin injected"}[cond],{size:20,w:600});
  s+=`<g transform="translate(-160 -20) scale(.95)">${membrane(360,360,800)}${receptor(420,360,cond!=="none")}${cond!=="none"?ins(420,320,8):""}`;
  if(cond==="none"){ s+=vesicle(560,600,0)+vesicle(680,610,0)+hex(500,280,8)+hex(560,300,8)+hex(620,280,8)+hex(680,300,8)+hex(740,280,8); }
  else { s+=glut(560,365)+glut(680,365); [560,680].forEach((x,j)=>{ s+=`<g opacity="0">${hex(0,0,8)}<animate attributeName="opacity" values="0;1;1;0" dur="2.4s" begin="${.4+j*.6}s" repeatCount="indefinite"/><animateMotion dur="2.4s" begin="${.4+j*.6}s" repeatCount="indefinite" path="M${x} 300 L${x} 450 L${x+20} 500"/></g>`; }); }
  s+=`</g>`;
  if(cond==="injected") s+=`<g transform="translate(140 150)"><rect x="0" y="0" width="120" height="28" rx="4" fill="var(--paper)" stroke="var(--ink)"/><rect x="8" y="5" width="70" height="18" fill="var(--ox)" opacity=".6"/><rect x="120" y="10" width="44" height="8" fill="var(--ink)"/></g>`;
  s+=gauge(700,190,.85,C.to,{note:C.note,begin:run?.6:.6});
  s+=chain(C.items,7,{strike:C.strike,allOn:true,stagger:true,x:930,y:100,gap:84,h:50});
  return s;
}
