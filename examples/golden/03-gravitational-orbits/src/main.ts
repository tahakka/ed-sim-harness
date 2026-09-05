import {
  ProgressiveDisclosureUI,
  TimelineToolbar,
  AccessibleSlider
} from "@simharness/ui";
import { SimulationLoop } from "@simharness/core";
import { SVGPlot } from "@simharness/graph";
import { XRSessionManager, XRProfiler } from "@simharness/xr";
import { CelestialGravityModel } from "./gravity-model.js";

const app = document.getElementById("app");
if (!app) throw new Error("Missing #app element");

// 1. Progressive Disclosure UI (Enforcing >= 70% Phenomenon Viewport)
const ui = new ProgressiveDisclosureUI({ container: app });

// 2. 3D Canvas
const canvas = document.createElement("canvas");
canvas.className = "sim-phenomenon-canvas";
ui.phenomenonContainer.appendChild(canvas);
const ctx = canvas.getContext("2d");

function resizeCanvas(): void {
  const rect = ui.phenomenonContainer.getBoundingClientRect();
  canvas.width = rect.width * window.devicePixelRatio;
  canvas.height = rect.height * window.devicePixelRatio;
  canvas.style.width = `${rect.width}px`;
  canvas.style.height = `${rect.height}px`;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// 3. XR Session Manager & Profiler
const xrManager = new XRSessionManager();
const xrProfiler = new XRProfiler(true);

// 4. Celestial Model
let initialRadiusAU = 1.0;
let initialSpeedKms = 29.78;
let starMass = 1.0;
let model = new CelestialGravityModel(initialRadiusAU, initialSpeedKms, starMass);

// 5. Drawer Charts & Parameters
const chartWrapper = document.createElement("div");
chartWrapper.innerHTML = `<h3 style="margin: 0 0 10px 0; font-size: 14px;">Orbital Specific Mechanical Energy</h3>`;
const plotContainer = document.createElement("div");
chartWrapper.appendChild(plotContainer);
ui.layer3Drawer.appendChild(chartWrapper);

const energyPlot = new SVGPlot({
  width: 320,
  height: 180,
  xLabel: "Time",
  xUnit: "yr",
  yLabel: "Energy",
  yUnit: "AU²/yr²"
});
energyPlot.addSeries("total", "Total Energy", "#059669");
energyPlot.addSeries("ke", "Kinetic Energy", "#2563eb");
energyPlot.addSeries("pe", "Potential Energy", "#d97706");
energyPlot.mount(plotContainer);

const drawerControls = document.createElement("div");
drawerControls.style.display = "flex";
drawerControls.style.flexDirection = "column";
drawerControls.style.gap = "12px";
drawerControls.style.marginTop = "16px";

const starMassSlider = new AccessibleSlider({
  id: "star-mass",
  label: "Central Star Mass",
  min: 0.2,
  max: 3.0,
  step: 0.1,
  defaultValue: 1.0,
  unit: "M_sun",
  onChange: (val) => {
    starMass = val;
    model = new CelestialGravityModel(initialRadiusAU, initialSpeedKms, starMass);
    energyPlot.clear();
  }
});
drawerControls.appendChild(starMassSlider.element);

ui.layer3Drawer.appendChild(drawerControls);

// 6. 3D Perspective Projection (AU -> Screen)
function project3D(x: number, y: number, z: number): { sx: number; sy: number; scale: number } {
  const dpr = window.devicePixelRatio;
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  // Simple camera rotation and perspective
  const pitch = 0.55; // Angle of view
  const rotY = y * Math.cos(pitch) - z * Math.sin(pitch);
  const rotZ = y * Math.sin(pitch) + z * Math.cos(pitch);

  const fovDist = 3.5;
  const depth = fovDist + rotZ;
  const scale = (canvas.height * 0.35) / Math.max(0.1, depth);

  const sx = cx + x * scale;
  const sy = cy - rotY * scale;

  return { sx, sy, scale: scale / dpr };
}

// 7. Simulation Loop
const loop = new SimulationLoop(
  (dt) => {
    const dtYears = (dt / 10.0); // 1 second real time = 0.1 year orbital time
    model.step(dtYears);
    energyPlot.addPoint("total", model.state.timeYears, model.state.totalEnergy);
    energyPlot.addPoint("ke", model.state.timeYears, model.state.kineticEnergy);
    energyPlot.addPoint("pe", model.state.timeYears, model.state.potentialEnergy);
  },
  () => {
    if (!ctx) return;
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    xrProfiler.beginFrame(now);

    const w = canvas.width;
    const h = canvas.height;
    const dpr = window.devicePixelRatio;

    // Clear dark space background
    ctx.fillStyle = "#050811";
    ctx.fillRect(0, 0, w, h);

    // Reference Orbital Plane Grid
    ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
    ctx.lineWidth = 1 * dpr;
    for (let r = 0.5; r <= 2.5; r += 0.5) {
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2; a += 0.1) {
        const px = r * Math.cos(a);
        const py = r * Math.sin(a);
        const { sx, sy } = project3D(px, py, 0);
        if (a === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.stroke();
    }

    // Central Star (Sun)
    const { sx: sunX, sy: sunY } = project3D(0, 0, 0);
    const sunGrad = ctx.createRadialGradient(sunX, sunY, 4 * dpr, sunX, sunY, 26 * dpr);
    sunGrad.addColorStop(0, "#fbbf24");
    sunGrad.addColorStop(0.4, "#f59e0b");
    sunGrad.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 26 * dpr, 0, Math.PI * 2);
    ctx.fill();

    // Planet Orbit Trail
    if (model.trajectoryHistory.length > 1) {
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2 * dpr;
      ctx.beginPath();
      for (let i = 0; i < model.trajectoryHistory.length; i++) {
        const pt = model.trajectoryHistory[i];
        if (pt) {
          const { sx, sy } = project3D(pt.x, pt.y, pt.z);
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
      }
      ctx.stroke();
    }

    // Orbiting Planet
    const { sx: px, sy: py } = project3D(model.state.pos.x, model.state.pos.y, model.state.pos.z);
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(px, py, 7 * dpr, 0, Math.PI * 2);
    ctx.fill();

    // HUD / FPS readout (in Teacher mode or dev)
    const metrics = xrProfiler.getMetrics(12, 1200);
    ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
    ctx.font = `${11 * dpr}px monospace`;
    ctx.fillText(`Target: 90 FPS WebXR | Render: ${metrics.fps.toFixed(0)} FPS | Time: ${model.state.timeYears.toFixed(2)} yr`, 20 * dpr, 30 * dpr);
  }
);

// 7. Layer 1 Timeline & Immediate Controls
const timeline = new TimelineToolbar({
  onPlay: () => loop.start(),
  onPause: () => loop.stop(),
  onStep: () => loop.stepOnce(),
  onReset: () => {
    loop.reset();
    model = new CelestialGravityModel(initialRadiusAU, initialSpeedKms, starMass);
    energyPlot.clear();
  },
  onSpeedChange: (speed) => loop.setSpeed(speed)
});
ui.layer1Immediate.appendChild(timeline.element);

const speedSlider = new AccessibleSlider({
  id: "v0-slider",
  label: "Orbital Speed",
  min: 15,
  max: 45,
  step: 0.5,
  defaultValue: 29.78,
  unit: "km/s",
  onChange: (val) => {
    initialSpeedKms = val;
    model = new CelestialGravityModel(initialRadiusAU, initialSpeedKms, starMass);
    energyPlot.clear();
  }
});
ui.layer1Immediate.appendChild(speedSlider.element);

// WebXR button
const xrButton = document.createElement("button");
xrButton.className = "sim-btn sim-btn-primary";
xrButton.innerHTML = "🥽 WebXR (90 FPS)";
xrButton.addEventListener("click", async () => {
  const supported = await xrManager.checkXRSupport();
  if (supported) {
    alert("Starting WebXR Immersive 90 FPS Session! Connect headset.");
  } else {
    alert("WebXR headset not detected; continuing in high-performance 2D orbit controls mode.");
  }
});
ui.layer1Immediate.appendChild(xrButton);
