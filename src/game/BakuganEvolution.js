export const EVOLUTION_MILESTONES = Object.freeze({
  FIRST_EVOLUTION: 60,
  SECOND_EVOLUTION: 120,
  CYBORG_OR_NATURAL: 180,
  CORE_TRANSFORMATION: 240
});

export const EVOLUTION_PATHS = Object.freeze({
  NATURAL: "NATURAL",
  CYBORG: "CYBORG",
  INFINITY_CORE: "INFINITY_CORE",
  SILENT_CORE: "SILENT_CORE"
});

export function getEvolutionStage(level) {
  if (level >= EVOLUTION_MILESTONES.CORE_TRANSFORMATION) return "CORE_TRANSFORMATION";
  if (level >= EVOLUTION_MILESTONES.CYBORG_OR_NATURAL) return "EVOLUTION_3";
  if (level >= EVOLUTION_MILESTONES.SECOND_EVOLUTION) return "EVOLUTION_2";
  if (level >= EVOLUTION_MILESTONES.FIRST_EVOLUTION) return "EVOLUTION_1";
  return "BASE";
}

export function getAvailableEvolutionChoices(level) {
  if (level >= EVOLUTION_MILESTONES.CORE_TRANSFORMATION) {
    return [EVOLUTION_PATHS.INFINITY_CORE, EVOLUTION_PATHS.SILENT_CORE];
  }
  if (level >= EVOLUTION_MILESTONES.CYBORG_OR_NATURAL) {
    return [EVOLUTION_PATHS.NATURAL, EVOLUTION_PATHS.CYBORG];
  }
  if (level >= EVOLUTION_MILESTONES.SECOND_EVOLUTION) {
    return ["SINGLE_ATTRIBUTE", "DUAL_ATTRIBUTE"];
  }
  if (level >= EVOLUTION_MILESTONES.FIRST_EVOLUTION) return ["EVOLUTION_1"];
  return [];
}

export function canSelectEvolution(level, choice) {
  return getAvailableEvolutionChoices(level).includes(choice);
}

// The core selection is permanent; callers should persist it per Bakugan slot.
export function selectCorePath(currentSelection, requestedSelection) {
  if (currentSelection) return currentSelection;
  if (![EVOLUTION_PATHS.INFINITY_CORE, EVOLUTION_PATHS.SILENT_CORE].includes(requestedSelection)) {
    throw new Error("Choose either Infinity Core or Silent Core.");
  }
  return requestedSelection;
}
