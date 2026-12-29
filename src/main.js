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
    panel.style.cssText = "position:absolute;z-index:20;left:16px;right:16px;top:42%;padding:18px;border:1px solid #e66a56;border-radius:12px;background:#101a22;color:#fff;font:14px/1.5 system-ui;overflow-wrap:anywhere;box-shadow:0 12px 40px #000b";
    app.append(panel);
  }
  panel.innerHTML = "<strong>BAKUGAN ENGINE COULD NOT START</strong><p id='startup-error-message'></p><small>Send this error message so the startup failure can be fixed.</small>";
  const detail = error instanceof Error && error.stack ? error.stack : message;
  panel.querySelector("#startup-error-message").textContent = detail;
  console.error("BAKUGAN ENGINE startup failure:", error);
}

if (status) status.textContent = "STARTING ENGINE";
import("./game/Game.js").catch(showStartupError);
window.addEventListener("error", event => {
  if (status && status.textContent !== "ENGINE ERROR") status.textContent = "ENGINE ERROR";
  const detail = event.error?.stack || `${event.message}\\nFile: ${event.filename}\\nLine: ${event.lineno}, column: ${event.colno}`;
  showStartupError(detail);
  console.error("BAKUGAN ENGINE runtime error:", event.error || event.message);
});
window.addEventListener("unhandledrejection", event => {
  showStartupError(event.reason);
});
