"""Build a video in her voice from a studio zip.
usage: python3 build_voice.py lec|rounds N /path/to/unzipped_dir"""
import sys, os, json, re, subprocess, importlib
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__))
spec_name, N, SRC = sys.argv[1], int(sys.argv[2]), sys.argv[3]
spec = importlib.import_module(f"spec_{spec_name}")
name, fn = spec.VIDEOS[N]; beats = fn()
W = f"{HERE}/work/voice_{spec_name}{N}"; os.makedirs(W, exist_ok=True)
SR, FPS = 48000, 24
meta = json.load(open(f"{SRC}/studio/video{N}/takes.json"))
def load(g):
    wav = f"{W}/{g}.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{SRC}/studio/video{N}/{g}.webm", "-ac", "1", "-ar", str(SR), wav], check=True)
    a, _ = sf.read(wav, dtype="float32"); return a
def trim(a, pad=0.22):
    if len(a) == 0: return a
    fr = int(0.02 * SR); e = np.array([np.sqrt(np.mean(a[i:i + fr] ** 2)) for i in range(0, len(a) - fr, fr)] or [0])
    th = max(0.022, np.percentile(e, 95) * 0.1); idx = np.where(e > th)[0]
    if len(idx) == 0: return a[:int(0.3 * SR)]
    s = max(0, idx[0] * fr - int(pad * SR)); t = min(len(a), (idx[-1] + 1) * fr + int(pad * SR)); return a[s:t]
segs = {}; said = {}
for g, t in meta["takes"].items():
    a = load(g); m = t["marks"]
    for j, bid in enumerate(t["beats"]):
        seg = a[int(m[j] * SR):int(m[j + 1] * SR)]; segs[int(bid.split("-b")[1])] = trim(seg); said[int(bid.split("-b")[1])] = t["text"][j]
missing = [i for i in range(len(beats)) if i not in segs]
if missing: sys.exit(f"missing beats {missing}")
# text check
for g, t in meta["takes"].items():
    for bid, tx in zip(t["beats"], t["text"]):
        i = int(bid.split("-b")[1])
        if beats[i]["say"] != tx: print("TEXT CHANGED", i)
pieces, TL, cues, tt = [np.zeros(int(0.8 * SR), np.float32)], [], [], 0.8
for i, b in enumerate(beats):
    nxt = beats[i + 1]["sc"]["sid"] if i + 1 < len(beats) else None
    a = segs[i]; start = tt if i else 0
    cues.append((tt, tt + len(a) / SR, said.get(i, b["say"]))); pieces.append(a); tt += len(a) / SR
    tail = (0.7 if nxt != b["sc"]["sid"] else 0.15) + (b.get("hold", 0) if b.get("hold", 0) > 2 else 0)
    if nxt is None: tail = 2.5
    pieces.append(np.zeros(int(tail * SR), np.float32)); tt += tail
    TL.append(dict(start=round(start, 3), end=round(tt, 3), sc=b["sc"]))
voice = np.concatenate(pieces); pk = np.max(np.abs(voice)) or 1; voice = voice / pk * 0.89
sf.write(f"{W}/voice.wav", voice, SR)
def ts(x): return f"{int(x//3600):02d}:{int(x%3600//60):02d}:{x%60:06.3f}"
open(f"{W}/captions.vtt", "w").write("WEBVTT\n\n" + "\n".join(f"{ts(a)} --> {ts(b)}\n{s}\n" for a, b, s in cues))
json.dump(TL, open(f"{W}/tl.json", "w"))
html = open(f"{HERE}/engine.html").read().replace("/*__TL__*/null", json.dumps(TL)).replace("/*__META__*/null", json.dumps(spec.META(N)))
open(f"{W}/page.html", "w").write(html)
total = TL[-1]["end"]; print(name, round(total, 1), "s")
if len(sys.argv) > 4 and sys.argv[4] == "noframes": sys.exit()
nf = int(total * FPS) + 1; P = 4; step = (nf + P - 1) // P
subprocess.run(f"rm -rf {W}/f; mkdir -p {W}/f", shell=True)
code = f'''
import sys
from playwright.sync_api import sync_playwright
a,b=int(sys.argv[1]),int(sys.argv[2])
with sync_playwright() as p:
    br=p.chromium.launch(executable_path="/opt/pw-browsers/chromium"); pg=br.new_page(viewport={{"width":1920,"height":1080}})
    pg.goto("file://{W}/page.html"); pg.wait_for_timeout(2500)
    for i in range(a,b):
        pg.evaluate(f"render({{i/{FPS}}})"); pg.screenshot(path=f"{W}/f/{{i:06d}}.jpg",type="jpeg",quality=88)
    br.close()
'''
open(f"{W}/fw.py", "w").write(code)
procs = [subprocess.Popen([sys.executable, f"{W}/fw.py", str(i * step), str(min(nf, (i + 1) * step))]) for i in range(P)]
for pr in procs: pr.wait()
out = spec.OUTDIR.replace("/videos", "/videos-her-voice"); os.makedirs(out, exist_ok=True)
slug = re.sub(r"[^A-Za-z0-9]+", "-", name).strip("-"); mp4 = f"{out}/{spec.PREFIX}-{N}-{slug}.mp4"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", f"{W}/f/%06d.jpg", "-i", f"{W}/voice.wav", "-i", f"{W}/captions.vtt",
                "-map", "0:v", "-map", "1:a", "-map", "2:s", "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "160k", "-c:s", "mov_text", "-shortest", mp4], check=True)
subprocess.run(["cp", f"{W}/captions.vtt", mp4[:-4] + ".vtt"]); print("OUT", mp4)
