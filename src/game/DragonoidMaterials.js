// Material assignments for the Infinity Dragonoid V2 mechanical model.
// Mesh geometry is intentionally untouched: these materials are assigned by
// named part when the original STL assembly is loaded.
const ATTRIBUTE_COLORS = {
  PYRUS: [0.88, 0.18, 0.08],
  AQUOS: [0.08, 0.48, 0.88],
  VENTUS: [0.22, 0.72, 0.35],
  DARKUS: [0.38, 0.22, 0.62],
  HAOS: [0.94, 0.78, 0.22],
  SUBTERRA: [0.64, 0.42, 0.20]
};

const SILVER = [0.72, 0.76, 0.82];

export function attributeColor(attribute) {
  return [...(ATTRIBUTE_COLORS[attribute] || ATTRIBUTE_COLORS.PYRUS)];
}

export function infinityDragonoidMaterials({
  evolution = "BASE",
  primaryAttribute = "PYRUS",
  secondaryAttribute = "AQUOS"
} = {}) {
  const primary = attributeColor(primaryAttribute);
  const secondary = attributeColor(secondaryAttribute);
  const lacquer = color => ({ color, roughness: 0.25, metallic: 0.38 });
  const metal = color => ({ color, roughness: 0.3, metallic: 0.82 });

  // Keys match the STL assembly part names (without the .stl suffix).
  const parts = {
    left_body: lacquer(primary),
    right_body: lacquer(primary),
    left_head: lacquer(primary),
    right_head: lacquer(primary),
    neck: lacquer(primary),
    left_wing: lacquer(primary),
    right_wing: lacquer(primary),
    left_foot: lacquer(primary),
    right_foot: lacquer(primary),
    horn: lacquer(primary),
    inside_hinge: metal([0.24, 0.26, 0.3])
  };

  if (evolution === "DUAL_ATTRIBUTE") {
    // Legs + torso use attribute 1; neck + head + wings use attribute 2.
    for (const part of ["neck", "left_head", "right_head", "left_wing", "right_wing", "horn"]) {
      parts[part] = lacquer(secondary);
    }
  }

  if (evolution === "CYBORG") {
    // The Cyborg signature is metallic silver on the legs and neck.
    for (const part of ["left_foot", "right_foot", "neck"]) {
      parts[part] = metal(SILVER);
    }
  }

  return parts;
}

export const INFINITY_DRAGONOID_MATERIAL_RULES = Object.freeze({
  dualAttribute: Object.freeze({
    attribute1: ["left_body", "right_body", "left_foot", "right_foot"],
    attribute2: ["neck", "left_head", "right_head", "left_wing", "right_wing", "horn"]
  }),
  cyborgSilver: Object.freeze(["left_foot", "right_foot", "neck"])
});
