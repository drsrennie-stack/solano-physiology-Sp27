"""Studio page for the pump video. Slide images come from the same cinematic engine at the end of each beat."""
import os, sys, io, json, base64, html, glob
from PIL import Image
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import spec_pump as spec
CHR = (glob.glob("/opt/pw-browsers/chromium*/chrome-linux*/chrome") + ["/opt/pw-browsers/chromium"])[0]
OUT = sys.argv[1]
TL = json.load(open(f"{HERE}/work/tl.json")); beats = spec.build()
assert len(TL) == len(beats)
N = 72  # L07 mechanism 2 -> video id used in the zip name and saved takes
PREFIX = "Physio-Studio"
LABEL = {"open": "Opener", "cell": "Two gradients in a cell", "hill": "The hill: 3 out, 2 in, 1 ATP", "pump": "The pump cycle", "use": "What the gradients power",
         "q0": "Predict question", "clin": "In the clinic", "explain": "Explain it", "model": "Model answer", "draw": "Draw it from memory"}
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=CHR); pg = br.new_page(viewport={"width": 1920, "height": 1080})
    pg.goto(f"file://{HERE}/work/page.html"); pg.wait_for_timeout(2500)
    groups, last = [], None
    for i, (b, t) in enumerate(zip(beats, TL)):
        pg.evaluate(f"render({t['end'] - 0.3})")
        im = Image.open(io.BytesIO(pg.screenshot(type="jpeg", quality=80))).convert("RGB").resize((960, 540), Image.LANCZOS)
        buf = io.BytesIO(); im.save(buf, "JPEG", quality=70)
        sid = b["sc"]["sid"]
        if sid != last:
            groups.append({"id": f"v{N}-g{len(groups)+1:02d}", "slide": LABEL.get(sid, sid), "beats": []}); last = sid
        groups[-1]["beats"].append({"id": f"v{N}-b{i:02d}", "text": b["say"], "img": "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()})
    br.close()
data = json.dumps({"video": N, "title": spec.NAME, "prefix": PREFIX, "groups": groups})
page = open(f"{HERE}/studio_template2.html").read()
page = (page.replace("__EYEBROW__", html.escape("BIO 005 · L07 mechanism 2 · Recording Studio")).replace("__H1__", html.escape("The sodium potassium pump"))
        .replace("__TITLE__", html.escape(spec.NAME)).replace("__N__", str(N)).replace("/*__DATA__*/null", data))
open(OUT, "w").write(page); print(OUT, round(os.path.getsize(OUT) / 1e6, 1), "MB", len(groups), "slides")
