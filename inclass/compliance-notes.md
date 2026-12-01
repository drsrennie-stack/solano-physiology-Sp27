# Compliance notes: BIO 005 Module 1 in-class decks

## 1. Project, files, date

- Project: BIO 005 Human Physiology, Solano Community College, Spring 2027, Module 1 in-class predict decks
- Files: inclass/index.html, inclass/deck.css, inclass/deck.js, inclass/L01 to L17 deck pages, inclass/sheets/L01 to L17 prediction sheet PDFs
- Date: December 1, 2026

## 2. WCAG version and level

Target: WCAG 2.2 AA minimum, AAA where achievable.

| Criterion | Level reached | Notes |
|---|---|---|
| 1.1.1 Non-text content | AA | Figures have aria-label. Tracings have role="img" with a text description. |
| 1.3.1 Info and relationships | AA | Tables use th with scope. Slides are sections labelled by their heading. Controls are in a labelled nav. |
| 1.4.3 / 1.4.6 Contrast | AAA for body text | See section 3. |
| 1.4.4 Resize text | AA | The slide canvas scales to the window. |
| 2.1.1 Keyboard | AA | All controls and slide steps work from the keyboard. |
| 2.3.3 Animation from interactions | AAA | prefers-reduced-motion turns off transitions. |
| 2.4.1 Bypass blocks | AA | Skip link on every page. |
| 2.4.7 / 2.4.11 Focus visible | AA | 3 px gold focus outline. |
| 4.1.2 Name, role, value | AA | Buttons have accessible names. Notes button uses aria-expanded and aria-controls. |
| 4.1.3 Status messages | AA | The phase change and slide count are announced through aria-live regions. |

## 3. Color contrast audit

| Text | Background | Ratio | Result |
|---|---|---|---|
| Navy #060B1A | White #FFFFFF | 19.6:1 | AAA |
| Maroon #8B1E2D (eyebrows, highlighted words) | Off-white #FAFAF9 | 8.7:1 | AAA |
| Muted #4A5163 | Off-white #FAFAF9 | 7.6:1 | AAA |
| Gold #D4AF6A (eyebrows on dark) | Navy #060B1A | 9.5:1 | AAA |
| Light text #E7EAF0 | Navy #060B1A | 16.3:1 | AAA |
| Muted light #C9CED8 | Navy #060B1A | 12.4:1 | AAA |
| Light maroon #E0707C (numerals, answers on dark) | Navy #060B1A | 6.3:1 | AA normal text, AAA large text |
| Gold #B8924A (arrows, bullets, decorative only) | Navy #060B1A | 6.8:1 | Decorative |

The true maroon #8B1E2D on the dark navy band is about 2:1, which fails, so the decks use the lighter maroon #E0707C on dark backgrounds.

Prediction sheet PDFs are black on white.

## 4. Keyboard navigation

Right arrow, Space or Page Down moves to the next step (predict on your own, team, then each answer row). Left arrow moves back. N opens the notes. T pauses the timer. P opens the presenter window. F toggles full screen. Home and End jump to the first and last slide. Tab reaches the skip link and then the control buttons in order: Back, Next, Notes, Timer, Presenter, Full screen, All lessons.

## 5. Screen reader testing

Checked automatically only: semantic structure, accessible names, live regions, and no JavaScript errors in headless Chrome on every step of every deck. A manual pass with NVDA or VoiceOver has not been done yet.

## 5a. Simulations (sims.js)

- The cyanide card in L01 has a live simulation. Its buttons (Run normal cell, Add cyanide, Pause or Resume, Reset) are real buttons that work from the keyboard.
- The SVG has a text description. The readings update an aria-live region every few seconds, so the numbers are announced without interrupting each animation step.
- With prefers-reduced-motion turned on, ions jump straight to their new places instead of moving across the screen.
- The simulation colors on dark backgrounds are #FF8FA0 for Na+ and #F2CF7A for K+ and ATP. Each has a contrast ratio above 7:1 against #0B1430. Labels have a dark outline, so they stay readable when ions pass behind them.

## 6. Known limitations and remediation plan

- The decks are built for projection, not for students to use alone. Hidden answers are kept out of the page until they are revealed, but they are in the page source. Because the repo is public, a student could find them. To fix: host the decks privately or keep them off GitHub.
- When the timer counts down, the change is not announced to screen readers, on purpose, so it does not interrupt every second.
- Fonts load from Google Fonts. Without internet access the pages use system fonts, and layout may shift slightly.
- To do: a manual screen reader pass.
- The simulation is a teaching model in relative units, not real concentrations. The slide and the speaker notes both say so.

## 7. Reviewer

Built and checked by Claude (automated checks). Waiting for review by Dr. Sharilyn Rennie.
