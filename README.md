# BAKUGAN_ENGINE.

A custom browser-based 3D Bakugan RPG engine, built from scratch with JavaScript and WebGL 2.

## Stage 01 — Renderer foundation

The first prototype verifies the browser rendering pipeline:

- WebGL 2 context and custom GLSL ES 3.00 shaders
- Vertex buffers and vertex array objects
- Depth testing and back-face culling
- Custom 4×4 matrix and perspective projection helpers
- Responsive canvas sizing with a mobile pixel-ratio cap
- Animation loop and live FPS counter
- Pointer drag to rotate the test cube
- Scroll wheel and two-finger pinch to zoom

The cube is a renderer test object, not a Bakugan model.

## Run locally

Serve the repository root over HTTP or HTTPS, then open the site in a modern browser with WebGL 2 support. ES modules should not be opened directly through a `file://` URL.

## Publish with GitHub Pages

1. Open the repository **Settings**.
2. Open **Pages** in the sidebar.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch **main** and folder **/(root)**, then save.
5. Wait for GitHub Pages to publish the site and open the URL it provides.

## Controls

- Drag with a mouse or one finger to rotate the cube.
- Scroll with a mouse wheel or pinch with two fingers to zoom.

## Project principles

- Original Bakugan anime continuity: Seasons 1–4; no 2019 reboot.
- Browser-first, with iPad, phone and desktop support as targets.
- Custom engine code; no Three.js, Unity, Unreal or Godot.
- The runtime renderer will later be extended with optimized Bakugan models, animation, environments, camera systems and gameplay.
