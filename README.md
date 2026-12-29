# BAKUGAN_ENGINE.

A custom browser-based Bakugan RPG prototype built with raw WebGL 2 and JavaScript ES modules.

## Current prototype: Green Valley gameplay + mechanical ball pass

This build temporarily prioritizes the gameplay loop over character modeling.

- Third-person exploration with a follow camera.
- Touch joystick movement and drag-to-rotate camera.
- Optional automatic exploration that follows a looping route through Green Valley; manual joystick input temporarily takes priority.
- Six selectable Bakugan attributes. The player ball now uses a segmented, lacquered mechanical shell with dark panel seams and metallic trim; the shell rolls with movement.
- Passive/territorial and aggressive/hunter enemy behaviours.
- Enemy encounters happen in the same world; there is no separate battle arena.
- Full player movement continues during automatic combat.
- Basic attacks are automatic.
- Ability cards can be set to automatic or manual activation.
- Manual ability button remains available when automatic activation is disabled.
- Simple enemy health, player health, cooldowns and encounter feedback.

## Controls

- Left virtual joystick: move.
- Drag the world: rotate camera.
- Attribute selector: change the placeholder Bakugan colour.
- Auto Abilities checkbox: enable or disable automatic ability-card activation.
- Ability button: manually activate an ability when available.

## Technical direction

- Custom WebGL 2 renderer; no Three.js, Unity, Unreal, Godot or GDevelop.
- HTML/CSS interface and JavaScript ES modules.
- Target devices: iPad, phones and desktop browsers.
- The player ball is currently a procedural visual prototype, not the supplied Infinity Dragonoid V2 STL assembly. Enemy Bakugan are still placeholder spheres.

## Next milestones

1. Validate movement, camera and touch controls on iPad.
2. Improve enemy AI, combat targeting and ability-card rules.
3. Add proper environment geometry and collision.
4. Integrate approved Bakugan models when ready.
5. Add progression, quests, NPCs and save data.

Serve over HTTPS or use GitHub Pages; ES modules require HTTP(S), not `file://`.
