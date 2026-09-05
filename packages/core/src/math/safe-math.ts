/**
 * Safe mathematical operations and singularity guards for educational physics simulations.
 * Prevents tab freezing, division-by-zero, NaN propagation, and gravitational singularities.
 */

/**
 * Safely divides two numbers with epsilon guard against division by zero.
 * @param numerator The numerator
 * @param denominator The denominator
 * @param fallback Fallback value if denominator is too close to zero (default: 0)
 * @param epsilon Threshold below which denominator is treated as zero (default: 1e-12)
 */
export function safeDivide(
  numerator: number,
  denominator: number,
  fallback: number = 0,
  epsilon: number = 1e-12
): number {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator)) {
    return fallback;
  }
  if (Math.abs(denominator) < epsilon) {
    return fallback;
  }
  const result = numerator / denominator;
  return Number.isFinite(result) ? result : fallback;
}

/**
 * Safely computes square root of a number, guarding against negative values and NaNs.
 * @param value The value to take the square root of
 * @param fallback Fallback value if value is negative or non-finite (default: 0)
 */
export function safeSqrt(value: number, fallback: number = 0): number {
  if (!Number.isFinite(value) || value < 0) {
    return fallback;
  }
  return Math.sqrt(value);
}

/**
 * Softened inverse-square law helper (Plummer softening).
 * Prevents infinite gravitational or electrostatic forces when distance r approaches 0:
 * 1 / (r^2 + softening^2)
 *
 * @param distance Distance r between two interacting bodies
 * @param softening Minimum distance softening parameter epsilon (default: 1e-4)
 */
export function safeInverseSquare(distance: number, softening: number = 1e-4): number {
  if (!Number.isFinite(distance)) {
    return 0;
  }
  const r2 = distance * distance;
  const eps2 = softening * softening;
  return 1 / (r2 + eps2);
}

/**
 * Safely clamps a number between min and max bounds, guarding against NaNs.
 * @param value The value to clamp
 * @param min Lower bound
 * @param max Upper bound
 */
export function safeClamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  if (min > max) {
    return min;
  }
  return Math.max(min, Math.min(max, value));
}

/**
 * Type guard checking if a value is a finite number (not NaN, not Infinity).
 */
export function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/**
 * Sanitizes a number, returning fallback if value is NaN or infinite.
 */
export function sanitizeNumber(value: number, fallback: number = 0): number {
  return Number.isFinite(value) ? value : fallback;
}

/**
 * Scans a simulation state record for non-finite values (NaN, Infinity).
 * Useful as a watchdog check after each integration substep.
 *
 * @param state Object containing numeric properties to validate
 * @returns An object with boolean `isValid` and array of invalid keys
 */
export function checkStateIntegrity(state: Record<string, unknown>): {
  isValid: boolean;
  invalidKeys: string[];
} {
  const invalidKeys: string[] = [];

  for (const [key, value] of Object.entries(state)) {
    if (typeof value === "number" && !Number.isFinite(value)) {
      invalidKeys.push(key);
    }
  }

  return {
    isValid: invalidKeys.length === 0,
    invalidKeys
  };
}
