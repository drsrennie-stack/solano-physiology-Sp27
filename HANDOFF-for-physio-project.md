# Handoff: BIO 005 cinematic videos (paste into the Physio project)

Build BIO 005 Physiology lecture videos and interactive lesson pages the way the L07 sodium potassium pump sample was built (this zip). Use the BIO 004 "Cinematic lecture video playbook" for the look, the studio and the her-voice build: https://claude.ai/artifact/MoDZP7XZwdFUHkbjxLgAJf

What I want for physiology (my words): show it, do not just say it. Animate the mechanism. For example: a cell with big Na+ outside and little inside, a big 30X, ions visibly moving against the gradient. Slides are only for practice questions, the model answer and the drawing prompts. Keep the interactive lesson parts (predict, fix it, clinic cases, brain dump) and add hands-on parts where students press buttons and predict.

Per mechanism: one cinematic video (opener, animated gradient or setup, the mechanism animated step by step with my step narration, what it powers, my predict question with every option explained and a study move, animated clinic cases, explain-it pause, model answer flow chart, two drawing prompts), one recording studio page, and the video in that mechanism's video slot with chapters and steps that follow the video.

Files in tools/: engine_phys.html (cinematic engine with scene kinds pump, cell, hill; rebuild with make_engine.py from engine_src + pump_scene.js, cell_scene.js, hill_scene.js, pump.css), spec_pump.py (beat script example), build.py (draft voice + render), build_studio.py, build_lesson.py + lesson_template.html + sim_pump.js (lesson page and hands-on parts). Draft voice: kokoro-onnx, model files from github.com/thewh1teagle/kokoro-onnx releases (model-files-v1.0).

Still needed from me: lesson.js, mech.js, scenes-L07.js and lesson.css (not in the solano-physiology-sp27 repo), so videos can go into my real lesson pages.
Next: the other five L07 mechanisms, then the rest of BIO 005.
