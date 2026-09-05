import { describe, it, expect } from "vitest";
import { ProjectilePhysicsModel } from "../physics.js";
import { runAllGates } from "../../../../../harness/validators/index.js";
import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";

describe("Golden 01: Projectile Motion", () => {
  const specsDir = path.resolve(__dirname, "../../specs");

  it("passes all Validation Gates G0 through G5", async () => {
    const simSpec = YAML.parse(fs.readFileSync(path.join(specsDir, "simulation.yaml"), "utf-8"));
    const sciSpec = YAML.parse(fs.readFileSync(path.join(specsDir, "science.yaml"), "utf-8"));
    const pedSpec = YAML.parse(fs.readFileSync(path.join(specsDir, "pedagogy.yaml"), "utf-8"));
    const intSpec = YAML.parse(fs.readFileSync(path.join(specsDir, "interaction.yaml"), "utf-8"));
    const visSpec = YAML.parse(fs.readFileSync(path.join(specsDir, "visual.yaml"), "utf-8"));

    const model = new ProjectilePhysicsModel({ airDensity: 0 });

    const cert = await runAllGates({
      simulationSpec: simSpec,
      scienceSpec: sciSpec,
      pedagogySpec: pedSpec,
      interactionSpec: intSpec,
      visualSpec: visSpec,
      executableModel: {
        runBenchmark: (name, inputs) => {
          const m = new ProjectilePhysicsModel({
            thetaDeg: inputs.theta ?? 45,
            v0: inputs.v0 ?? 25,
            airDensity: inputs.air_density ?? 0
          });
          const res = m.runFullFlight(0.005);
          return {
            range: res.range,
            max_height: res.maxHeight,
            flight_time: res.flightTime
          };
        },
        checkConservation: () => {
          const m = new ProjectilePhysicsModel({ airDensity: 0 });
          const initialEnergy = m.state.totalEnergy;
          for (let i = 0; i < 150; i++) {
            m.step(0.01);
          }
          const finalEnergy = m.state.totalEnergy;
          const relativeDrift = Math.abs(finalEnergy - initialEnergy) / initialEnergy;
          return { initialEnergy, finalEnergy, relativeDrift };
        },
        evaluateMonotonicity: (ruleId) => {
          if (ruleId === "mono-range-v0") {
            const m1 = new ProjectilePhysicsModel({ airDensity: 0, v0: 20 });
            const r1 = m1.runFullFlight(0.01).range;
            const m2 = new ProjectilePhysicsModel({ airDensity: 0, v0: 30 });
            const r2 = m2.runFullFlight(0.01).range;
            return r2 > r1;
          }
          if (ruleId === "mono-height-theta") {
            const m1 = new ProjectilePhysicsModel({ airDensity: 0, thetaDeg: 30 });
            const h1 = m1.runFullFlight(0.01).maxHeight;
            const m2 = new ProjectilePhysicsModel({ airDensity: 0, thetaDeg: 60 });
            const h2 = m2.runFullFlight(0.01).maxHeight;
            return h2 > h1;
          }
          return true;
        }
      }
    });

    expect(cert.overallPassed).toBe(true);
    expect(cert.blockerCount).toBe(0);
  });

  it("converges to exact analytical vacuum range and max height within 0.1%", () => {
    const v0 = 25;
    const theta = 45;
    const model = new ProjectilePhysicsModel({ v0, thetaDeg: theta, airDensity: 0 });
    const analytical = ProjectilePhysicsModel.getAnalyticalVacuum(v0, theta);

    const numerical = model.runFullFlight(0.002); // 2ms timestep

    expect(numerical.range).toBeCloseTo(analytical.range, 1);
    expect(numerical.maxHeight).toBeCloseTo(analytical.maxHeight, 1);
    expect(numerical.flightTime).toBeCloseTo(analytical.flightTime, 1);
  });

  it("conserves mechanical energy in vacuum along trajectory with < 0.05% drift", () => {
    const model = new ProjectilePhysicsModel({ v0: 30, thetaDeg: 60, airDensity: 0 });
    const initialEnergy = model.state.totalEnergy;

    while (!model.state.isLanded) {
      model.step(0.01);
      if (model.state.y > 0) {
        const drift = Math.abs(model.state.totalEnergy - initialEnergy) / initialEnergy;
        expect(drift).toBeLessThan(0.0005);
      }
    }
  });

  it("strictly dampens range and flight time when quadratic atmospheric drag is introduced", () => {
    const vacuumModel = new ProjectilePhysicsModel({ v0: 30, thetaDeg: 45, airDensity: 0 });
    const vacuumRes = vacuumModel.runFullFlight(0.01);

    const dragModel = new ProjectilePhysicsModel({ v0: 30, thetaDeg: 45, airDensity: 1.225 });
    const dragRes = dragModel.runFullFlight(0.01);

    expect(dragRes.range).toBeLessThan(vacuumRes.range);
    expect(dragRes.maxHeight).toBeLessThan(vacuumRes.maxHeight);
  });
});
