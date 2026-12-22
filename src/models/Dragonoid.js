// Classic Pyrus Dragonoid — mechanical Bakugan toy model.
// Two configurations only: closed ball and opened toy mechanism.
// This is a first toy-shell blockout based on the original anime design language;
// panel boundaries and hinge axes remain adjustable against clearer anime frames.
const part = (id, shape, position, scale, color, rotation=[0,0,0], extra={}) =>
  ({id,shape,position,scale,color,rotation,...extra});

export const DRAGONOID_CLOSED_PARTS = [
  part("ball-core","ellipsoid",[0,0,0],[0.83,0.83,0.83],[0.20,0.035,0.025]),
  part("ball-panel-front","shell",[0,0,0],[0.86,0.86,0.86],[0.88,0.075,0.035],[0,0,0]),
  part("ball-panel-back","shell",[0,0,0],[0.865,0.865,0.865],[0.72,0.035,0.025],[0,Math.PI,0]),
  part("ball-panel-left","shell",[0,0,0],[0.87,0.87,0.87],[0.92,0.12,0.035],[0,-Math.PI/2,0]),
  part("ball-panel-right","shell",[0,0,0],[0.87,0.87,0.87],[0.78,0.045,0.025],[0,Math.PI/2,0]),
  part("ball-panel-top","shell",[0,0,0],[0.87,0.87,0.87],[0.94,0.16,0.045],[-Math.PI/2,0,0]),
  part("ball-panel-bottom","shell",[0,0,0],[0.87,0.87,0.87],[0.66,0.025,0.02],[Math.PI/2,0,0]),
  part("front-lock","ellipsoid",[0,0.02,0.82],[0.16,0.12,0.045],[0.98,0.38,0.07]),
  part("pyrus-mark","ellipsoid",[0,-0.30,0.78],[0.13,0.13,0.035],[1,0.48,0.08])
];

export const DRAGONOID_OPEN_PARTS = [
  // Central toy chassis — intentionally compact and mechanical, not anatomical.
  part("chassis","ellipsoid",[0,-0.20,0],[0.55,0.36,0.48],[0.55,0.025,0.02]),
  part("inner-platform","ellipsoid",[0,-0.03,0.03],[0.39,0.12,0.35],[0.20,0.025,0.02]),
  part("hinge-spine","taper",[0,0.12,-0.05],[0.13,0.42,0.13],[0.62,0.04,0.025]),
  // Large curved ball-shell panels unfolded around their hinge line.
  part("upper-shell","shell",[0,0.54,-0.12],[0.88,0.82,0.88],[0.91,0.09,0.035],[-0.95,0,0]),
  part("left-shell-wing","shell",[-0.63,0.12,0.02],[0.78,0.76,0.78],[0.96,0.20,0.055],[0.08,0,-1.02]),
  part("right-shell-wing","shell",[0.63,0.12,0.02],[0.78,0.76,0.78],[0.78,0.035,0.025],[0.08,0,1.02]),
  part("rear-shell","shell",[0,-0.06,-0.62],[0.70,0.72,0.70],[0.72,0.035,0.025],[1.05,0,0]),
  // Compact front crest and two small hinged feet: toy components, not dragon anatomy.
  part("head-crest","taper",[0,0.31,0.48],[0.13,0.31,0.13],[0.98,0.40,0.08],[-0.32,0,0]),
  part("crest-tip","taper",[0,0.55,0.52],[0.075,0.19,0.075],[0.98,0.72,0.32],[-0.35,0,0]),
  part("left-foot-panel","ellipsoid",[-0.30,-0.48,0.34],[0.22,0.12,0.34],[0.88,0.08,0.03],[-0.28,0,-0.18]),
  part("right-foot-panel","ellipsoid",[0.30,-0.48,0.34],[0.22,0.12,0.34],[0.88,0.08,0.03],[-0.28,0,0.18]),
  part("left-hinge","ellipsoid",[-0.47,-0.08,0.02],[0.10,0.10,0.10],[0.98,0.42,0.08]),
  part("right-hinge","ellipsoid",[0.47,-0.08,0.02],[0.10,0.10,0.10],[0.98,0.42,0.08]),
  part("front-lock","ellipsoid",[0,0.06,0.49],[0.13,0.09,0.055],[0.98,0.38,0.07])
];

export const DRAGONOID_RIG = {
  name:"Classic Pyrus Dragonoid",
  source:"Bakugan Battle Brawlers — anime design reference",
  stage:"mechanical toy shell blockout",
  forms:["closed-ball","open-ball"],
  closedParts:DRAGONOID_CLOSED_PARTS,
  openParts:DRAGONOID_OPEN_PARTS,
  mechanism:"Panels are separate rigid toy components. Hinge pivots and opening sequence will be refined from reference frames."
};
