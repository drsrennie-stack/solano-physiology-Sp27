"""BIO 005 L07, mechanism 2: the sodium potassium pump (C029). Cinematic lecture video beats.
Source: her L07 lesson (window.LESSON.mechanisms[1]) and the C029 competency statement.
say = what she reads in the studio and what the captions show."""
EB = "C029 · Primary active transport"
STATEMENT = ("Explain how the sodium potassium ATPase uses ATP to move three sodium out and two potassium in, "
             "and state the two gradients it maintains.")
STEPS = ["3 Na⁺ bind from inside", "ATP phosphorylates the pump", "The pump opens outward and releases Na⁺",
         "2 K⁺ bind from outside", "The phosphate leaves and the pump flips back", "2 K⁺ are released inside",
         "One full cycle: 1 net positive charge out"]

def T(sid, kind, **kw): return dict(sid=sid, kind=kind, **kw)

Q = dict(qi=0, dok=3,
  stem="A blocked artery cuts off oxygen to a group of cells, and they run out of ATP. The leak channels for Na⁺ and K⁺ stay open. What happens inside those cells over the next several minutes?",
  opts=["Na⁺ rises, K⁺ falls, and the cells swell with water.",
        "Na⁺ falls, because the pump is no longer bringing it in.",
        "Nothing changes, because the gradients are already set.",
        "K⁺ rises inside, because it can no longer be pumped out."],
  ans=0,
  why=["Correct. With no ATP the pump stops, but Na⁺ still leaks in and K⁺ still leaks out. The cell gains more solute than it loses, water follows by osmosis, and the cell swells.",
       "The pump moves Na⁺ out of the cell, not in. When it stops, Na⁺ builds up inside.",
       "The gradients are not permanent. Ions leak down their gradients all the time, and the pump has to keep working to hold them in place.",
       "The pump brings K⁺ into the cell. K⁺ leaves through leak channels, so when the pump stops, K⁺ inside falls."],
  tip="When a pump stops, ask what keeps leaking. Leaks run every ion downhill, and water follows the solute that builds up.")
# spoken forms of the question (symbols read as words)
SPOKEN = lambda s: (s.replace("Na⁺", "sodium").replace("K⁺", "potassium"))

DRAW = ["Draw the pump twice, side by side: open to the inside (E1) and open to the outside (E2). Show where 3 Na⁺ and 2 K⁺ bind in each shape, and circle the step that uses ATP.",
        "Sketch two cells side by side: one with a working pump and one that has run out of ATP. Use arrows to show which way Na⁺, K⁺ and water move in each, and label the cell that swells."]

def chain(sid, eb, rows, cam_start=None, p_override=None):
    """cell beats: each row (h, cap, p, cam, camT, say[, lerp]); p0/cam0 come from the previous beat"""
    out, p0, c0 = [], {}, cam_start or [800, 600, 2.4]
    for i, row in enumerate(rows):
        h, cap, p, cam, camT, say = row[:6]
        pp0 = dict(p0); pp0.update((p_override or {}).get(i, {}))
        sc = T(sid, "cell", eb=eb, h=h, cap=cap, p=p, p0=pp0, cam=cam, cam0=c0, k=i + 1)
        if camT: sc["camT"] = camT
        if len(row) > 6: sc["lerp"] = row[6]
        out.append(dict(sc=sc, say=say)); p0, c0 = dict(p), cam
    return out

def build():
    B = []
    op = T("open", "open", lab="BIO 005 · Lesson 7 · Competency C029", h="The sodium potassium pump", statement=STATEMENT)
    for s in ["Lesson 7. The sodium potassium pump.", "Here is what you should be able to do.", STATEMENT]:
        B.append(dict(sc=op, say=s))
    B += chain("cell", EB, [
        ("Every cell holds two gradients", "", dict(mem=1), [800, 600, 1.0], 2.2,
         "Here is a cell. Every cell in your body holds two ion gradients across its membrane."),
        ("Sodium: high outside, low inside", "Na⁺ is 10× higher outside", dict(mem=1, naO=1, naI=1, naL=1, panNa=1), [960, 600, 1.0], 0,
         "First, sodium. Sodium is high outside the cell and low inside. There is about ten times more sodium outside."),
        ("Potassium: high inside, low outside", "K⁺ is 30× higher inside", dict(mem=1, naO=.25, naI=.25, kI=1, kO=1, kL=1, panK=1), [960, 600, 1.0], 0,
         "Potassium is the reverse. It is high inside the cell and low outside, about thirty times higher inside."),
        ("Leaks run downhill", "Na⁺ leaks in. K⁺ leaks out. All the time.", dict(mem=1, naO=1, naI=1, kI=1, kO=1, leak=1, naIx=.6), [800, 600, 1.12], 0,
         "These gradients do not hold themselves in place. Leak channels let sodium run downhill into the cell, and potassium run downhill out, all the time."),
        ("Pumps push them back uphill", "Pumps push Na⁺ out and K⁺ in, against both gradients", dict(mem=1, naO=1, naI=1, kI=1, kO=1, leak=.5, pumps=1, pflux=1), [800, 600, 1.0], 0,
         "So the cell keeps putting them back. Pumps all around the membrane push sodium out and potassium in, uphill, against both gradients."),
    ])
    H = [("na", "show", 0, "Think of each gradient as a hill", "Think of each gradient as a hill. For sodium, the inside of the cell is the bottom of the hill, where sodium is low. The outside is the top, where sodium is high."),
         ("na", "roll", 0, "Downhill: free", "Sodium moving into the cell is downhill. It rolls in on its own, through leak channels, and it costs nothing."),
         ("na", "push", 3, "Uphill: costs ATP", "Moving sodium back out is uphill, against its gradient. That takes energy. The pump pays with ATP, and on every cycle it pushes three sodium ions up and out."),
         ("k", "push", 2, "Potassium's hill runs the other way", "Potassium's hill runs the other way. Potassium is high inside, so for potassium the inside is the top. The pump pushes two potassium ions uphill, into the cell."),
         ("k", "all", 0, "One cycle in three numbers", "Three sodium out, two potassium in, one ATP. Say it out loud every time. Because the pump spends ATP directly, this is called primary active transport.")]
    v0 = None
    for v, act, n, h, say_ in H:
        B.append(dict(sc=T("hill", "hill", eb=EB, h=h, view=v, view0=v0, act=act, n=n, patAt=5.2), say=say_, hold=1.0 if act == "push" else 0.4)); v0 = v
    say = ["The pump starts open to the inside. In this shape, called E1, it holds sodium tightly, and three sodium ions bind.",
           "ATP transfers a phosphate group to the pump and leaves as ADP. This is the step that spends energy.",
           "The phosphate changes the pump to its E2 shape, open to the outside. In this shape it holds sodium weakly, so the three sodium ions leave, even though sodium is already high outside.",
           "The E2 shape holds potassium tightly. Two potassium ions bind from the outside.",
           "Potassium binding makes the phosphate come off. The pump returns to the E1 shape, open to the inside.",
           "In the E1 shape the pump holds potassium weakly, so both potassium ions leave into the cell, where potassium is already high.",
           "That is one full cycle. Three positive charges went out and two came in, so every cycle moves one net positive charge out of the cell."]
    for k, s in enumerate(say, 1):
        B.append(dict(sc=T("pump", "pump", eb=f"{EB} · Step {min(k,6)} of 6" if k <= 6 else f"{EB} · The whole cycle", steps=STEPS, k=k), say=s, hold=1.2 if k in (2, 3, 6) else 0.4))
    ON = dict(mem=1, naO=1, naI=1, kI=1, kO=1, pumps=1, pflux=.5)
    B += chain("use", EB, [
        ("What the gradients power", "Signals: Na⁺ rushes in", dict(ON, signal=1), [800, 600, 1.0], 2.0,
         "Why does this matter? The two gradients are stored energy. When a nerve or muscle cell fires, channels open and sodium rushes in, down the gradient the pump built. That rush of charge starts the electrical signal."),
        ("What the gradients power", "Na⁺ drags glucose in with it", dict(ON, sglt=1), [700, 600, 1.25], 0,
         "Carriers like SGLT also let sodium run back in, and they use that energy to drag glucose in with it. That is secondary active transport, the next mechanism in this lesson."),
        ("What the gradients power", "Pumping Na⁺ out protects cell volume", dict(ON, pflux=1), [800, 600, 1.0], 0,
         "And keep one more job in mind for the next question. By pumping sodium out, the pump keeps solute from building up inside the cell."),
    ], cam_start=[800, 600, 1.4])
    L = "ABCD"; base = dict(Q, bg="sweep")
    B.append(dict(sc=T("q0", "q", phase="stem", **base), say="Now predict. " + SPOKEN(Q["stem"])))
    for i, o in enumerate(Q["opts"]): B.append(dict(sc=T("q0", "q", phase="opt", k=i, **base), say=f"{L[i]}. " + SPOKEN(o)))
    B.append(dict(sc=T("q0", "q", phase="count", **base), say="Choose your answer now. Pause the video if you need more time.", hold=10.0))
    B.append(dict(sc=T("q0", "q", phase="reveal", k=0, **base), say="The correct answer is A. " + SPOKEN(Q["why"][0].replace("Correct. ", ""))))
    for i in (1, 2, 3): B.append(dict(sc=T("q0", "q", phase="why", k=i, **base), say=f"Why not {L[i]}? " + SPOKEN(Q["why"][i])))
    B.append(dict(sc=T("q0", "q", phase="tip", **base), say="Here is the study move. " + Q["tip"]))
    ON = dict(mem=1, naO=1, naI=1, kI=1, kO=1, pumps=1, pflux=1)
    B += chain("clin", "C029 · In the clinic", [
        ("Ischemia", "No ATP: the pumps stop and the cell swells", dict(ON, pflux=0, noatp=1, leak=1, naIx=1, water=1, r=385), [800, 600, 0.95], 0,
         "Now the clinic. First, ischemia, as in a heart attack or a stroke. Without oxygen, cells cannot make enough ATP, so the pump slows and stops. Sodium and water build up inside. Cell swelling is one of the first signs of injury, and if blood flow returns quickly, the cells can recover.", 6),
        ("Digoxin", "Digoxin (D) blocks some pumps", dict(ON, dig=1), [800, 600, 1.0], 0,
         "Second, digoxin. This drug binds the pump at the site where potassium binds from the outside, and blocks some of the pumps. It is used for heart failure and atrial fibrillation. Low blood potassium lets more digoxin bind, which raises the risk of toxicity: nausea, vision changes and dangerous heart rhythms. That is why the potassium level is checked before digoxin is given."),
        ("High blood potassium", "Faster pumps pull K⁺ into cells", dict(ON, kOx=0, pspd=2.6), [800, 600, 1.0], 0,
         "Third, treating high blood potassium. Insulin and albuterol both make the pump work faster, which moves potassium from the blood into cells. Insulin given with glucose, or inhaled albuterol, lowers a dangerously high potassium within minutes while the cause is treated.", 14),
    ], p_override={2: dict(kOx=1)})
    fl = [["Bind 3 Na⁺", "inside, E1 shape"], ["ATP adds a phosphate", "the pump changes shape"], ["Release 3 Na⁺", "outside, E2 shape"],
          ["Bind 2 K⁺", "from outside"], ["Phosphate leaves", "back to E1"], ["Release 2 K⁺", "inside"], ["No ATP?", "Na⁺ rises, K⁺ falls, the cell swells"]]
    B.append(dict(sc=T("explain", "quote", eb="C029 · Explain it", q="Pause the video. Explain the pump out loud: what it moves, what it costs, and what happens when it stops.", bg="sweep"),
                  say="Your turn to explain it. Pause the video and explain the pump out loud or on paper: what it moves in each direction, what it costs, and what happens to a cell when the pump stops.", hold=6.0))
    for k, s, h in [
                    (2, "Here is a model answer. In each cycle the pump binds three sodium ions on the inside, and ATP phosphorylates it.", 0),
                    (3, "That changes its shape, and it releases the sodium outside.", 0),
                    (5, "It then binds two potassium ions on the outside and loses its phosphate.", 0),
                    (6, "It flips back and releases the potassium inside. It uses one ATP per cycle.", 0),
                    (7, "If ATP runs out, the pump stops while the leaks continue, so sodium rises and potassium falls inside the cell. Water follows the extra solute, and the cell swells.", 0)]:
        B.append(dict(sc=T("model", "flow", eb="C029 · Explain it", h="Explain the pump in your own words", items=fl, k=k, bg="grid"), say=s, hold=h))
    deb = "C029 · Drawing prompts"
    B.append(dict(sc=T("draw", "draw", eb=deb, prompts=DRAW, k=1, bg="warm"), say="Now draw it from memory. Close your notes and pause the video while you draw. Prompt one. " + SPOKEN(DRAW[0]).replace("(E1)", "E1").replace("(E2)", "E2"), hold=6.0))
    B.append(dict(sc=T("draw", "draw", eb=deb, prompts=DRAW, k=2, bg="warm"), say="Prompt two. Pause the video again and draw. " + SPOKEN(DRAW[1]), hold=6.0))
    B.append(dict(sc=T("draw", "draw", eb=deb, prompts=DRAW, k=2, bg="warm"), say="Check your drawings against the lesson page, and fix anything you missed. That's the sodium potassium pump.", hold=1.0))
    return B

NAME = "The sodium potassium pump"
META = {"right": "BIO 005 · Lesson 7 · Competency C029", "bgs": []}
