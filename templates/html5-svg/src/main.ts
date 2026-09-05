import { ProgressiveDisclosureUI, DirectManipulator, AccessibleSlider } from "@simharness/ui";
import { Vector2D } from "@simharness/core";

const app = document.getElementById("app");
if (!app) throw new Error("Missing #app element");

const ui = new ProgressiveDisclosureUI({ container: app });

// SVG Root in Phenomenon Viewport
const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
svg.setAttribute("class", "sim-phenomenon-canvas");
svg.setAttribute("viewBox", "0 0 800 500");
ui.phenomenonContainer.appendChild(svg);

// Ray source handle (draggable)
const handleGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
const handleCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
handleCircle.setAttribute("cx", "150");
handleCircle.setAttribute("cy", "250");
handleCircle.setAttribute("r", "14");
handleCircle.setAttribute("fill", "#2563eb");
handleCircle.setAttribute("cursor", "grab");
handleGroup.appendChild(handleCircle);

// Ray line
const rayLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
rayLine.setAttribute("x1", "150");
rayLine.setAttribute("y1", "250");
rayLine.setAttribute("x2", "650");
rayLine.setAttribute("y2", "250");
rayLine.setAttribute("stroke", "#ef4444");
rayLine.setAttribute("stroke-width", "3");
rayLine.setAttribute("stroke-dasharray", "4");

svg.appendChild(rayLine);
svg.appendChild(handleGroup);

let handlePos = new Vector2D(150, 250);

function updateRay(): void {
  handleCircle.setAttribute("cx", handlePos.x.toString());
  handleCircle.setAttribute("cy", handlePos.y.toString());
  rayLine.setAttribute("x1", handlePos.x.toString());
  rayLine.setAttribute("y1", handlePos.y.toString());
}

// Setup Direct Manipulator
const manipulator = new DirectManipulator(svg);
manipulator.registerTarget({
  id: "laser-handle",
  hitTest: (pt) => pt.distanceTo(handlePos) <= 24,
  onDrag: (_pt, delta) => {
    handlePos = handlePos.add(delta);
    updateRay();
  }
});

// Layer 1 Slider
const angleSlider = new AccessibleSlider({
  id: "laser-y",
  label: "Laser Height",
  min: 50,
  max: 450,
  step: 5,
  defaultValue: 250,
  unit: "px",
  onChange: (val) => {
    handlePos.y = val;
    updateRay();
  }
});
ui.layer1Immediate.appendChild(angleSlider.element);
