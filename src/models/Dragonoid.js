// First-pass mechanical blockout of the Season 1 Pyrus Dragonoid.
// Each entry is an independent rigid part. Pivot metadata is kept explicit
// so the blockout can be replaced by accurate toy-derived geometry later.
export const DRAGONOID_PARTS = [
  { id:"torso", position:[0,0,0], scale:[0.72,0.82,0.48], color:[0.72,0.12,0.055] },
  { id:"chest", position:[0,0.28,0.34], scale:[0.48,0.42,0.2], color:[0.92,0.25,0.07] },
  { id:"neck", position:[0,0.55,0.43], scale:[0.28,0.5,0.27], rotation:[-0.42,0,0], color:[0.83,0.16,0.055] },
  { id:"head", position:[0,0.91,0.57], scale:[0.43,0.28,0.34], rotation:[-0.12,0,0], color:[0.95,0.31,0.08] },
  { id:"jaw", position:[0,0.77,0.83], scale:[0.28,0.12,0.25], color:[0.48,0.08,0.035] },
  { id:"snout", position:[0,0.88,0.91], scale:[0.24,0.15,0.24], color:[0.98,0.42,0.12] },
  { id:"hornL", position:[-0.23,1.18,0.52], scale:[0.09,0.29,0.09], rotation:[0,0,-0.42], color:[0.92,0.72,0.34] },
  { id:"hornR", position:[0.23,1.18,0.52], scale:[0.09,0.29,0.09], rotation:[0,0,0.42], color:[0.92,0.72,0.34] },
  { id:"wingL", position:[-0.72,0.42,-0.12], scale:[0.62,0.09,0.48], rotation:[0,0,-0.48], color:[0.88,0.22,0.07], pivot:"wingL", axis:"z" },
  { id:"wingR", position:[0.72,0.42,-0.12], scale:[0.62,0.09,0.48], rotation:[0,0,0.48], color:[0.88,0.22,0.07], pivot:"wingR", axis:"z" },
  { id:"upperArmL", position:[-0.58,0.08,0.24], scale:[0.19,0.42,0.2], rotation:[0,0,-0.28], color:[0.77,0.13,0.05] },
  { id:"upperArmR", position:[0.58,0.08,0.24], scale:[0.19,0.42,0.2], rotation:[0,0,0.28], color:[0.77,0.13,0.05] },
  { id:"forearmL", position:[-0.64,-0.34,0.38], scale:[0.2,0.29,0.24], rotation:[-0.2,0,-0.12], color:[0.94,0.29,0.07] },
  { id:"forearmR", position:[0.64,-0.34,0.38], scale:[0.2,0.29,0.24], rotation:[-0.2,0,0.12], color:[0.94,0.29,0.07] },
  { id:"thighL", position:[-0.34,-0.68,0.02], scale:[0.27,0.42,0.3], rotation:[0,0,-0.08], color:[0.82,0.17,0.05] },
  { id:"thighR", position:[0.34,-0.68,0.02], scale:[0.27,0.42,0.3], rotation:[0,0,0.08], color:[0.82,0.17,0.05] },
  { id:"shinL", position:[-0.37,-1.05,0.18], scale:[0.2,0.3,0.23], color:[0.95,0.32,0.08] },
  { id:"shinR", position:[0.37,-1.05,0.18], scale:[0.2,0.3,0.23], color:[0.95,0.32,0.08] },
  { id:"tailBase", position:[0,-0.42,-0.55], scale:[0.22,0.22,0.46], rotation:[0.45,0,0], color:[0.72,0.11,0.04] },
  { id:"tailMid", position:[0,-0.7,-0.92], scale:[0.17,0.17,0.4], rotation:[0.65,0,0], color:[0.86,0.18,0.05] },
  { id:"tailTip", position:[0,-0.98,-1.22], scale:[0.12,0.14,0.3], rotation:[0.8,0,0], color:[0.98,0.39,0.09] }
];

export const DRAGONOID_RIG = {
  name: "Pyrus Dragonoid",
  source: "Bakugan Battle Brawlers, Season 1",
  stage: "proportional blockout",
  parts: DRAGONOID_PARTS,
  pivots: {
    wingL: { origin:[-0.34,0.48,-0.12], axis:"z", openAngle:-0.9 },
    wingR: { origin:[0.34,0.48,-0.12], axis:"z", openAngle:0.9 },
    head: { origin:[0,0.7,0.4], axis:"x" },
    arms: { origin:[0,0.15,0.2], axis:"x" }
  }
};
