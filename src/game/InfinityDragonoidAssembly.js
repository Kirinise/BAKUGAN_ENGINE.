import { loadSTL } from "../engine/STLLoader.js";

// Original Infinity Dragonoid V2 source parts. Vertices remain in source coordinates.
export const INFINITY_DRAGONOID_PARTS = Object.freeze([
  "inside_hinge", "neck", "left_foot", "right_foot", "left_wing",
  "right_wing", "right_head", "left_head", "right_body", "horn", "left_body"
]);

export async function loadInfinityDragonoidAssembly({
  baseUrl = "./assets/models/infinity_dragonoid_v2/",
  fetchPart = loadSTL
} = {}) {
  const entries = await Promise.all(INFINITY_DRAGONOID_PARTS.map(async name => {
    const mesh = await fetchPart(baseUrl + name + ".stl");
    return [name, mesh];
  }));
  return Object.fromEntries(entries);
}

export const INFINITY_DRAGONOID_RIG_STATUS = Object.freeze({
  rigged: false,
  pivotTransformsVerified: false,
  sourceGeometryMustRemainUnmodified: true
});
