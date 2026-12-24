// Classic Pyrus Dragonoid — first coherent anime-inspired mechanical toy blockout.
// Exactly two states: Closed Ball Form and Open Ball Form.
// Parts are separate rigid components. Geometry is procedural placeholder geometry,
// deliberately organized by recognizable toy component rather than organic anatomy.
const part=(id,shape,position,scale,color,rotation=[0,0,0],extra={})=>({id,shape,position,scale,color,rotation,...extra});

const RED=[0.78,0.055,0.035], RED_LIGHT=[0.94,0.105,0.055], RED_DARK=[0.48,0.025,0.02];
const GOLD=[1.0,0.52,0.055], GOLD_LIGHT=[1.0,0.69,0.16], METAL=[0.22,0.25,0.29];

export const DRAGONOID_CLOSED_PARTS=[
  part("inner-spherical-core","ellipsoid",[0,0,0],[0.76,0.76,0.76],RED_DARK),
  // Overlapping curved shell plates form one compact ball; the seams remain visible.
  part("front-upper-shell","shell",[0,0,0.02],[0.79,0.79,0.79],RED_LIGHT,[0,0,0]),
  part("rear-shell","shell",[0,0,-0.01],[0.79,0.79,0.79],RED,[0,Math.PI,0]),
  part("left-shell","shell",[0,0,0],[0.79,0.79,0.79],RED,[0,-Math.PI/2,0]),
  part("right-shell","shell",[0,0,0],[0.79,0.79,0.79],RED_LIGHT,[0,Math.PI/2,0]),
  part("top-shell","shell",[0,0,0],[0.79,0.79,0.79],RED_LIGHT,[-Math.PI/2,0,0]),
  part("bottom-shell","shell",[0,0,0],[0.79,0.79,0.79],RED_DARK,[Math.PI/2,0,0]),
  part("front-lock","ellipsoid",[0,0.03,0.79],[0.13,0.11,0.045],GOLD),
  part("pyrus-emblem","ellipsoid",[0,-0.29,0.755],[0.12,0.12,0.025],GOLD_LIGHT)
];

export const DRAGONOID_OPEN_PARTS=[
  // Central horizontal toy chassis and its layered deck.
  part("lower-chassis","ellipsoid",[0,-0.22,0.02],[0.60,0.29,0.48],RED_DARK),
  part("upper-deck","ellipsoid",[0,-0.045,0.07],[0.58,0.105,0.48],RED),
  part("front-bumper","ellipsoid",[0,-0.16,0.47],[0.47,0.16,0.12],RED_LIGHT,[0.12,0,0]),
  part("rear-hinge-bridge","taper",[0,0.12,-0.12],[0.15,0.43,0.15],METAL,[-0.18,0,0]),
  // Large upright rear shell: the characteristic arched back of the opened Bakugan.
  part("rear-arched-shell","shell",[0,0.48,-0.23],[0.86,0.91,0.86],RED_LIGHT,[-0.10,0,0]),
  part("rear-inner-shell","shell",[0,0.48,-0.205],[0.70,0.76,0.70],RED_DARK,[-0.10,0,0]),
  // Side wings unfold horizontally. Their inner gold inserts echo the anime's triangular markings.
  part("left-wing-shell","wingPanel",[-0.66,0.04,0.02],[0.78,0.92,0.86],[0.84,0.065,0.035],[0.12,0,-1.16]),
  part("right-wing-shell","wingPanel",[0.66,0.04,0.02],[0.78,0.92,0.86],RED_LIGHT,[0.12,0,1.16]),
  part("left-wing-joint","ellipsoid",[-0.43,-0.02,0.08],[0.12,0.12,0.13],METAL),
  part("left-wing-hinge-cover","plate",[-0.46,0.06,0.10],[0.17,0.20,0.09],METAL,[0,0,-0.18]),
  part("right-wing-joint","ellipsoid",[0.43,-0.02,0.08],[0.12,0.12,0.13],METAL),
  part("right-wing-hinge-cover","plate",[0.46,0.06,0.10],[0.17,0.20,0.09],METAL,[0,0,0.18]),
  // Front shell panel curves down over the chassis.
  part("front-lower-shell","shell",[0,-0.25,0.36],[0.70,0.55,0.70],[0.72,0.035,0.025],[1.18,0,0]),
  // Two folded support/foot panels are toy plates, not separate legs or a humanoid body.
  part("left-support-panel","taper",[-0.30,-0.53,0.12],[0.22,0.35,0.20],RED_LIGHT,[-0.18,0,-0.20]),
  part("right-support-panel","taper",[0.30,-0.53,0.12],[0.22,0.35,0.20],RED_LIGHT,[-0.18,0,0.20]),
  part("left-support-inset","taper",[-0.30,-0.55,0.245],[0.105,0.24,0.045],GOLD,[-0.18,0,-0.20]),
  part("right-support-inset","taper",[0.30,-0.55,0.245],[0.105,0.24,0.045],GOLD,[-0.18,0,0.20]),
  // Raised center latch and mechanical details.
  part("center-lock","taper",[0,0.12,0.42],[0.14,0.25,0.13],RED_LIGHT,[-0.24,0,0]),
  part("center-lock-tip","ellipsoid",[0,0.23,0.48],[0.09,0.08,0.07],GOLD),
  part("left-deck-rail","taper",[-0.22,0.015,0.43],[0.035,0.035,0.24],METAL,[0.12,0,-0.04]),
  part("right-deck-rail","taper",[0.22,0.015,0.43],[0.035,0.035,0.24],METAL,[0.12,0,0.04]),
  // Small gold inserts along the inner edges of the wings.
  part("left-wing-marking","taper",[-0.76,0.13,0.30],[0.11,0.19,0.055],GOLD,[0,0,-0.30]),
  part("right-wing-marking","taper",[0.76,0.13,0.30],[0.11,0.19,0.055],GOLD,[0,0,0.30])
];

export const DRAGONOID_RIG={
  name:"Classic Pyrus Dragonoid",
  source:"Season 1 anime reference images supplied in conversation",
  stage:"structured mechanical toy blockout with custom swept wing panels and metallic hinge details — still subject to visual review",
  forms:["closed-ball","open-ball"],
  closedParts:DRAGONOID_CLOSED_PARTS,
  openParts:DRAGONOID_OPEN_PARTS,
  mechanism:"The same toy shell components are represented in both forms. Current preview is a shape/layout blockout; animated hinge transforms and exact anime panel geometry are not yet complete."
};
