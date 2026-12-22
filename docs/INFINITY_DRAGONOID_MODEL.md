# Infinity Dragonoid — model preservation specification

## Source of truth
The user's existing Infinity Dragonoid model made in Shapr3D is the authoritative geometry reference.

**Do not remodel, reshape, simplify, reinterpret, or replace its geometry.** Preserve the silhouette, proportions, panel outlines, thicknesses, and all existing component shapes exactly as represented by the source model.

## Visual and mechanical requirements
- The Shapr3D model is the primary reference for geometry.
- Anime screenshots are secondary references for color placement, distinctive visual details, and the Bakugan presentation.
- Physical toy mechanisms may inform hinge behavior only; they must not override the anime/Shapr3D appearance.
- Keep the two Bakugan configurations: Closed Ball Form and Open Ball Form.
- Reuse the same source components in both configurations. Do not create a separate organic dragon character.
- Each moving component must have an explicit pivot, local transform, opening limit, and stable closed/open transform.
- Preserve the user's existing Pyrus/Ventus upper/lower component division and original component geometry where applicable.

## Implementation gate
Do not replace the current procedural Classic Dragonoid blockout with guessed Infinity Dragonoid primitives.

The exact Shapr3D geometry is not currently present in this repository. Before implementing the Infinity model, obtain the source geometry as an export (preferably GLB or OBJ with its component hierarchy) or use the user's original screenshots as visual reference when available. If only screenshots are available, do not claim exact geometric preservation; record any unavoidable approximation explicitly.

## Build order
1. Inspect and inventory source components without changing their geometry.
2. Establish component names and hierarchy.
3. Add pivots and mechanical transforms as separate rig data.
4. Implement Closed Ball Form using the original components.
5. Implement Open Ball Form using those same components.
6. Add a controlled opening/closing animation.
7. Validate silhouette, panel placement, colors, and both forms before proceeding.

## Acceptance criteria
- No source component has been reshaped.
- Closed and open forms use the same underlying parts.
- No arbitrary spheres, ellipsoids, or generic shell pieces are substituted for recognizable user geometry.
- The model remains a mechanical Bakugan toy, not a separate fantasy dragon.
- The browser preview is checked before the model is marked complete.
