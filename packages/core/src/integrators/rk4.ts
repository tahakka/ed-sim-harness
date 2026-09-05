export type DerivativeFn = (t: number, y: readonly number[]) => number[];

/**
 * Classical Runge-Kutta 4th Order (RK4) Integrator.
 * Solves y' = f(t, y) with O(dt^4) local truncation error.
 */
export function rk4Step(
  t: number,
  y: readonly number[],
  dt: number,
  derivative: DerivativeFn
): number[] {
  const n = y.length;
  const k1 = derivative(t, y);

  const yTemp1 = new Array<number>(n);
  const halfDt = dt * 0.5;
  const tHalf = t + halfDt;
  for (let i = 0; i < n; i++) {
    yTemp1[i] = (y[i] ?? 0) + halfDt * (k1[i] ?? 0);
  }
  const k2 = derivative(tHalf, yTemp1);

  const yTemp2 = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    yTemp2[i] = (y[i] ?? 0) + halfDt * (k2[i] ?? 0);
  }
  const k3 = derivative(tHalf, yTemp2);

  const yTemp3 = new Array<number>(n);
  const tFull = t + dt;
  for (let i = 0; i < n; i++) {
    yTemp3[i] = (y[i] ?? 0) + dt * (k3[i] ?? 0);
  }
  const k4 = derivative(tFull, yTemp3);

  const yNext = new Array<number>(n);
  const dtOver6 = dt / 6;
  for (let i = 0; i < n; i++) {
    yNext[i] = (y[i] ?? 0) + dtOver6 * ((k1[i] ?? 0) + 2 * (k2[i] ?? 0) + 2 * (k3[i] ?? 0) + (k4[i] ?? 0));
  }

  return yNext;
}
