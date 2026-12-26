# Compliance notes: L07 cinematic sample (sodium potassium pump)

1. **Project:** BIO 005 Human Physiology, L07 Carriers, pumps and vesicles, mechanism 2 sample.
   **Files:** `L07-carriers-pumps-and-vesicles-with-video.html`, `video/BIO005-L07-M2-sodium-potassium-pump.mp4` (+ `.vtt`, poster), `Physio-Studio-L07-M2-sodium-potassium-pump.html`.
   **Date:** December 15, 2026.

2. **WCAG version and level:** WCAG 2.2 AA met for the lesson page; AAA contrast met for all body text.
   - 1.1.1 Non-text content: the video has captions and a full transcript in the step list; decorative glyphs are aria-hidden. AA.
   - 1.2.2 Captions (prerecorded): WebVTT captions, on by default, also embedded in the MP4. AA.
   - 1.2.5 Audio description: the narration describes every on-screen step (the step text appears on the page too). AA.
   - 1.3.1 Info and relationships: landmarks (header, nav, main, footer), one h1, h2 per mechanism, h3 per part; fieldset and legend for the prediction; label for the textarea. AA.
   - 1.4.3 / 1.4.6 Contrast: see section 3. AAA for text.
   - 1.4.11 Non-text contrast: input borders #77777D on white 4.4:1. AA.
   - 2.1.1 Keyboard: every control is a native button, radio, checkbox, textarea or video. AA.
   - 2.4.1 Bypass blocks: skip link to main. A.
   - 2.4.3 Focus order: switching mechanisms moves focus to the new heading. A.
   - 2.4.7 / 2.4.11 Focus visible and not obscured: 3px oxblood outline with offset. AA.
   - 2.3.3 Animation: page honors prefers-reduced-motion. The video itself only plays when the student presses play.
   - 4.1.2 Name, role, value: aria-expanded on the model answer and clinic toggles, aria-current on the mechanism and chapter lists. AA.
   - 4.1.3 Status messages: prediction feedback, the pump step feedback and the cell result are in role="status" live regions. AA.
   - Interactive pump and cell: native buttons and radio buttons; each diagram has a role="img" title; every visual change is also given in words in the feedback text; bars show higher, lower or normal in text. Motion is skipped with prefers-reduced-motion.

3. **Color contrast audit (lesson page)**

| Text / background | Ratio | Result |
|---|---|---|
| Charcoal #1B1B1D on white | 17.2:1 | Pass AAA |
| Gray #4A4A4F on white | 8.8:1 | Pass AAA |
| Gray #4A4A4F on soft #F6F5F2 | 8.1:1 | Pass AAA |
| Oxblood #8B3A2E on white (eyebrows, numbers) | 7.7:1 | Pass AAA |
| White on oxblood #8B3A2E (buttons) | 7.7:1 | Pass AAA |
| White on dark oxblood #6F2D23 (button hover) | 10.1:1 | Pass AAA |
| Gold #C9A14A | decorative rules only | n/a |

   Video frames: light #F5F1E8 on charcoal 15.3:1, soft gray #CFCFD3 on charcoal 11.1:1, champagne #D9BC82 on charcoal 9.4:1.

4. **Keyboard flow verified (Chromium):** skip link, mechanism buttons 1 to 6, video controls, chapter buttons, "Watch step" buttons, answer radios (arrow keys), Check my answer, the six pump step buttons, Run another cycle, the four condition radios, textarea, model answer toggle, clinic toggles, brain dump checkboxes.

5. **Screen reader testing:** structure checked against the accessibility tree in Chromium (landmarks, headings, names, states, live region). Not yet tested with VoiceOver or NVDA by a person.

6. **Known limitations and plan**
   - The draft voice is synthetic. It is replaced by Dr. Rennie's studio recording, and captions are rebuilt from her takes.
   - Captions do not load when the page is opened straight from the disk (a browser rule for local files). They load once the page is on GitHub Pages or any web server.
   - If the video is hosted on YouTube instead of with the page, the chapter list and the step highlighting need the YouTube player API; the plain embed link still works.
   - The animated pump is a simplified model (two rocking halves, E1 and E2 shapes). The cell model shows real directions but not real sizes, and says so on the page.

7. **Reviewer:** Claude (automated checks). Final human review: Dr. Sharilyn Rennie.
