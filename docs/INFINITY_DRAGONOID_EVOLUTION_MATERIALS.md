# Infinity Dragonoid V2 — Evolution Material Layout

This specification applies to the supplied mechanical Infinity Dragonoid V2 assembly. It changes material assignments only; the source STL geometry and relative part transforms must remain unchanged.

## Dual Attribute

The two attributes are assigned by mechanical part group, not blended together:

| Attribute | Parts |
|---|---|
| Attribute 1 | Left/right body (torso) and left/right feet (legs) |
| Attribute 2 | Neck, left/right head, left/right wings and horn |

Both attributes have equal status. Use solid lacquer colors with a consistent finish. Do not use a gradient or recolor individual triangles randomly.

## Cyborg Evolution

Use metallic silver on:
- Left and right feet (legs)
- Neck

All remaining visible parts retain the primary attribute color unless a later design pass defines a separate marking. Silver must read as metal, not flat grey.

## Material implementation

The named-part material map is implemented in `src/game/DragonoidMaterials.js`:
- Attribute lacquer: roughness 0.25, metallic 0.38.
- Cyborg silver: roughness 0.30, metallic 0.82.
- Internal hinge: dark mechanical metal.

The map is ready to be consumed by the STL assembly renderer. The current game renderer still draws a procedural closed ball, so these assignments are not yet visible in the running demo. They must not be presented as an already integrated model or finished texture set.

## Geometry and animation constraints

- Preserve the supplied STL meshes exactly.
- Keep left/right pairs separate.
- Assign materials by part name.
- Do not infer hinge pivots from mesh bounds. The rig still needs verified pivot locations and opening limits.
- Closed/open animation must use the same mechanical parts.
