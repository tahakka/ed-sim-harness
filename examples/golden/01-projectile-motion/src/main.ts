import {
  ProgressiveDisclosureUI,
  TimelineToolbar,
  AccessibleSlider,
  DirectManipulator
} from "@simharness/ui";
import { SimulationLoop, Vector2D } from "@simharness/core";
import { SVGPlot } from "@simharness/graph";
import { ProjectilePhysicsModel } from "./physics.js";

const app = document.getElementById("app");
if (!app) throw new Error("Missing #app element");

// 1. Initialize Progressive Disclosure UI (Enforcing >= 70% Phenomenon)
const ui = new ProgressiveDisclosureUI({ container: app });

// 2. Setup Canvas
const canvas = document.createElement("canvas");
canvas.className = "sim-phenomenon-canvas";
ui.phenomenonContainer.appendChild(canvas);
const ctx = canvas.getContext("2d");

// 3. Physics Model
const physics = new ProjectilePhysicsModel({
  thetaDeg: 45,
  v0: 25,
  mass: 2.0,
  airDensity: 1.225,
  cd: 0.47
});

// Coordinate transform parameters (Meters -> Screen Pixels)
const originPadding = { left: 80, bottom: 80 };
let scalePixelsPerMeter = 9.0; // Dynamic scale

function resizeCanvas(): void {
  const rect = ui.phenomenonContainer.getBoundingClientRect();
  canvas.width = rect.width * window.devicePixelRatio;
  canvas.height = rect.height * window.devicePixelRatio;
  canvas.style.width = `${rect.width}px`;
  canvas.style.height = `${rect.height}px`;
  scalePixelsPerMeter = Math.max(5.0, (rect.width - originPadding.left * 2) / 80.0);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function worldToScreen(wx: number, wy: number): { sx: number; sy: number } {
  const dpr = window.devicePixelRatio;
  const sx = (originPadding.left + wx * scalePixelsPerMeter) * dpr;
  const sy = canvas.height - (originPadding.bottom + wy * scalePixelsPerMeter) * dpr;
  return { sx, sy };
}

// 4. Setup Real-time Energy Chart in Layer 3 Drawer
const chartWrapper = document.createElement("div");
chartWrapper.innerHTML = `<h3 style="margin: 0 0 12px 0; font-size: 14px;">Mechanical Energy Breakdown</h3>`;
const plotContainer = document.createElement("div");
chartWrapper.appendChild(plotContainer);
ui.layer3Drawer.appendChild(chartWrapper);

const energyPlot = new SVGPlot({
  width: 320,
  height: 180,
  xLabel: "Time",
  xUnit: "s",
  yLabel: "Energy",
  yUnit: "J"
});
energyPlot.addSeries("total", "Total Energy", "#059669");
energyPlot.addSeries("ke", "Kinetic Energy", "#2563eb");
energyPlot.addSeries("pe", "Potential Energy", "#d97706");
energyPlot.mount(plotContainer);

// Secondary Parameters in Drawer
const drawerControls = document.createElement("div");
drawerControls.style.display = "flex";
drawerControls.style.flexDirection = "column";
drawerControls.style.gap = "12px";
drawerControls.style.marginTop = "16px";

const airDensitySlider = new AccessibleSlider({
  id: "air-density",
  label: "Air Density (0 = Vacuum)",
  min: 0.0,
  max: 2.5,
  step: 0.1,
  defaultValue: 1.225,
  unit: "kg/m³",
  onChange: (val) => {
    physics.params.airDensity = val;
  }
});
drawerControls.appendChild(airDensitySlider.element);

const massSlider = new AccessibleSlider({
  id: "mass-slider",
  label: "Projectile Mass",
  min: 0.2,
  max: 10.0,
  step: 0.2,
  defaultValue: 2.0,
  unit: "kg",
  onChange: (val) => {
    physics.params.mass = val;
  }
});
drawerControls.appendChild(massSlider.element);

ui.layer3Drawer.appendChild(drawerControls);

// 5. Simulation Loop
const loop = new SimulationLoop(
  (dt) => {
    if (!physics.state.isLanded) {
      physics.step(dt);
      energyPlot.addPoint("total", physics.state.time, physics.state.totalEnergy);
      energyPlot.addPoint("ke", physics.state.time, physics.state.kineticEnergy);
      energyPlot.addPoint("pe", physics.state.time, physics.state.potentialEnergy);
    }
  },
  () => {
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const dpr = window.devicePixelRatio;

    ctx.clearRect(0, 0, w, h);

    // Ground line
    const groundY = h - originPadding.bottom * dpr;
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2 * dpr;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(w, groundY);
    ctx.stroke();

    // Ground distance tick marks every 10m
    ctx.fillStyle = "#64748b";
    ctx.font = `${11 * dpr}px monospace`;
    for (let m = 0; m <= 100; m += 10) {
      const { sx } = worldToScreen(m, 0);
      if (sx > w) break;
      ctx.fillRect(sx - 1 * dpr, groundY, 2 * dpr, 6 * dpr);
      ctx.fillText(`${m}m`, sx - 10 * dpr, groundY + 18 * dpr);
    }

    // Trajectory trail
    if (physics.trajectoryHistory.length > 1) {
      ctx.strokeStyle = physics.params.airDensity > 0 ? "#dc2626" : "#2563eb";
      ctx.lineWidth = 2.5 * dpr;
      ctx.beginPath();
      for (let i = 0; i < physics.trajectoryHistory.length; i++) {
        const pt = physics.trajectoryHistory[i];
        if (pt) {
          const { sx, sy } = worldToScreen(pt.x, pt.y);
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
      }
      ctx.stroke();
    }

    // Cannon Base & Barrel
    const { sx: cannonX, sy: cannonY } = worldToScreen(0, 0);
    const rad = (physics.params.thetaDeg * Math.PI) / 180;
    const barrelLength = 32 * dpr;
    const barrelEndX = cannonX + Math.cos(rad) * barrelLength;
    const barrelEndY = cannonY - Math.sin(rad) * barrelLength;

    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 8 * dpr;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cannonX, cannonY);
    ctx.lineTo(barrelEndX, barrelEndY);
    ctx.stroke();

    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(cannonX, cannonY, 14 * dpr, 0, Math.PI * 2);
    ctx.fill();

    // Projectile
    const { sx: projX, sy: projY } = worldToScreen(physics.state.x, physics.state.y);
    ctx.fillStyle = "#2563eb";
    ctx.beginPath();
    ctx.arc(projX, projY, 8 * dpr, 0, Math.PI * 2);
    ctx.fill();

    // Velocity Vector Arrow (Visual representation fidelity check)
    if (!physics.state.isLanded && physics.state.time > 0) {
      const vScale = 1.5 * dpr; // 1.5px per m/s
      const arrowEndX = projX + physics.state.vx * vScale;
      const arrowEndY = projY - physics.state.vy * vScale;

      ctx.strokeStyle = "#059669";
      ctx.lineWidth = 2 * dpr;
      ctx.beginPath();
      ctx.moveTo(projX, projY);
      ctx.lineTo(arrowEndX, arrowEndY);
      ctx.stroke();
    }
  }
);

// 6. Direct Manipulation Cannon Barrel Aiming
const manipulator = new DirectManipulator(canvas);
manipulator.registerTarget({
  id: "cannon-aim",
  hitTest: (pt) => {
    const dpr = window.devicePixelRatio;
    const cannonScreenX = originPadding.left;
    const cannonScreenY = canvas.height / dpr - originPadding.bottom;
    return pt.distanceTo(new Vector2D(cannonScreenX, cannonScreenY)) <= 70;
  },
  onDrag: (pt) => {
    const dpr = window.devicePixelRatio;
    const cannonScreenX = originPadding.left;
    const cannonScreenY = canvas.height / dpr - originPadding.bottom;
    const dx = pt.x - cannonScreenX;
    const dy = cannonScreenY - pt.y; // Invert Y
    if (dx > 0 && dy > 0) {
      const angleDeg = Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
      const clamped = Math.max(5, Math.min(85, angleDeg));
      physics.params.thetaDeg = clamped;
      angleSlider.setValue(clamped);
      physics.reset();
      energyPlot.clear();
    }
  }
});

// 7. Layer 1 Immediate Controls
const timeline = new TimelineToolbar({
  onPlay: () => loop.start(),
  onPause: () => loop.stop(),
  onStep: () => loop.stepOnce(),
  onReset: () => {
    loop.reset();
    physics.reset();
    energyPlot.clear();
  },
  onSpeedChange: (speed) => loop.setSpeed(speed)
});
ui.layer1Immediate.appendChild(timeline.element);

const angleSlider = new AccessibleSlider({
  id: "angle-slider",
  label: "Launch Angle",
  min: 5,
  max: 85,
  step: 1,
  defaultValue: 45,
  unit: "°",
  onChange: (val) => {
    physics.params.thetaDeg = val;
    physics.reset();
    energyPlot.clear();
  }
});
ui.layer1Immediate.appendChild(angleSlider.element);

const speedSlider = new AccessibleSlider({
  id: "v0-slider",
  label: "Muzzle Speed",
  min: 5,
  max: 60,
  step: 1,
  defaultValue: 25,
  unit: "m/s",
  onChange: (val) => {
    physics.params.v0 = val;
    physics.reset();
    energyPlot.clear();
  }
});
ui.layer1Immediate.appendChild(speedSlider.element);
