"""usage: python3 build.py test t1 t2 ... | full OUT.mp4"""
import sys, os, re, json, subprocess
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import spec_pump as spec
W = f"{HERE}/work"; os.makedirs(f"{W}/audio", exist_ok=True)
SR, FPS = 24000, 24
import glob; CHR = (glob.glob("/opt/pw-browsers/chromium*/chrome-linux*/chrome") + ["/opt/pw-browsers/chromium"])[0]
RESPELL = {"ATPase": "A T P ase", "ATP": "A T P", "ADP": "A D P", "E1": "E one", "E2": "E two", "SGLT": "S G L T", "mM": "millimolar"}
def tts_text(s):
    for k, v in sorted(RESPELL.items(), key=lambda x: -len(x[0])):
        s = re.sub(rf"(?<![A-Za-z]){re.escape(k)}(?![A-Za-z0-9])", v, s)
    return s.replace("⁺", "")
def synth(beats):
    from kokoro_onnx import Kokoro
    K = None
    pieces, TL, cues, t = [np.zeros(int(0.6 * SR), np.float32)], [], [], 0.6
    for i, b in enumerate(beats):
        nxt = beats[i + 1]["sc"]["sid"] if i + 1 < len(beats) else None
        f = f"{W}/audio/{i:03d}.wav"; key = f + ".txt"
        if not (os.path.exists(f) and open(key).read() == b["say"]):
            K = K or Kokoro("/tmp/kokoro/kokoro-v1.0.onnx", "/tmp/kokoro/voices-v1.0.bin")
            a, _ = K.create(tts_text(b["say"]), voice="af_heart", speed=0.95, lang="en-us"); sf.write(f, a.astype(np.float32), SR); open(key, "w").write(b["say"])
        a, _ = sf.read(f, dtype="float32")
        lead = 0.25 if (i == 0 or beats[i - 1]["sc"]["sid"] != b["sc"]["sid"]) else 0.0
        if i == 0: lead = 1.6
        tail = (1.0 if nxt != b["sc"]["sid"] else 0.45) + b.get("hold", 0)
        if nxt is None: tail = 2.5
        start = t; pieces.append(np.zeros(int(lead * SR), np.float32)); t += lead
        cues.append((t, t + len(a) / SR, b["say"])); pieces.append(a); t += len(a) / SR
        pieces.append(np.zeros(int(tail * SR), np.float32)); t += tail
        TL.append(dict(start=round(start if i else 0, 3), end=round(t, 3), sc=b["sc"]))
    sf.write(f"{W}/voice.wav", np.concatenate(pieces), SR)
    def ts(x): return f"{int(x//3600):02d}:{int(x%3600//60):02d}:{x%60:06.3f}"
    open(f"{W}/captions.vtt", "w").write("WEBVTT\n\n" + "\n".join(f"{ts(a)} --> {ts(b)}\n{s}\n" for a, b, s in cues))
    return TL
def post(TL):
    """scene-relative timings named by beat index (_at), as in the anatomy build"""
    first = {}
    for b in TL:
        sid = b["sc"]["sid"]; first.setdefault(sid, []).append(b["start"])
    out = []
    for b in TL:
        sc = dict(b["sc"]); at = sc.pop("_at", None)
        if at:
            st = first[sc["sid"]]
            for k, bi in at.items(): sc[k] = round(st[bi] - st[0] + 0.3, 2)
        out.append(dict(b, sc=sc))
    return out
def page(TL, path):
    html = open(f"{HERE}/engine_phys.html").read().replace("/*__TL__*/null", json.dumps(TL)).replace("/*__META__*/null", json.dumps(spec.META))
    open(path, "w").write(html)
if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "frames":
        from playwright.sync_api import sync_playwright
        a, b = int(sys.argv[2]), int(sys.argv[3])
        with sync_playwright() as p:
            br = p.chromium.launch(executable_path=CHR); pg = br.new_page(viewport={"width": 1920, "height": 1080})
            pg.goto(f"file://{W}/page.html"); pg.wait_for_timeout(2500)
            for i in range(a, b):
                pg.evaluate(f"render({i / FPS})"); pg.screenshot(path=f"{W}/f/{i:06d}.jpg", type="jpeg", quality=88)
            br.close()
        sys.exit()
    beats = spec.build(); TL = post(synth(beats)); json.dump(TL, open(f"{W}/tl.json", "w")); page(TL, f"{W}/page.html")
    total = TL[-1]["end"]; print("total", round(total, 1), "s", len(TL), "beats")
    if mode == "test":
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            br = p.chromium.launch(executable_path=CHR); pg = br.new_page(viewport={"width": 1920, "height": 1080}); pg.on("pageerror", lambda e: print("ERR", e))
            pg.goto(f"file://{W}/page.html"); pg.wait_for_timeout(2500)
            ts = [float(x) for x in sys.argv[2:]] or [b["end"] - 0.3 for b in TL]
            for t in ts: pg.evaluate(f"render({t})"); pg.screenshot(path=f"{W}/t{t:07.2f}.jpg", type="jpeg", quality=80)
            br.close()
    if mode == "full":
        nf = int(total * FPS) + 1; P = 4; step = (nf + P - 1) // P
        subprocess.run(f"rm -rf {W}/f; mkdir -p {W}/f", shell=True)
        ps = [subprocess.Popen([sys.executable, __file__, "frames", str(i * step), str(min(nf, (i + 1) * step))]) for i in range(P)]
        for pr in ps: pr.wait()
        out = sys.argv[2]
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", f"{W}/f/%06d.jpg", "-i", f"{W}/voice.wav", "-i", f"{W}/captions.vtt",
                        "-map", "0:v", "-map", "1:a", "-map", "2:s", "-c:v", "libx264", "-preset", "medium", "-crf", "23", "-pix_fmt", "yuv420p",
                        "-c:a", "aac", "-b:a", "128k", "-c:s", "mov_text", "-shortest", "-movflags", "+faststart", out], check=True)
        subprocess.run(["cp", f"{W}/captions.vtt", out[:-4] + ".vtt"]); print("OUT", out)
