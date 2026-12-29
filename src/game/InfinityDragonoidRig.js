// Provisional mechanical rig for the supplied Infinity Dragonoid V2 STL assembly.
//
// Evidence basis:
// - Anime reference gallery identifies the closed/open ball-form states.
// - ArtStation project "BAKUGAN - DRAGO" by Worachot Ruangsri explicitly shows
//   an Ultimate Dragonoid mechanism preview and anime references.
// - Source STL parts share an assembled coordinate space (mirrored left/right parts).
//
// Important: pivot positions below are measured estimates from the supplied mesh
// layout and visual references, NOT manufacturer CAD dimensions. Keep the rig
// data isolated so measured pivots can replace estimates without touching vertices.

export const INFINITY_DRAGONOID_RIG = Object.freeze({
  coordinateSpace: "source-stl",
  sourceGeometryModified: false,
  pivotStatus: "estimated",
  parts: Object.freeze({
    inside_hinge: { parent: null, pivot: [0, 0, 0], axis: [0, 1, 0], open: 0, closed: 0 },
    left_wing:    { parent: "inside_hinge", pivot: [ 3.9, 0.0, 5.8], axis: [0, 1, 0], open: 0, closed: -1.42 },
    right_wing:   { parent: "inside_hinge", pivot: [-3.9, 0.0, 5.8], axis: [0, 1, 0], open: 0, closed:  1.42 },
    neck:         { parent: "inside_hinge", pivot: [0.0, 1.5, 2.4], axis: [1, 0, 0], open: 0, closed: -0.62 },
    left_head:    { parent: "neck", pivot: [ 1.4, 3.8, 7.0], axis: [1, 0, 0], open: 0, closed:  0.28 },
    right_head:   { parent: "neck", pivot: [-1.4, 3.8, 7.0], axis: [1, 0, 0], open: 0, closed:  0.28 },
    horn:         { parent: "neck", pivot: [0.0, 0.0, 10.5], axis: [1, 0, 0], open: 0, closed: 0.28 },
    left_foot:    { parent: "inside_hinge", pivot: [ 7.8, 0.0, -8.0], axis: [1, 0, 0], open: 0, closed: -0.72 },
    right_foot:   { parent: "inside_hinge", pivot: [-7.8, 0.0, -8.0], axis: [1, 0, 0], open: 0, closed: -0.72 },
    left_body:    { parent: "inside_hinge", pivot: [ 5.5, 0.0, -4.5], axis: [0, 1, 0], open: 0, closed: 0.18 },
    right_body:   { parent: "inside_hinge", pivot: [-5.5, 0.0, -4.5], axis: [0, 1, 0], open: 0, closed: -0.18 }
  })
});

export function clamp01(value) {
  return Math.max(0, Math.min(1, Number(value) || 0));
}

export function infinityDragonoidPose(openAmount = 1) {
  const t = clamp01(openAmount);
  const pose = {};
  for (const [part, joint] of Object.entries(INFINITY_DRAGONOID_RIG.parts)) {
    pose[part] = {
      pivot: joint.pivot,
      axis: joint.axis,
      angle: joint.closed + (joint.open - joint.closed) * t
    };
  }
  return pose;
}
