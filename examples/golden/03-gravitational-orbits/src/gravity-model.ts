import { Vector3D, velocityVerlet3D, VerletState3D } from "@simharness/core";

export interface OrbitState {
  pos: Vector3D;
  vel: Vector3D;
  timeYears: number;
  kineticEnergy: number;
  potentialEnergy: number;
  totalEnergy: number;
  angularMomentum: Vector3D;
}

export class CelestialGravityModel {
  public GM: number; // 4 * pi^2 in AU^3 / yr^2 for 1 Solar Mass
  public state: OrbitState;
  public trajectoryHistory: Vector3D[] = [];

  constructor(r0_AU: number = 1.0, v0_kms: number = 29.78, M_sun: number = 1.0) {
    this.GM = 4 * Math.PI * Math.PI * M_sun;
    // 29.78 km/s corresponds to 2 * pi AU / year
    const v0_AU_per_yr = (v0_kms / 29.78) * (2 * Math.PI);

    const initialPos = new Vector3D(r0_AU, 0, 0);
    const initialVel = new Vector3D(0, v0_AU_per_yr, 0);

    this.state = this.calculateState(initialPos, initialVel, 0);
    this.trajectoryHistory = [initialPos.clone()];
  }

  private calculateState(pos: Vector3D, vel: Vector3D, time: number): OrbitState {
    const r = pos.mag();
    const vSq = vel.magSq();
    const ke = 0.5 * vSq;
    const pe = r === 0 ? 0 : -this.GM / r;
    const L = pos.cross(vel);

    return {
      pos,
      vel,
      timeYears: time,
      kineticEnergy: ke,
      potentialEnergy: pe,
      totalEnergy: ke + pe,
      angularMomentum: L
    };
  }

  getAcceleration(pos: Vector3D): Vector3D {
    const r = pos.mag();
    if (r === 0) return new Vector3D(0, 0, 0);
    const factor = -this.GM / (r * r * r);
    return pos.scale(factor);
  }

  step(dtYears: number): OrbitState {
    const currentAccel = this.getAcceleration(this.state.pos);

    const verletIn: VerletState3D = {
      pos: this.state.pos,
      vel: this.state.vel,
      accel: currentAccel
    };

    const verletOut = velocityVerlet3D(
      verletIn,
      dtYears,
      this.state.timeYears,
      (p) => this.getAcceleration(p)
    );

    const nextTime = this.state.timeYears + dtYears;
    this.state = this.calculateState(verletOut.pos, verletOut.vel, nextTime);

    this.trajectoryHistory.push(verletOut.pos.clone());
    if (this.trajectoryHistory.length > 500) {
      this.trajectoryHistory.shift();
    }

    return this.state;
  }

  // Analytical Kepler period calculation: T = a^(3/2) / sqrt(M)
  static getKeplerPeriod(semiMajorAxis_AU: number, M_sun: number = 1.0): number {
    return Math.pow(semiMajorAxis_AU, 1.5) / Math.sqrt(M_sun);
  }
}
