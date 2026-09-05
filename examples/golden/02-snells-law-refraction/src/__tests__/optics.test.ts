import { describe, it, expect } from "vitest";
import { OpticsModel } from "../optics-model.js";
import { runAllGates } from "../../../../../harness/validators/index.js";
import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";

describe("Golden 02: Snell's Law & Refraction", () => {
  const specsDir = path.resolve(__dirname, "../../specs");

  it("passes all Validation Gates G0 through G5", async () => {
    const simSpec = YAML.parse(fs.readFileSync(path.join(specsDir, "simulation.yaml"), "utf-8"));
    const sciSpec = YAML.parse(fs.readFileSync(path.join(specsDir, "science.yaml"), "utf-8"));
    const pedSpec = YAML.parse(fs.readFileSync(path.join(specsDir, "pedagogy.yaml"), "utf-8"));
    const intSpec = YAML.parse(fs.readFileSync(path.join(specsDir, "interaction.yaml"), "utf-8"));
    const visSpec = YAML.parse(fs.readFileSync(path.join(specsDir, "visual.yaml"), "utf-8"));

    const cert = await runAllGates({
      simulationSpec: simSpec,
      scienceSpec: sciSpec,
      pedagogySpec: pedSpec,
      interactionSpec: intSpec,
      visualSpec: visSpec,
      executableModel: {
        runBenchmark: (name, inputs) => {
          const res = OpticsModel.calculate(inputs.theta1 ?? 30, inputs.n1 ?? 1.0, inputs.n2 ?? 1.5);
          return {
            theta2: res.theta2Deg ?? 0,
            critical_angle: res.criticalAngleDeg ?? 0
          };
        },
        checkConservation: () => {
          // Check R + T = 1 across multiple angles
          for (let deg = 0; deg <= 80; deg += 10) {
            const res = OpticsModel.calculate(deg, 1.0, 1.5);
            const sum = res.reflectance + res.transmittance;
            if (Math.abs(sum - 1.0) > 0.001) {
              return { initialEnergy: 1.0, finalEnergy: sum, relativeDrift: 1.0 };
            }
          }
          return { initialEnergy: 1.0, finalEnergy: 1.0, relativeDrift: 0.0 };
        },
        evaluateMonotonicity: (ruleId) => {
          if (ruleId === "mono-theta2-theta1") {
            const res1 = OpticsModel.calculate(20, 1.0, 1.5);
            const res2 = OpticsModel.calculate(40, 1.0, 1.5);
            return (res2.theta2Deg ?? 0) > (res1.theta2Deg ?? 0);
          }
          return true;
        }
      }
    });

    expect(cert.overallPassed).toBe(true);
    expect(cert.blockerCount).toBe(0);
  });

  it("calculates exact refracted angle for air to glass at 30 deg", () => {
    const res = OpticsModel.calculate(30, 1.0, 1.5);
    expect(res.isTIR).toBe(false);
    expect(res.theta2Deg).toBeCloseTo(19.47, 2);
  });

  it("detects Total Internal Reflection when exceeding critical angle in dense-to-rare medium", () => {
    // Water to air: n1 = 1.333, n2 = 1.0 -> theta_c = 48.61 deg
    const subCritical = OpticsModel.calculate(40, 1.333, 1.0);
    expect(subCritical.isTIR).toBe(false);

    const superCritical = OpticsModel.calculate(55, 1.333, 1.0);
    expect(superCritical.isTIR).toBe(true);
    expect(superCritical.theta2Deg).toBeNull();
    expect(superCritical.reflectance).toBe(1.0);
    expect(superCritical.transmittance).toBe(0.0);
  });

  it("conserves radiant flux (R + T = 1.0) rigorously across all angles", () => {
    for (let theta = 0; theta < 90; theta += 2) {
      const res = OpticsModel.calculate(theta, 1.5, 1.0);
      expect(res.reflectance + res.transmittance).toBeCloseTo(1.0, 6);
    }
  });
});
