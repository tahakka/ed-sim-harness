export interface OpticsCalculationResult {
  theta1Deg: number;
  theta2Deg: number | null; // null if Total Internal Reflection
  isTIR: boolean;
  criticalAngleDeg: number | null;
  reflectance: number; // 0 to 1
  transmittance: number; // 0 to 1
}

export class OpticsModel {
  static calculate(theta1Deg: number, n1: number, n2: number): OpticsCalculationResult {
    const rad1 = (theta1Deg * Math.PI) / 180;
    const sin1 = Math.sin(rad1);
    const ratio = (n1 / n2) * sin1;

    // Critical angle check
    let criticalAngleDeg: number | null = null;
    if (n1 > n2) {
      criticalAngleDeg = (Math.asin(n2 / n1) * 180) / Math.PI;
    }

    // Total Internal Reflection
    if (ratio > 1.0) {
      return {
        theta1Deg,
        theta2Deg: null,
        isTIR: true,
        criticalAngleDeg,
        reflectance: 1.0,
        transmittance: 0.0
      };
    }

    const rad2 = Math.asin(ratio);
    const theta2Deg = (rad2 * 180) / Math.PI;

    // Normal incidence (theta1 = 0)
    if (theta1Deg === 0) {
      const r0 = Math.pow((n1 - n2) / (n1 + n2), 2);
      return {
        theta1Deg: 0,
        theta2Deg: 0,
        isTIR: false,
        criticalAngleDeg,
        reflectance: r0,
        transmittance: 1.0 - r0
      };
    }

    const cos1 = Math.cos(rad1);
    const cos2 = Math.cos(rad2);

    // Fresnel reflectance equations
    const rs = (n1 * cos1 - n2 * cos2) / (n1 * cos1 + n2 * cos2);
    const rp = (n1 * cos2 - n2 * cos1) / (n1 * cos2 + n2 * cos1);
    const reflectance = Math.min(1.0, Math.max(0.0, 0.5 * (rs * rs + rp * rp)));
    const transmittance = 1.0 - reflectance;

    return {
      theta1Deg,
      theta2Deg,
      isTIR: false,
      criticalAngleDeg,
      reflectance,
      transmittance
    };
  }
}
