import { parseGLB } from "../engine/GLBLoader.js";
import { MechanicalRig } from "../engine/MechanicalRig.js";

/**
 * A Bakugan is one mechanical assembly, not a closed sphere plus a separate
 * creature mesh. The same GLB node hierarchy is evaluated in both forms.
 *
 * Pack layout:
 *   assets/models/<slug>/bakugan.json
 *   assets/models/<slug>/model.glb
 *
 * bakugan.json:
 * {
 *   "id": "gorem",
 *   "displayName": "Gorem",
 *   "model": "model.glb",
 *   "rootNode": "Root",
 *   "joints": [
 *     { "id":"head", "node":"Head", "pivot":[0,0,0],
 *       "axis":[1,0,0], "closedAngle":0, "openAngle":1.1 }
 *   ]
 * }
 *
 * The model must contain the actual shell plates, internal mechanisms and
 * creature parts as named nodes in one hierarchy. A separate Open Form mesh
 * is deliberately not supported by this production loader.
 */

export const BAKUGAN_MODEL_CATALOG = Object.freeze([
  "Infinity Dragonoid", "Dragonoid", "Gorem", "Tigrerra", "Serpenoid",
  "Preyas", "Skyress", "Hydranoid", "Centipoid", "Fear Ripper",
  "Gargonoid", "Falconeer", "Reaper", "Rattleoid", "Siege",
  "Robotallion", "Mantris", "Wormquake", "Ravenoid", "Saurus",
  "Griffon", "Juggernoid", "Laserman", "Tuskor", "Hynoid",
  "El Condor", "Stinglash", "Terrorclaw", "Bee Striker", "Limulus",
  "Warius", "Monarus", "Harpus", "Cycloid", "Manion",
  "Fourtress", "Tentaclear", "Sirenoid", "Delta Dragonoid",
  "Dual Hydranoid", "Naga", "Wavern", "Riper"
]);

const slugify = value => value.toLowerCase()
  .replace(/[^a-z0-9]+/g, "_")
  .replace(/^_+|_+$/g, "");

export function getBakuganModelPackUrl(species, baseUrl = "./assets/models/") {
  if (!BAKUGAN_MODEL_CATALOG.includes(species)) {
    throw new Error(`Unknown Bakugan species: ${species}`);
  }
  return `${baseUrl}${slugify(species)}/bakugan.json`;
}

function validateManifest(manifest, species) {
  if (!manifest || typeof manifest !== "object") {
    throw new Error(`[${species}] Model manifest must be an object.`);
  }
  if (manifest.displayName !== species) {
    throw new Error(`[${species}] Manifest displayName must exactly match the selected species.`);
  }
  if (typeof manifest.model !== "string" || !manifest.model.endsWith(".glb")) {
    throw new Error(`[${species}] Production model must be a single .glb mechanical assembly.`);
  }
  if (typeof manifest.rootNode !== "string" || !manifest.rootNode.trim()) {
    throw new Error(`[${species}] rootNode is required.`);
  }
  if (!Array.isArray(manifest.joints) || manifest.joints.length === 0) {
    throw new Error(`[${species}] At least one calibrated mechanical joint is required.`);
  }
  const ids = new Set();
  for (const joint of manifest.joints) {
    if (!joint || typeof joint.id !== "string" || !joint.id.trim() || ids.has(joint.id)) {
      throw new Error(`[${species}] Joint IDs must be unique non-empty strings.`);
    }
    ids.add(joint.id);
    if (typeof joint.node !== "string" || !joint.node.trim()) {
      throw new Error(`[${species}] Joint ${joint.id} requires a GLB node name.`);
    }
    if (!Array.isArray(joint.pivot) || joint.pivot.length !== 3 ||
        !joint.pivot.every(Number.isFinite)) {
      throw new Error(`[${species}] Joint ${joint.id} has an invalid pivot.`);
    }
    if (!Array.isArray(joint.axis) || joint.axis.length !== 3 ||
        !joint.axis.every(Number.isFinite) || Math.hypot(...joint.axis) < 1e-8) {
      throw new Error(`[${species}] Joint ${joint.id} has an invalid rotation axis.`);
    }
    if (!Number.isFinite(joint.closedAngle) || !Number.isFinite(joint.openAngle)) {
      throw new Error(`[${species}] Joint ${joint.id} requires measured closed/open angles.`);
    }
  }
  return manifest;
}

export function validateBakuganModelPack(species, manifest, glb) {
  validateManifest(manifest, species);
  if (!glb || !Array.isArray(glb.nodes) || !Array.isArray(glb.instances) ||
      !Array.isArray(glb.meshes) || glb.meshes.length === 0) {
    throw new Error(`[${species}] GLB contains no usable mesh hierarchy.`);
  }
  const nodeNames = new Set(glb.nodes.map(node => node.name));
  if (!nodeNames.has(manifest.rootNode)) {
    throw new Error(`[${species}] Missing root node "${manifest.rootNode}".`);
  }
  for (const joint of manifest.joints) {
    if (!nodeNames.has(joint.node)) {
      throw new Error(`[${species}] Joint "${joint.id}" references missing node "${joint.node}".`);
    }
  }
  if (!glb.instances.length) {
    throw new Error(`[${species}] GLB scene has no mesh instances.`);
  }
  return Object.freeze({
    species,
    rootNode: manifest.rootNode,
    nodeCount: glb.nodes.length,
    meshCount: glb.meshes.length,
    jointCount: manifest.joints.length,
    sharedClosedOpenAssembly: true,
    sourceVertexGeometryPreserved: true
  });
}

export async function loadBakuganModelPack(species, {
  baseUrl = "./assets/models/",
  fetchImpl = globalThis.fetch,
} = {}) {
  const manifestUrl = getBakuganModelPackUrl(species, baseUrl);
  const response = await fetchImpl(manifestUrl);
  if (!response.ok) {
    throw new Error(`[${species}] Model pack is not installed (${response.status}): ${manifestUrl}`);
  }
  const manifest = validateManifest(await response.json(), species);
  const modelUrl = /^(https?:|blob:|data:)/i.test(manifest.model)
    ? manifest.model
    : manifest.model.startsWith("/")
      ? manifest.model
      : manifestUrl.slice(0, manifestUrl.lastIndexOf("/") + 1) + manifest.model;
  const modelResponse = await fetchImpl(modelUrl);
  if (!modelResponse.ok) {
    throw new Error(`[${species}] Could not load model GLB (${modelResponse.status}): ${modelUrl}`);
  }
  const glb = parseGLB(await modelResponse.arrayBuffer());
  const validation = validateBakuganModelPack(species, manifest, glb);

  const rig = new MechanicalRig({ duration: manifest.openingDurationMs ?? 720 });
  for (const joint of manifest.joints) {
    rig.addJoint({
      id: joint.id,
      nodeName: joint.node,
      pivot: joint.pivot,
      axis: joint.axis,
      closedAngle: joint.closedAngle,
      openAngle: joint.openAngle,
      order: joint.order ?? 0
    });
  }

  return Object.freeze({
    species,
    manifest,
    glb,
    rig,
    validation,
    // Both forms intentionally point to the exact same mesh/node assembly.
    closedAssembly: glb,
    openAssembly: glb
  });
}
