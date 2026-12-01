/* BIO 005 Challenge cases. Dr. Sharilyn Rennie.
   Used by the lesson decks (challenge slides), the Mechanism lab and the print sheets.
   Patients are fictional. */
window.CHALLENGES = {
  digoxin: {
    title: 'When digoxin turns toxic',
    comps: ['C029', 'C030'],
    patient: 'Mr. Alvarez, 78',
    caseText: [
      'Mr. Alvarez takes digoxin every day for heart failure and atrial fibrillation.',
      'Last week he started a water pill (a loop diuretic). His blood K<sup>+</sup> has dropped, and his kidney function is getting worse.',
      'Today he has nausea and no appetite. He says lights have yellow-green halos around them, and he feels his heart skipping.'
    ],
    labs: [
      ['Blood K<sup>+</sup>', '3.0 mmol/L', '3.5 to 5.0 mmol/L'],
      ['Pulse', '52 beats/min, irregular', '60 to 100 beats/min, regular']
    ],
    clues: [
      'K<sup>+</sup> and digoxin compete for the same spot on the Na<sup>+</sup>/K<sup>+</sup> pump.',
      'The kidneys remove most digoxin from the body.',
      'Digoxin also strengthens parasympathetic (vagal) signals to the SA node and AV node. That slows the heart rate and slows the signal passing from the atria to the ventricles.',
      'The brainstem area that triggers nausea and vomiting sits outside the blood brain barrier, so it can sense drugs in the blood.',
      'Cells in the retina depend heavily on the Na<sup>+</sup>/K<sup>+</sup> pump.'
    ],
    questions: [
      'Recreate his situation in the Mechanism lab: add digoxin, then lower blood K<sup>+</sup>. What happens to Ca<sup>2+</sup> inside the cell and to the beats?',
      'Start at the pump and explain, step by step, why his heart fires extra beats.',
      'Why did low K<sup>+</sup> and failing kidneys turn his usual dose into a toxic one? Use mass balance for the kidney part.',
      'Match each finding to its cause: nausea, yellow-green halos, extra beats, slow pulse.',
      'Slowing the AV node is why digoxin helps in atrial fibrillation. How can that same effect become a problem when the drug builds up?'
    ],
    key: [
      'Ca<sup>2+</sup> inside climbs well above normal. Beats get stronger at first, then extra, irregular beats appear (Ca<sup>2+</sup> overload).',
      'Pump blocked, so Na<sup>+</sup> builds up inside. The Na<sup>+</sup> gradient shrinks, so the Na<sup>+</sup>/Ca<sup>2+</sup> exchanger removes less Ca<sup>2+</sup>. Ca<sup>2+</sup> overloads the cell, and the overloaded cell fires extra beats between normal ones.',
      'Low K<sup>+</sup> means less competition at the pump, so more digoxin binds and the same dose blocks more pumps. With failing kidneys, digoxin output falls while intake stays the same, so digoxin builds up in the body (intake greater than output).',
      'Nausea: digoxin reaches the trigger zone outside the blood brain barrier. Halos: pump block in retinal cells. Extra beats: Ca<sup>2+</sup> overload in heart muscle. Slow pulse: stronger vagal signals to the SA and AV nodes.',
      'In atrial fibrillation, slowing the AV node keeps the ventricles from racing. With too much digoxin, the AV node slows too much, giving a slow pulse or heart block, while the overloaded ventricles fire extra beats.'
    ],
    keyNotes: [
      'Acute overdose can also raise blood K<sup>+</sup>, because pumps throughout the body stop moving K<sup>+</sup> into cells. That is a different picture from Mr. Alvarez, whose chronic toxicity was brought on by low K<sup>+</sup>.',
      'Severe toxicity is treated with digoxin-specific antibody fragments, which bind digoxin and pull it off the pumps.'
    ]
  }
};
