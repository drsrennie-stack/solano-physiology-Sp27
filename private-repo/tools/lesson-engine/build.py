import json, sys, importlib, pathlib
mod = importlib.import_module(sys.argv[1] if len(sys.argv) > 1 else "c001_data")
ENGINE = pathlib.Path("engine.js").read_text()
OUT = pathlib.Path("out"); OUT.mkdir(exist_ok=True)
comp, title = mod.COMP, mod.TITLE

CSS = """
:root{--ink:#2A2A2D;--ox:#7B2D26;--ox-h:#5F221D;--gold:#B8924A;--mute:#6E6E74;--line:#DCDCDF;--tint:#F2F2F3;--paper:#FFFFFF}
*{box-sizing:border-box;margin:0;padding:0}
body{background:#FAFAFA;color:var(--ink);font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.5;font-style:normal}
.skip{position:absolute;left:-999px;top:8px;background:var(--ink);color:#fff;padding:8px 14px;z-index:9}.skip:focus{left:8px}
header{padding:18px 28px 10px;display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap}
.eb{font-size:11px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:var(--ox)}
h1{font-size:22px;font-weight:600;line-height:1.25;margin-top:2px}
.sub{font-size:13px;color:var(--mute)}
.stagewrap{position:relative;background:var(--paper);border:1px solid var(--line);border-radius:6px;box-shadow:0 1px 3px rgba(0,0,0,.08);overflow:hidden}
.stagewrap svg{display:block;width:100%;height:auto;font-family:'Plus Jakarta Sans',Arial,sans-serif}
.stagewrap.dark{--ink:#ECECEE;--ox:#E08C78;--gold:#D6B477;--mute:#A6A6AC;--line:#45454B;--tint:#2C2C31;--paper:#1E1E22}
.fi{opacity:0;animation:fi .55s ease forwards}@keyframes fi{to{opacity:1}}
@media (prefers-reduced-motion:reduce){.fi{animation:none;opacity:1}}
button,select{font:600 14px 'Plus Jakarta Sans',Arial,sans-serif;border-radius:3px;padding:9px 16px;cursor:pointer;border:1px solid var(--ink);background:#fff;color:var(--ink);transition:transform 200ms ease,box-shadow 200ms ease}
button:hover{transform:translateY(-2px);box-shadow:0 8px 16px rgba(0,0,0,.10)}
button.primary{background:var(--ox);border-color:var(--ox);color:#fff}button.primary:hover{background:var(--ox-h)}
button:disabled{opacity:.4;cursor:not-allowed;transform:none;box-shadow:none}
button:focus-visible,select:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.tog{font-size:13px;color:var(--mute);display:inline-flex;align-items:center;gap:6px}
"""

HEIGHT = """<script>(function(){var id=(new URLSearchParams(location.search)).get('id')||document.title;function s(){var h=document.documentElement.scrollHeight;parent.postMessage({type:'setHeight',id:id,height:h},'*')}window.addEventListener('load',s);window.addEventListener('resize',s);if(window.ResizeObserver)new ResizeObserver(s).observe(document.body)})();</script>"""

FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600&display=swap" rel="stylesheet">'

def flat_states(student):
    out = []
    for si, sc in enumerate(mod.SCENES):
        if sc.get("student_only") and not student: continue
        for vi, v in enumerate(sc["vis"]):
            out.append({"scene": sc["title"], "sid": sc["id"], **v})
    return out

# ---------------- student page ----------------
STATES = flat_states(True)
student = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{comp} {title} · BIO 005</title>{FONTS}<style>{CSS}
main{{padding:0 28px 28px;max-width:1240px;margin:0 auto}}
.cap{{font-size:17px;font-weight:600;margin:14px 2px 4px;min-height:26px}}
.scene{{font-size:12px;color:var(--mute);letter-spacing:.12em;text-transform:uppercase;font-weight:600}}
.bar{{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:12px}}
.bar .sp{{flex:1}}
.predictbox{{border:1px solid var(--gold);background:#fff;border-radius:4px;padding:14px 16px;margin-top:12px}}
.predictbox b{{color:var(--ox)}}
.opts{{display:flex;flex-direction:column;gap:8px;margin-top:12px}}
.opts button{{text-align:left;font-weight:400}}
.opts button.right{{border-color:var(--ox);color:var(--ox);font-weight:600}}
.fb{{margin-top:10px;font-size:14px}}
.conds{{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}}
.conds button[aria-pressed=true]{{background:var(--ink);color:#fff}}
nav.toc{{margin-top:22px}} nav.toc h2{{font-size:13px;font-weight:600;color:var(--mute);margin-bottom:8px;letter-spacing:.12em;text-transform:uppercase}}
nav.toc ol{{list-style:none;display:flex;flex-wrap:wrap;gap:6px}} nav.toc button{{font-weight:400;font-size:13px;padding:6px 10px}}
nav.toc button[aria-current=true]{{border-color:var(--ox);color:var(--ox);font-weight:600}}
.prog{{font-size:13px;color:var(--mute)}}
</style></head><body>
<a class="skip" href="#controls">Skip to the controls</a>
<header><div><div class="eb">BIO 005 Human Physiology · {mod.LESSON}</div><h1>{comp} {title}</h1></div>
<div class="sub">Predict each step before you reveal it. Replay anything. Write the steps in your packet.</div></header>
<main>
 <div class="scene" id="scene"></div>
 <div class="stagewrap" id="stage" aria-live="off"></div>
 <p class="cap" id="cap" aria-live="polite"></p>
 <div id="extra"></div>
 <div class="bar" id="controls">
  <button id="back" aria-label="Previous step">← Back</button>
  <button id="replay">Replay</button>
  <button class="primary" id="next">Next →</button>
  <span class="sp"></span>
  <label class="tog" for="dark"><input type="checkbox" id="dark"> Dark diagram</label>
  <span class="prog" id="prog"></span>
 </div>
 <nav class="toc" aria-label="Sections"><h2>Sections</h2><ol id="toc"></ol></nav>
</main>
<script>
{ENGINE}
const PREDICT = {json.dumps(mod.PREDICT)};
const S = {json.dumps(STATES)};
let i = 0, asking = false, st = {{}};
const $ = id => document.getElementById(id);
function show(){{
  const s = S[i]; asking = false;
  $("scene").textContent = s.scene;
  $("stage").innerHTML = draw(s.v, {{state: st, label: s.cap, reveal: s.v.s==="check" ? !!st.checked : undefined}});
  $("cap").textContent = s.cap;
  $("prog").textContent = `Step ${{i+1}} of ${{S.length}}`;
  $("back").disabled = i===0; $("next").textContent = i===S.length-1 ? "Done" : "Next →"; $("next").disabled = i===S.length-1;
  let x = "";
  if (s.v.s==="check" && !st.checked) x = `<div class="predictbox"><b>Your call:</b> is GLUT4 a molecule or an organelle?<div class="conds"><button data-c="m">Molecule</button><button data-c="o">Organelle</button></div><div class="fb" id="fb" aria-live="polite"></div></div>`;
  if (s.v.s==="predict" && s.v.n===0) x = `<div class="predictbox"><b>Pick one, then check why each answer is right or wrong.</b><div class="opts">${{PREDICT.opts.map(o=>`<button data-p="${{o[0]}}">${{o[0]}}. ${{esc(o[1])}}</button>`).join("")}}</div><div class="fb" id="fb" aria-live="polite"></div></div>`;
  if (s.v.s==="try") x = `<div class="conds" role="group" aria-label="Insulin">${{[["normal","Normal insulin"],["none","No insulin (type 1)"],["injected","Insulin injected"]].map(c=>`<button data-t="${{c[0]}}" aria-pressed="${{(st.cond||"normal")===c[0]}}">${{c[1]}}</button>`).join("")}}</div>`;
  $("extra").innerHTML = x;
  $("extra").querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{{ const ok=b.dataset.c==="m"; $("fb").innerHTML = ok? "<b>Right.</b> GLUT4 is a protein, so it is a molecule. The vesicle that carries it is the organelle." : "<b>Not quite.</b> GLUT4 itself is a protein, a molecule. The vesicle carrying it is the organelle."; st.checked=true; $("stage").innerHTML = draw(s.v,{{reveal:true,label:s.cap}}); }});
  $("extra").querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{{ const o=PREDICT.opts.find(p=>p[0]===b.dataset.p); st.pick=o[0]; $("stage").innerHTML = draw(s.v,{{state:st,label:s.cap}}); $("fb").innerHTML = (o[2]?"<b>Right.</b> ":"<b>Not this one.</b> ")+esc(o[3]) + (o[2]?"":" Try another, or press Next to see the answer."); b.classList.toggle("right",o[2]); }});
  $("extra").querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{{ st.cond=b.dataset.t; show(); }});
  [...$("toc").querySelectorAll("button")].forEach(b=>b.setAttribute("aria-current", b.dataset.sid===s.sid?"true":"false"));
}}
function next(){{
  const s = S[i];
  if (!asking && S[i+1] && s.predict){{ asking = true; $("extra").innerHTML = `<div class="predictbox"><b>Predict:</b> ${{esc(s.predict)}} Write your answer, then press <b>Show me</b>.</div>`; $("next").textContent = "Show me →"; return; }}
  if (i < S.length-1){{ i++; show(); }}
}}
$("next").onclick = next; $("back").onclick = ()=>{{ if(i>0){{ i--; show(); }} }}; $("replay").onclick = show;
$("dark").onchange = e => $("stage").classList.toggle("dark", e.target.checked);
const seen = new Set(); S.forEach((s,k)=>{{ if(seen.has(s.sid)) return; seen.add(s.sid); const li=document.createElement("li"), b=document.createElement("button"); b.textContent=s.scene; b.dataset.sid=s.sid; b.onclick=()=>{{ i=k; show(); }}; li.appendChild(b); $("toc").appendChild(li); }});
document.addEventListener("keydown", e=>{{ if(e.target.closest("button,input,select")) return; if(e.key==="ArrowRight"){{e.preventDefault();next();}} if(e.key==="ArrowLeft" && i>0){{i--;show();}} }});
show();
</script>{HEIGHT}</body></html>"""
(OUT / f"{comp}-{mod.SLUG}.html").write_text(student)

# ---------------- studio page ----------------
groups = []
b = 0
for sc in mod.SCENES:
    if sc.get("student_only"): continue
    beats = []
    for v in sc["vis"]:
        for line in v["lines"]:
            beats.append({"id": f"{comp.lower()}-b{b:02d}", "text": line, "v": v["v"], "cap": v["cap"]}); b += 1
    groups.append({"id": f"{comp.lower()}-{sc['id']}", "slide": sc["title"], "beats": beats})
DATA = {"video": comp, "title": f"{comp} {title}", "prefix": "Physio-Studio-L01", "groups": groups}

tpl = pathlib.Path("studio_template.html").read_text()
studio = (tpl.replace("%%TITLE%%", f"Recording Studio: {comp} {title}")
             .replace("%%EYEBROW%%", f"BIO 005 · {mod.LESSON} · Recording Studio")
             .replace("%%H1%%", f"{comp} {title}")
             .replace("%%CSS%%", CSS).replace("%%FONTS%%", FONTS).replace("%%HEIGHT%%", HEIGHT)
             .replace("%%ENGINE%%", ENGINE + "\nconst PREDICT = " + json.dumps(mod.PREDICT) + ";")
             .replace("%%DATA%%", json.dumps(DATA)))
(OUT / f"Physio-Studio-L01-{comp}-{mod.SLUG}.html").write_text(studio)
print("beats", b, "student states", len(STATES))
