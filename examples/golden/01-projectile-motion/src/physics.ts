import { rk4Step } from "@simharness/core";

export interface ProjectileParams {
  thetaDeg: number;
  v0: number;
  mass: number;
  airDensity: number; // 0 for vacuum, 1.225 for air
  cd: number;         // 0.47 for sphere
  radius: number;     // 0.1m
  g: number;          // 9.81 m/s^2
}

export interface ProjectileState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  time: number;
  kineticEnergy: number;
  potentialEnergy: number;
  totalEnergy: number;
  isLanded: boolean;
}

export class ProjectilePhysicsModel {
  public params: ProjectileParams;
  public state: ProjectileState;
  public trajectoryHistory: { x: number; y: number }[] = [];

  constructor(params?: Partial<ProjectileParams>) {
    this.params = {
      thetaDeg: 45,
      v0: 25,
      mass: 2.0,
      airDensity: 1.225,
      cd: 0.47,
      radius: 0.1,
      g: 9.81,
      ...params
    };
    this.state = this.getInitialState();
  }

  getInitialState(): ProjectileState {
    const rad = (this.params.thetaDeg * Math.PI) / 180;
    const vx = this.params.v0 * Math.cos(rad);
    const vy = this.params.v0 * Math.sin(rad);
    const ke = 0.5 * this.params.mass * (vx * vx + vy * vy);
    const pe = 0;

    return {
      x: 0,
      y: 0,
      vx,
      vy,
      time: 0,
      kineticEnergy: ke,
      potentialEnergy: pe,
      totalEnergy: ke + pe,
      isLanded: false
    };
  }

  reset(): void {
    this.state = this.getInitialState();
    this.trajectoryHistory = [{ x: 0, y: 0 }];
  }

  step(dt: number): ProjectileState {
    if (this.state.isLanded) return this.state;

    const area = Math.PI * this.params.radius * this.params.radius;
    const dragConst = 0.5 * this.params.airDensity * this.params.cd * area;
    const mass = this.params.mass;
    const g = this.params.g;

    const derivative = (_t: number, y: readonly number[]): number[] => {
      const _x = y[0] ?? 0;
      const _y = y[1] ?? 0;
      const vx = y[2] ?? 0;
      const vy = y[3] ?? 0;

      const v = Math.hypot(vx, vy);
      const ax = v === 0 ? 0 : (-dragConst * v * vx) / mass;
      const ay = v === 0 ? -g : -g - (dragConst * v * vy) / mass;

      return [vx, vy, ax, ay];
    };

    const currentY = [this.state.x, this.state.y, this.state.vx, this.state.vy];
    const nextY = rk4Step(this.state.time, currentY, dt, derivative);

    let nextX = nextY[0] ?? 0;
    let nextYPos = nextY[1] ?? 0;
    let nextVx = nextY[2] ?? 0;
    let nextVy = nextY[3] ?? 0;
    let landed = false;

    // Ground impact check
    if (nextYPos <= 0 && this.state.time > 0) {
      // Linear interpolation to exact ground intersection
      const fraction = (0 - this.state.y) / (nextYPos - this.state.y);
      nextX = this.state.x + (nextX - this.state.x) * fraction;
      nextYPos = 0;
      nextVx = 0;
      nextVy = 0;
      landed = true;
    }

    const nextTime = this.state.time + dt;
    const vSq = nextVx * nextVx + nextVy * nextVy;
    const ke = 0.5 * mass * vSq;
    const pe = mass * g * Math.max(0, nextYPos);

    this.state = {
      x: nextX,
      y: nextYPos,
      vx: nextVx,
      vy: nextVy,
      time: nextTime,
      kineticEnergy: ke,
      potentialEnergy: pe,
      totalEnergy: ke + pe,
      isLanded: landed
    };

    this.trajectoryHistory.push({ x: nextX, y: nextYPos });
    return this.state;
  }

  // Analytical vacuum benchmarks
  static getAnalyticalVacuum(v0: number, thetaDeg: number, g: number = 9.81): {
    range: number;
    maxHeight: number;
    flightTime: number;
  } {
    const rad = (thetaDeg * Math.PI) / 180;
    const flightTime = (2 * v0 * Math.sin(rad)) / g;
    const range = (v0 * v0 * Math.sin(2 * rad)) / g;
    const maxHeight = (v0 * v0 * Math.sin(rad) * Math.sin(rad)) / (2 * g);
    return { range, maxHeight, flightTime };
  }

  // Executable validation runner for Gate G3
  runFullFlight(dt: number = 0.01): {
    range: number;
    maxHeight: number;
    flightTime: number;
  } {
    this.reset();
    let maxHeight = 0;
    while (!this.state.isLanded && this.state.time < 30) {
      this.step(dt);
      if (this.state.y > maxHeight) {
        maxHeight = this.state.y;
      }
    }
    return {
      range: this.state.x,
      maxHeight,
      flightTime: this.state.time
    };
  }
}
