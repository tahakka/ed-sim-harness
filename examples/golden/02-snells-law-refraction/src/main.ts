import {
  ProgressiveDisclosureUI,
  AccessibleSlider,
  DirectManipulator
} from "@simharness/ui";
import { Vector2D } from "@simharness/core";
import { SVGPlot } from "@simharness/graph";
import { OpticsModel } from "./optics-model.js";

const app = document.getElementById("app");
if (!app) throw new Error("Missing #app element");

// 1. Progressive Disclosure UI
const ui = new ProgressiveDisclosureUI({ container: app });

// 2. SVG Root Viewport (>= 70% Area)
const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
svg.setAttribute("class", "sim-phenomenon-canvas");
svg.setAttribute("viewBox", "0 0 900 600");
ui.phenomenonContainer.appendChild(svg);

// State
let theta1Deg = 35;
let n1 = 1.0; // Medium 1 (Top)
let n2 = 1.5; // Medium 2 (Bottom)
const boundaryY = 300;
const originX = 450;

// SVG Visual Layers
const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
svg.appendChild(defs);

// Medium 1 Rect
const medium1Rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
medium1Rect.setAttribute("x", "0");
medium1Rect.setAttribute("y", "0");
medium1Rect.setAttribute("width", "900");
medium1Rect.setAttribute("height", `${boundaryY}`);
medium1Rect.setAttribute("fill", "#f8fafc");
svg.appendChild(medium1Rect);

// Medium 2 Rect
const medium2Rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
medium2Rect.setAttribute("x", "0");
medium2Rect.setAttribute("y", `${boundaryY}`);
medium2Rect.setAttribute("width", "900");
medium2Rect.setAttribute("height", `${600 - boundaryY}`);
medium2Rect.setAttribute("fill", "#e0f2fe");
svg.appendChild(medium2Rect);

// Interface Boundary
const boundaryLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
boundaryLine.setAttribute("x1", "0");
boundaryLine.setAttribute("y1", `${boundaryY}`);
boundaryLine.setAttribute("x2", "900");
boundaryLine.setAttribute("y2", `${boundaryY}`);
boundaryLine.setAttribute("stroke", "#38bdf8");
boundaryLine.setAttribute("stroke-width", "3");
svg.appendChild(boundaryLine);

// Normal Line (Dashed)
const normalLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
normalLine.setAttribute("x1", `${originX}`);
normalLine.setAttribute("y1", "40");
normalLine.setAttribute("x2", `${originX}`);
normalLine.setAttribute("y2", "560");
normalLine.setAttribute("stroke", "#94a3b8");
normalLine.setAttribute("stroke-width", "2");
normalLine.setAttribute("stroke-dasharray", "6,6");
svg.appendChild(normalLine);

// Light Rays
const incidentRay = document.createElementNS("http://www.w3.org/2000/svg", "line");
incidentRay.setAttribute("stroke", "#ef4444");
incidentRay.setAttribute("stroke-width", "3.5");
svg.appendChild(incidentRay);

const reflectedRay = document.createElementNS("http://www.w3.org/2000/svg", "line");
reflectedRay.setAttribute("stroke", "#ef4444");
reflectedRay.setAttribute("stroke-width", "3");
svg.appendChild(reflectedRay);

const refractedRay = document.createElementNS("http://www.w3.org/2000/svg", "line");
refractedRay.setAttribute("stroke", "#ef4444");
refractedRay.setAttribute("stroke-width", "3");
svg.appendChild(refractedRay);

// Laser Emitter Group & Draggable Handle
const laserGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
const laserBody = document.createElementNS("http://www.w3.org/2000/svg", "rect");
laserBody.setAttribute("width", "40");
laserBody.setAttribute("height", "20");
laserBody.setAttribute("rx", "4");
laserBody.setAttribute("fill", "#1e293b");
laserBody.setAttribute("cursor", "grab");

const laserKnob = document.createElementNS("http://www.w3.org/2000/svg", "circle");
laserKnob.setAttribute("r", "7");
laserKnob.setAttribute("fill", "#ef4444");
laserGroup.appendChild(laserBody);
laserGroup.appendChild(laserKnob);
svg.appendChild(laserGroup);

// TIR Status Badge
const tirBadge = document.createElementNS("http://www.w3.org/2000/svg", "text");
tirBadge.setAttribute("x", "450");
tirBadge.setAttribute("y", "260");
tirBadge.setAttribute("font-family", "system-ui, sans-serif");
tirBadge.setAttribute("font-size", "14");
tirBadge.setAttribute("font-weight", "bold");
tirBadge.setAttribute("fill", "#dc2626");
tirBadge.setAttribute("text-anchor", "middle");
svg.appendChild(tirBadge);

// 3. Real-time Fresnel Plot in Drawer
const chartCard = document.createElement("div");
chartCard.innerHTML = `<h3 style="margin: 0 0 10px 0; font-size: 14px;">Fresnel Reflection vs Angle (0°-90°)</h3>`;
const plotContainer = document.createElement("div");
chartCard.appendChild(plotContainer);
ui.layer3Drawer.appendChild(chartCard);

const plot = new SVGPlot({
  width: 320,
  height: 180,
  xLabel: "Incident Angle θ₁",
  xUnit: "°",
  yLabel: "Reflectance R",
  yUnit: ""
});
plot.addSeries("reflectance", "Reflectance (R)", "#dc2626");
plot.mount(plotContainer);

function updatePlot(): void {
  plot.clear();
  for (let deg = 0; deg < 90; deg += 2) {
    const res = OpticsModel.calculate(deg, n1, n2);
    plot.addPoint("reflectance", deg, res.reflectance);
  }
}

// 4. Update Simulation Visuals
function render(): void {
  const res = OpticsModel.calculate(theta1Deg, n1, n2);
  const rayLength = 260;

  // Incident ray calculation
  const rad1 = (theta1Deg * Math.PI) / 180;
  const laserX = originX - Math.sin(rad1) * rayLength;
  const laserY = boundaryY - Math.cos(rad1) * rayLength;

  incidentRay.setAttribute("x1", `${laserX}`);
  incidentRay.setAttribute("y1", `${laserY}`);
  incidentRay.setAttribute("x2", `${originX}`);
  incidentRay.setAttribute("y2", `${boundaryY}`);

  // Position Laser Emitter
  laserGroup.setAttribute("transform", `translate(${laserX - 20}, ${laserY - 10}) rotate(${theta1Deg} 20 10)`);

  // Reflected ray (Angle of reflection = theta1)
  const reflEndX = originX + Math.sin(rad1) * rayLength;
  const reflEndY = boundaryY - Math.cos(rad1) * rayLength;
  reflectedRay.setAttribute("x1", `${originX}`);
  reflectedRay.setAttribute("y1", `${boundaryY}`);
  reflectedRay.setAttribute("x2", `${reflEndX}`);
  reflectedRay.setAttribute("y2", `${reflEndY}`);
  reflectedRay.setAttribute("opacity", `${Math.max(0.08, res.reflectance)}`);

  // Refracted ray
  if (res.isTIR || res.theta2Deg === null) {
    refractedRay.setAttribute("opacity", "0");
    tirBadge.textContent = "⚡ TOTAL INTERNAL REFLECTION (TIR)";
  } else {
    const rad2 = (res.theta2Deg * Math.PI) / 180;
    const refrEndX = originX + Math.sin(rad2) * rayLength;
    const refrEndY = boundaryY + Math.cos(rad2) * rayLength;
    refractedRay.setAttribute("x1", `${originX}`);
    refractedRay.setAttribute("y1", `${boundaryY}`);
    refractedRay.setAttribute("x2", `${refrEndX}`);
    refractedRay.setAttribute("y2", `${refrEndY}`);
    refractedRay.setAttribute("opacity", `${Math.max(0.1, res.transmittance)}`);
    tirBadge.textContent = "";
  }
}

// Direct Manipulator on Laser Source
const manipulator = new DirectManipulator(svg);
manipulator.registerTarget({
  id: "laser",
  hitTest: (pt) => {
    const rad1 = (theta1Deg * Math.PI) / 180;
    const laserX = originX - Math.sin(rad1) * 260;
    const laserY = boundaryY - Math.cos(rad1) * 260;
    return pt.distanceTo(new Vector2D(laserX, laserY)) <= 35;
  },
  onDrag: (pt) => {
    const dx = originX - pt.x;
    const dy = boundaryY - pt.y;
    if (dy > 0) {
      const angle = Math.round((Math.atan2(dx, dy) * 180) / Math.PI);
      const clamped = Math.max(0, Math.min(89, angle));
      theta1Deg = clamped;
      angleSlider.setValue(clamped);
      render();
    }
  }
});

// Layer 1 Controls
const angleSlider = new AccessibleSlider({
  id: "angle-slider",
  label: "Incident Angle (θ₁)",
  min: 0,
  max: 89,
  step: 1,
  defaultValue: 35,
  unit: "°",
  onChange: (val) => {
    theta1Deg = val;
    render();
  }
});
ui.layer1Immediate.appendChild(angleSlider.element);

// Medium Selection Controls in Drawer
const mediaSelector = document.createElement("div");
mediaSelector.style.marginTop = "14px";
mediaSelector.innerHTML = `
  <label style="font-size: 12px; font-weight: bold;">Quick Media Configuration:</label>
  <div style="display: flex; gap: 8px; margin-top: 6px;">
    <button class="sim-btn sim-btn-secondary" id="btn-air-glass">Air → Glass</button>
    <button class="sim-btn sim-btn-secondary" id="btn-glass-air">Glass → Air (TIR)</button>
    <button class="sim-btn sim-btn-secondary" id="btn-water-air">Water → Air</button>
  </div>
`;
ui.layer3Drawer.appendChild(mediaSelector);

document.getElementById("btn-air-glass")?.addEventListener("click", () => {
  n1 = 1.0;
  n2 = 1.5;
  medium1Rect.setAttribute("fill", "#f8fafc");
  medium2Rect.setAttribute("fill", "#e0f2fe");
  updatePlot();
  render();
});

document.getElementById("btn-glass-air")?.addEventListener("click", () => {
  n1 = 1.5;
  n2 = 1.0;
  medium1Rect.setAttribute("fill", "#e0f2fe");
  medium2Rect.setAttribute("fill", "#f8fafc");
  updatePlot();
  render();
});

document.getElementById("btn-water-air")?.addEventListener("click", () => {
  n1 = 1.333;
  n2 = 1.0;
  medium1Rect.setAttribute("fill", "#dbeafe");
  medium2Rect.setAttribute("fill", "#f8fafc");
  updatePlot();
  render();
});

updatePlot();
render();
