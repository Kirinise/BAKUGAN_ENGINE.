import { infinityDragonoidMaterials } from "./DragonoidMaterials.js";

// Converts named material definitions into stable per-part render descriptors.
// The renderer can upload each mesh unchanged and draw it with this material.
export function createInfinityDragonoidRenderData(assembly, options = {}) {
  const materials = infinityDragonoidMaterials(options);
  return Object.entries(assembly).map(([name, mesh]) => ({
    name,
    mesh,
    material: materials[name] || {
      color: [0.24, 0.26, 0.30],
      roughness: 0.45,
      metallic: 0.7
    },
    geometryPreserved: mesh.sourceVertexGeometryPreserved === true
  }));
}

export function infinityDragonoidMaterialSummary(options = {}) {
  const materials = infinityDragonoidMaterials(options);
  return Object.fromEntries(Object.entries(materials).map(([part, material]) => [
    part,
    { color: [...material.color], roughness: material.roughness, metallic: material.metallic }
  ]));
}
