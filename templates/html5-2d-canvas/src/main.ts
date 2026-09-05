import {
  ProgressiveDisclosureUI,
  TimelineToolbar,
  AccessibleSlider
} from "@simharness/ui";
import { SimulationLoop } from "@simharness/core";
import { SVGPlot } from "@simharness/graph";

// Mount Progressive Disclosure UI
const app = document.getElementById("app");
if (!app) throw new Error("Missing #app element");

const ui = new ProgressiveDisclosureUI({
  container: app,
  onDrawerChange: (isOpen) => {
    console.log("Drawer open state:", isOpen);
  }
});

// Setup Canvas in Phenomenon Area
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

// Setup Chart in Layer 3 Drawer
const chartContainer = document.createElement("div");
ui.layer3Drawer.appendChild(chartContainer);
const plot = new SVGPlot({
  width: 320,
  height: 200,
  xLabel: "Time",
  xUnit: "s",
  yLabel: "Energy",
  yUnit: "J"
});
plot.addSeries("energy", "Total Energy", "#2563eb");
plot.mount(chartContainer);

// State
let time = 0;
let position = 0;
let velocity = 10;

// Simulation Loop
const loop = new SimulationLoop(
  (dt) => {
    time += dt;
    position += velocity * dt;
    plot.addPoint("energy", time, 0.5 * velocity * velocity);
  },
  () => {
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Draw reference line
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2 * window.devicePixelRatio;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.8);
    ctx.lineTo(w, h * 0.8);
    ctx.stroke();

    // Draw particle
    const px = (position % (w / window.devicePixelRatio)) * window.devicePixelRatio;
    ctx.fillStyle = "#2563eb";
    ctx.beginPath();
    ctx.arc(px, h * 0.8 - 15 * window.devicePixelRatio, 12 * window.devicePixelRatio, 0, Math.PI * 2);
    ctx.fill();
  }
);

// Layer 1 Immediate Controls
const timeline = new TimelineToolbar({
  onPlay: () => loop.start(),
  onPause: () => loop.stop(),
  onStep: () => loop.stepOnce(),
  onReset: () => {
    loop.reset();
    time = 0;
    position = 0;
    plot.clear();
  },
  onSpeedChange: (speed) => loop.setSpeed(speed)
});
ui.layer1Immediate.appendChild(timeline.element);

const speedSlider = new AccessibleSlider({
  id: "velocity-slider",
  label: "Initial Velocity",
  min: 1,
  max: 50,
  step: 1,
  defaultValue: 10,
  unit: "m/s",
  onChange: (val) => {
    velocity = val;
  }
});
ui.layer1Immediate.appendChild(speedSlider.element);
