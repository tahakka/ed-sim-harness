import { Vector2D } from "../math/vector2d.js";
import { Vector3D } from "../math/vector3d.js";

export type AccelFn2D = (pos: Vector2D, vel: Vector2D, t: number) => Vector2D;
export type AccelFn3D = (pos: Vector3D, vel: Vector3D, t: number) => Vector3D;

export interface VerletState2D {
  pos: Vector2D;
  vel: Vector2D;
  accel: Vector2D;
}

export interface VerletState3D {
  pos: Vector3D;
  vel: Vector3D;
  accel: Vector3D;
}

/**
 * Velocity-Verlet Symplectic Integrator for 2D.
 * Preserves phase-space volume and exhibits long-term energy stability for Hamiltonian systems.
 */
export function velocityVerlet2D(
  state: VerletState2D,
  dt: number,
  t: number,
  getAccel: AccelFn2D
): VerletState2D {
  // 1. Half step velocity
  const halfDt = 0.5 * dt;
  const vHalf = state.vel.addScaled(state.accel, halfDt);

  // 2. Full step position
  const nextPos = state.pos.addScaled(vHalf, dt);

  // 3. New acceleration at updated position
  const nextAccel = getAccel(nextPos, vHalf, t + dt);

  // 4. Second half step velocity
  const nextVel = vHalf.addScaled(nextAccel, halfDt);

  return {
    pos: nextPos,
    vel: nextVel,
    accel: nextAccel
  };
}

/**
 * Velocity-Verlet Symplectic Integrator for 3D.
 */
export function velocityVerlet3D(
  state: VerletState3D,
  dt: number,
  t: number,
  getAccel: AccelFn3D
): VerletState3D {
  const halfDt = 0.5 * dt;
  const vHalf = state.vel.addScaled(state.accel, halfDt);
  const nextPos = state.pos.addScaled(vHalf, dt);
  const nextAccel = getAccel(nextPos, vHalf, t + dt);
  const nextVel = vHalf.addScaled(nextAccel, halfDt);

  return {
    pos: nextPos,
    vel: nextVel,
    accel: nextAccel
  };
}
