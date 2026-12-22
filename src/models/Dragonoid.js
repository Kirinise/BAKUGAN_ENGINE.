// Provisional Ball Form shell layout for the Season 1 Pyrus Dragonoid.
// The sphere is divided into separate curved shell panels. Exact panel seams
// and hinge locations remain provisional until checked against toy references.
export const DRAGONOID_BALL_PARTS = [
  { id:"upper-front-left", theta:[0.025,1.575], phi:[0.015,1.585], color:[0.82,0.12,0.045] },
  { id:"upper-front-right", theta:[0.025,1.575], phi:[1.555,3.155], color:[0.94,0.22,0.055] },
  { id:"upper-back-left", theta:[0.025,1.575], phi:[3.125,4.725], color:[0.88,0.16,0.045] },
  { id:"upper-back-right", theta:[0.025,1.575], phi:[4.695,6.265], color:[0.78,0.10,0.035] },
  { id:"lower-front-left", theta:[1.565,3.116], phi:[0.015,1.585], color:[0.92,0.24,0.055] },
  { id:"lower-front-right", theta:[1.565,3.116], phi:[1.555,3.155], color:[0.78,0.105,0.035] },
  { id:"lower-back-left", theta:[1.565,3.116], phi:[3.125,4.725], color:[0.86,0.15,0.04] },
  { id:"lower-back-right", theta:[1.565,3.116], phi:[4.695,6.265], color:[0.96,0.29,0.065] }
];

export const DRAGONOID_RIG = {
  name: "Pyrus Dragonoid",
  source: "Bakugan Battle Brawlers, Season 1",
  stage: "ball-form shell layout",
  form: "closed",
  parts: DRAGONOID_BALL_PARTS,
  mechanicalNotes: [
    "Upper and lower shell groups are separate assemblies.",
    "Individual curved panels are independently addressable.",
    "Hinge axes and opening order are not yet assigned."
  ]
};
