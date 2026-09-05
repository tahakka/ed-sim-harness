import { describe, it, expect } from "vitest";
import { SVGPlot } from "../svg-plot.js";

describe("@simharness/graph", () => {
  it("renders SVG markup with points and bounds accurately", () => {
    const plot = new SVGPlot({
      width: 500,
      height: 300,
      xLabel: "Time",
      xUnit: "s",
      yLabel: "Energy",
      yUnit: "J"
    });

    plot.addSeries("ke", "Kinetic Energy", "#2563eb");
    plot.addPoint("ke", 0, 100);
    plot.addPoint("ke", 1, 80);
    plot.addPoint("ke", 2, 40);

    const bounds = plot.getBounds();
    expect(bounds.minX).toBe(0);
    expect(bounds.maxX).toBe(2);
    expect(bounds.maxY).toBeGreaterThanOrEqual(100);

    const svgString = plot.renderSVGString();
    expect(svgString).toContain("<svg");
    expect(svgString).toContain('stroke="#2563eb"');
    expect(svgString).toContain("Time (s)");
    expect(svgString).toContain("Energy (J)");
  });
});
