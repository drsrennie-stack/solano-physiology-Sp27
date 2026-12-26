import json, re, sys
src = open("/mnt/user-data/uploads/f570c44b-L07-carriers-pumps-and-vesicles.html").read()
m = re.search(r"<script>\s*/\* To add your recorded video.*?</script>", src, re.S)
lesson = m.group(0)
TL = json.load(open("/home/user/phys/work/tl.json"))
LABEL = {"open": "Opener", "cell": "Two gradients", "hill": "Uphill and downhill: 3 out, 2 in, 1 ATP", "pump": "The pump cycle, step by step",
         "use": "What the gradients power", "q0": "Predict question", "clin": "In the clinic", "explain": "Explain it", "model": "Model answer", "draw": "Draw it from memory"}
chap, seen = [], set()
for b in TL:
    sid = b["sc"]["sid"]
    if sid in ("model",): continue
    if sid not in seen: seen.add(sid); chap.append({"t": round(b["start"] if b["start"] == 0 else b["start"] + 0.2, 1), "label": LABEL[sid]})
pump = [b for b in TL if b["sc"]["sid"] == "pump"]
steps = [round(b["start"] + 0.2, 1) for b in pump[:6]]
base = "video/BIO005-L07-M2-sodium-potassium-pump"
video = {"src": base + ".mp4", "captions": base + ".vtt", "poster": base + "-poster.jpg", "chapters": chap, "steps": steps, "stepsEnd": pump[-1]["end"]}
page = open("/home/user/phys/lesson_template.html").read().replace("<!--LESSON-->", lesson).replace("/*VIDEO*/null", json.dumps(video)).replace("/*SIM*/", open("/home/user/phys/sim_pump.js").read())
open(sys.argv[1], "w").write(page); print(sys.argv[1], len(chap), "chapters", steps)
