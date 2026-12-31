# Bakugan model production pipeline

## Non-negotiable model contract

A production Bakugan is one mechanical assembly. Ball Form and Open Form are two
poses of the same mesh hierarchy. The Ball Form must be made from the Bakugan's
own armor plates and internal mechanical structure; Open Form moves those same
parts around calibrated hinges. A separate creature mesh displayed over a
generic sphere is not an acceptable production model.

The established visual-quality target is the existing Infinity Dragonoid V2
source geometry. Do not simplify it, replace it, or use generic primitive
assemblies as substitutes for missing species.

## Runtime asset format

Each production species gets:

`assets/models/<species_slug>/bakugan.json`
`assets/models/<species_slug>/model.glb`

The GLB contains the full assembly and named nodes. The JSON manifest identifies
the root node and calibrated hinge pivots/axes/closed/open angles. The runtime
loader in `src/game/BakuganModelPipeline.js` validates the manifest against
the GLB hierarchy and builds a `MechanicalRig`. It returns the same GLB object
as both `closedAssembly` and `openAssembly`; there is intentionally no
second Open Form asset slot.

Example manifest:

```json
{
  "id": "gorem",
  "displayName": "Gorem",
  "model": "model.glb",
  "rootNode": "Root",
  "openingDurationMs": 720,
  "joints": [
    {
      "id": "head",
      "node": "Head",
      "pivot": [0, 0, 0],
      "axis": [1, 0, 0],
      "closedAngle": 0,
      "openAngle": 1.1,
      "order": 10
    }
  ]
}
```

Angles and pivots must be measured from the authored model, not guessed.
Every movable panel must have a stable node name and a calibrated joint.
The model pack is rejected if the root, mesh hierarchy, or any joint node is
missing, or if joint values are invalid.

## Current repository asset audit

| Species | Current source | Production status |
|---|---|---|
| Infinity Dragonoid | 11 supplied STL parts | Geometry exists; hinge pivots still need verification |
| Tigrerra / Blade Tigrerra | Procedural primitive assembly | Prototype only; not production geometry |
| Other listed Season 1 species | No per-species source assembly found | Missing production model pack |

The existing generic Open Form renderer is legacy placeholder code. It must not
be promoted as a finished species model. External static character meshes and
posed figurines are not acceptable substitutes because they do not provide the
matching transformable ball-shell assembly.

## Acceptance checks for each model

1. Correct anime/toy silhouette and species-specific armor details.
2. Ball Form is a closed sphere assembled from that model's own shell panels.
3. Opening animation moves those exact panels; no model swap at the midpoint.
4. Open Form remains toy-scale and mechanically constructed.
5. Hinge pivots are measured and verified against the source geometry.
6. No generic sphere/limb fallback is counted as a completed model.
7. GLB loads on WebGL 2 and its mesh count/triangle count are appropriate for
   mobile browsers.
