# Infinity Dragonoid V2 — hinge and rig study

## Correct reference identity

This project targets the Generation 1 Ultimate Dragonoid / Infinity Dragonoid design from Bakugan Battle Brawlers. It does not target the Generation 2 Dragonoid Infinity toy from Armored Alliance.

Reference material reviewed:
- Ultimate Dragonoid anime gallery: https://www.bakugan.wiki/wiki/Ultimate_Dragonoid/Gallery — lists closed Ball Form, open Ball Form, and Bakugan Form images.
- Perfect Dragonoid overview: https://www.bakugan.wiki/wiki/Perfect_Dragonoid — confirms Infinity Dragonoid is the pre-Silent-Core form and visually close to Ultimate Dragonoid.
- Worachot Ruangsri, BAKUGAN - DRAGO (ArtStation): https://worachot.artstation.com/projects/aoQK8q — an Ultimate Dragonoid 3D-print mechanism study with mechanism previews, anime references, and a final model/video.
- NoShayminFeeding, Infinity Dragonoid V2 (Cults3D): https://cults3d.com/en/3d-model/game/infinity-dragonoid-v2-bakugan — describes the model as a more anime-accurate redo and mentions Apollonir springs.

## Supplied STL assembly

The archive contains 11 separately named parts: inside_hinge, neck, left_foot, right_foot, left_wing, right_wing, right_head, left_head, right_body, horn, and left_body.

The left/right wing, head, body, and foot meshes occupy mirrored regions of a shared source coordinate space. Their vertices are not edited by the runtime rig. Articulation is applied as matrix transforms around pivots.

## Provisional joint layout

src/game/InfinityDragonoidRig.js defines a central inside_hinge root, paired wing-root hinges, a neck hinge, paired head pivots and horn group, paired foot pivots, and paired body-shell pivots.

The rig exposes a normalized openAmount pose: 0 = folded/closed estimate, 1 = source Open Form. GameRenderer applies per-part pivot rotations at draw time.

## Confidence and limitations

The anime and ArtStation references establish the intended open/closed silhouettes and show a mechanical opening mechanism. They do not expose precise CAD pivot coordinates for this exact STL assembly. The current pivot coordinates and angles are therefore explicitly marked estimated and are an initial animation rig, not verified manufacturer geometry.

The source STL set contains no authored skeleton, pivot metadata, or motion clips. The next refinement pass should compare the assembled mesh against the ArtStation mechanism views and anime open/closed frames, then tune pivot positions and travel angles. Do not edit source vertices to compensate for a pivot error.

Attribution/licensing for the STL source is recorded in assets/models/infinity_dragonoid_v2/README.md.