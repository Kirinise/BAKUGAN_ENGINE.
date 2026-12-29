import { loadSTL } from "../engine/STLLoader.js";

// Source STL filenames from the user-supplied Infinity Dragonoid V2 archive.
// Preserve source coordinates. No guessed pivots or scale baked into vertices.
export const INFINITY_DRAGONOID_PARTS = Object.freeze([
  "inside_hinge", "neck", "left_foot", "right_foot",
  "left_wing", "right_wing", "right_head", "left_head",
  "right_body", "horn", "left_body"
]);

export async function loadInfinityDragonoidAssembly({
  baseUrl = "./assets/infinity-dragonoid-v2/",
  fetchPart = loadSTL
} = {}) {
  const entries = await Promise.all(INFINITY_DRAGONOID_PARTS.map(async name => {
    const mesh = await fetchPart(baseUrl + name + ".stl");
    return [name, mesh];
  }));
  return Object.fromEntries(entries);
}

// Pivot data is deliberately not fabricated. The supplied archive has no rig;
// fill this map only after measuring the real hinge axes in the assembled model.
export const INFINITY_DRAGONOID_RIG_STATUS = Object.freeze({
  rigged: false,
  pivotTransformsVerified: false,
  sourceGeometryMustRemainUnmodified: true
});
