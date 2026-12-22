import { Renderer } from "./engine/Renderer.js";

const canvas = document.querySelector("#game");
const status = document.querySelector("#engine-status");
const fpsElement = document.querySelector("#fps");
const errorElement = document.querySelector("#error");

try {
  const renderer = new Renderer(canvas);
  status.textContent = "RENDERER ONLINE";

  let dragging = false;
  let previousX = 0;
  let previousY = 0;
  let frameCount = 0;
  let lastFpsTime = performance.now();

  canvas.addEventListener("pointerdown", (event) => {
    dragging = true;
    previousX = event.clientX;
    previousY = event.clientY;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const dx = event.clientX - previousX;
    const dy = event.clientY - previousY;
    previousX = event.clientX;
    previousY = event.clientY;
    renderer.rotationY += dx * 0.008;
    renderer.rotationX = Math.max(-1.35, Math.min(1.35, renderer.rotationX + dy * 0.008));
  });
  const stopDragging = () => { dragging = false; };
  canvas.addEventListener("pointerup", stopDragging);
  canvas.addEventListener("pointercancel", stopDragging);
  canvas.addEventListener("wheel", (event) => {
    event.preventDefault();
    renderer.zoom = Math.max(3.2, Math.min(12, renderer.zoom + event.deltaY * 0.006));
  }, { passive: false });

  let pinchDistance = null;
  canvas.addEventListener("touchstart", (event) => {
    if (event.touches.length === 2) {
      const dx = event.touches[0].clientX - event.touches[1].clientX;
      const dy = event.touches[0].clientY - event.touches[1].clientY;
      pinchDistance = Math.hypot(dx, dy);
    }
  }, { passive: true });
  canvas.addEventListener("touchmove", (event) => {
    if (event.touches.length !== 2 || pinchDistance === null) return;
    const dx = event.touches[0].clientX - event.touches[1].clientX;
    const dy = event.touches[0].clientY - event.touches[1].clientY;
    const distance = Math.hypot(dx, dy);
    renderer.zoom = Math.max(3.2, Math.min(12, renderer.zoom + (pinchDistance - distance) * 0.018));
    pinchDistance = distance;
  }, { passive: true });
  canvas.addEventListener("touchend", () => { pinchDistance = null; }, { passive: true });

  const resizeObserver = new ResizeObserver(() => renderer.resize());
  resizeObserver.observe(canvas);

  function frame(now) {
    renderer.render();
    frameCount++;
    if (now - lastFpsTime >= 500) {
      const fps = Math.round(frameCount * 1000 / (now - lastFpsTime));
      fpsElement.textContent = String(fps);
      frameCount = 0;
      lastFpsTime = now;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
} catch (error) {
  status.textContent = "ENGINE ERROR";
  errorElement.hidden = false;
  errorElement.textContent = error instanceof Error ? error.message : String(error);
  console.error(error);
}
