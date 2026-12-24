# Classic Pyrus Dragonoid — professional rebuild gate

## Current diagnosis
The previous procedural pass is not an acceptable production model. It uses overlapping spherical shells and generic creature-like primitives. It does not establish a coherent toy-panel assembly, shared component identity between forms, or a functioning hinge system.

## Non-negotiable construction rules
- One component inventory is the source of truth for both forms.
- Every visible shell/armor segment has a stable component ID and a defined mechanical purpose.
- No decorative geometry may intersect another panel in either endpoint pose.
- Left/right assemblies are mirrored from shared parameters, not hand-positioned independently.
- Closed Ball Form must read as one compact, continuous spherical Bakugan shell.
- Open Ball Form must read as the Season 1 anime Dragonoid configuration while remaining recognizably the same mechanical toy.
- No organic skin, biological musculature, or separate fantasy-dragon body.
- Hinges rotate around explicit pivots; panels do not teleport between unrelated positions.
- Visual detail is added only after the silhouette and panel boundaries are correct.

## Production sequence
1. Replace the current guessed primitive layout with a named component inventory based on the Season 1 anime silhouette.
2. Define each panel's local geometry once, then author closed/open transforms for that same panel.
3. Validate both endpoint poses for silhouette, symmetry, clipping, and panel continuity.
4. Add ordered hinge motion with eased interpolation and adjustable duration.
5. Validate touch rotation, zoom, animation interruption, and 30 FPS behavior on the target browser.

## Status
The current model remains a prototype and is not approved. The hinge utility now supports normalized axes, deterministic joint ordering, eased interpolation, and interrupted transitions. The renderer still needs to consume the shared component inventory and joint transforms before the model can be called mechanically functional.
