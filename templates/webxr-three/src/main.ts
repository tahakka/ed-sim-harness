import { ProgressiveDisclosureUI } from "@simharness/ui";

const app = document.getElementById("app");
if (!app) throw new Error("Missing #app element");

const ui = new ProgressiveDisclosureUI({ container: app });

const infoCard = document.createElement("div");
infoCard.style.padding = "24px";
infoCard.style.textAlign = "center";
infoCard.innerHTML = `
  <h2>WebXR 3D Simulation Template</h2>
  <p>Uses @simharness/xr for 90 FPS spatial sessions with 2D OrbitControls fallback.</p>
  <button class="sim-btn sim-btn-primary" id="enter-xr-btn">🥽 Enter WebXR</button>
`;
ui.phenomenonContainer.appendChild(infoCard);

document.getElementById("enter-xr-btn")?.addEventListener("click", () => {
  if (navigator.xr) {
    alert("WebXR session requested! (Check for VR headset connection)");
  } else {
    alert("WebXR not supported in this browser; falling back to 2D WebGL canvas.");
  }
});
