# Infinity Dragonoid V2 — Model Integration Blueprint

## Source package inspected
The supplied archive contains 11 STL meshes and a Thingiverse PDF for **Infinity Dragonoid V2** by NoShayminFeeding (published/updated 5 April 2024).

The PDF describes this as a mechanical toy model, says it was redesigned to be more show-accurate, references Apollonir springs, recommends resin printing, and documents a 1.6 mm pin hole (recommended pin: 1.4–1.5 mm).

## Separate mechanical parts
| Part file | Approximate bounds (source units) |
|---|---|
| left_body.stl | X -1.50..16.00, Y -15.89..16.00, Z -15.80..5.00 |
| right_body.stl | X -16.00..3.30, Y -15.89..15.93, Z -15.80..5.00 |
| left_head.stl | X 0.00..5.00, Y -16.00..15.91, Z -2.94..15.92 |
| right_head.stl | X -5.00..3.40, Y -16.00..15.91, Z -2.94..15.92 |
| left_wing.stl | X 1.84..15.75, Y -15.84..15.20, Z -2.16..15.20 |
| right_wing.stl | X -15.75..-1.84, Y -15.84..15.20, Z -2.16..15.20 |
| left_foot.stl | X 4.00..14.83, Y -9.58..14.48, Z -15.16..-4.50 |
| right_foot.stl | X -14.83..-4.00, Y -9.58..14.48, Z -15.16..-4.50 |
| neck.stl | X -3.45..3.45, Y -0.72..12.82, Z -2.85..6.48 |
| horn.stl | X -1.85..1.85, Y -15.17..0.12, Z 1.88..16.00 |
| inside_hinge.stl | X -3.05..3.00, Y -3.73..9.36, Z -13.50..0.05 |

The mirrored left/right bounds and shared coordinate ranges indicate that the parts were authored around a common model coordinate system. This is useful for preserving their relative placement. It does **not**, by itself, establish hinge pivot positions, opening angles, or a complete animation rig.

## Blueprint rules for future Bakugan models
1. Treat each Bakugan as a mechanical toy, not an organic creature.
2. Keep the closed ball and open form mechanically related: the same shell/body components must fold and unfold.
3. Model in distinct, named mechanical parts wherever the design requires hinges, pivots, pins, or sliding joints.
4. Preserve source geometry. Do not reshape or reinterpret supplied meshes when creating the in-game version.
5. Keep left/right parts paired and mirrored where the source design uses bilateral construction.
6. Separate visual mesh data from the mechanical rig: define pivots, axes, limits, and animation states explicitly rather than guessing them from mesh names.
7. Make the game representation palm-sized; scale the environment around the Bakugan rather than enlarging the creature.

## Integration status and limitations
- The archive's mesh geometry has been inspected and its part inventory recorded.
- The package does not include an explicit assembly/rig file or documented pivot transforms.
- A renderable in-game asset still needs a binary model upload and a verified assembly/rig setup.
- Do not claim that the model is integrated or animated until those steps are complete.

## Source licence
The supplied PDF identifies the model as Creative Commons Attribution-NonCommercial 4.0 International. Attribution is required and commercial use is not permitted by that licence. Keep the original creator attribution with any redistribution or derivative use, and obtain permission or use a separately licensed model if the project later becomes commercial.

## Attribution
Infinity Dragonoid V2 — NoShayminFeeding, Thingiverse, published/updated 5 April 2024. Source files supplied by the user.
