import { Vector2D } from "../math/vector2d.js";

export type AccelFn2D = (pos: Vector2D, vel: Vector2D, t: number) => Vector2D;

/**
 * Semi-implicit (Symplectic) Euler Integrator for 2D.
 * Computes velocity first, then position with new velocity. Much more stable than standard explicit Euler.
 */
export function symplecticEuler2D(
  pos: Vector2D,
  vel: Vector2D,
  dt: number,
  t: number,
  getAccel: AccelFn2D
): { pos: Vector2D; vel: Vector2D; accel: Vector2D } {
  const accel = getAccel(pos, vel, t);
  const nextVel = vel.addScaled(accel, dt);
  const nextPos = pos.addScaled(nextVel, dt);

  return {
    pos: nextPos,
    vel: nextVel,
    accel
  };
}
