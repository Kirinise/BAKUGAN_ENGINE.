const status = document.querySelector("#status");
const app = document.querySelector("#app");

function showStartupError(error) {
  const message = error instanceof Error ? error.message : String(error);
  if (status) status.textContent = "ENGINE ERROR";
  let panel = document.querySelector("#startup-error");
  if (!panel) {
    panel = document.createElement("section");
    panel.id = "startup-error";
    panel.setAttribute("role", "alert");
    panel.style.cssText = "position:absolute;z-index:20;left:16px;right:16px;top:25%;max-height:68%;overflow:auto;padding:18px;border:1px solid #e66a56;border-radius:12px;background:#101a22;color:#fff;font:13px/1.5 system-ui;overflow-wrap:anywhere;box-shadow:0 12px 40px #000b";
    app.append(panel);
  }
  panel.innerHTML = "<strong>BAKUGAN ENGINE COULD NOT START</strong><pre id='startup-error-message' style='white-space:pre-wrap'></pre><small id='startup-error-hint'>Diagnostic details are shown above.</small>";
  panel.querySelector("#startup-error-message").textContent = error instanceof Error && error.stack ? error.stack : message;
  console.error("BAKUGAN ENGINE startup failure:", error);
}

const modules = [
  "../src/engine/GLBLoader.js",
  "../src/engine/Math.js",
  "../src/engine/MechanicalRig.js",
  "../src/engine/Renderer.js",
  "../src/engine/STLLoader.js",
  "../src/game/BakuganOpeningAnimation.js",
  "../src/game/DragonoidMaterials.js",
  "../src/game/GameRenderer.js",
  "../src/game/InfinityDragonoidAssembly.js",
  "../src/game/InfinityDragonoidRig.js",
  "../src/models/Dragonoid.js"
];

async function diagnose(error) {
  showStartupError(error);
  const output = document.querySelector("#startup-error-message");
  const hint = document.querySelector("#startup-error-hint");
  if (hint) hint.textContent = "Checking individual JavaScript modules…";
  const failures = [];
  for (const path of modules) {
    try {
      await import(path + "?diagnostic=20261229-8");
    } catch (moduleError) {
      failures.push(path + "\\n" + (moduleError?.stack || moduleError?.message || String(moduleError)));
    }
  }
  if (output && failures.length) {
    output.textContent += "\\n\\nMODULE DIAGNOSTIC FAILURES:\\n" + failures.join("\\n\\n");
    if (hint) hint.textContent = "The failing module path is included above.";
  } else if (output) {
    output.textContent += "\\n\\nAll individual modules imported successfully. Original startup error: " + (error?.stack || error?.message || String(error));
    if (hint) hint.textContent = "Individual modules load; the error occurs during game initialization.";
  }
}

if (status) status.textContent = "STARTING ENGINE";
import("./game/BakuganOpenForm.js?build=20261231-openform-1").then(() => import("./game/Game.js?build=20261231-openform-1")).catch(diagnose);
window.addEventListener("error", event => {
  if (status && status.textContent !== "ENGINE ERROR") status.textContent = "ENGINE ERROR";
  const detail = event.error || new Error(event.message + "\\nFile: " + event.filename + "\\nLine: " + event.lineno + ", column: " + event.colno);
  diagnose(detail);
});
window.addEventListener("unhandledrejection", event => diagnose(event.reason));
