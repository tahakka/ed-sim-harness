export interface Dimensions {
  M: number; // Mass (kg)
  L: number; // Length (m)
  T: number; // Time (s)
  I: number; // Electric current (A)
  Theta: number; // Temperature (K)
  N: number; // Amount of substance (mol)
  J: number; // Luminous intensity (cd)
}

export const Dimensionless: Dimensions = {
  M: 0,
  L: 0,
  T: 0,
  I: 0,
  Theta: 0,
  N: 0,
  J: 0
};

export const StandardDimensions = {
  Length: { ...Dimensionless, L: 1 },
  Mass: { ...Dimensionless, M: 1 },
  Time: { ...Dimensionless, T: 1 },
  Velocity: { ...Dimensionless, L: 1, T: -1 },
  Acceleration: { ...Dimensionless, L: 1, T: -2 },
  Force: { ...Dimensionless, M: 1, L: 1, T: -2 },
  Energy: { ...Dimensionless, M: 1, L: 2, T: -2 },
  Power: { ...Dimensionless, M: 1, L: 2, T: -3 },
  Pressure: { ...Dimensionless, M: 1, L: -1, T: -2 },
  ElectricCharge: { ...Dimensionless, I: 1, T: 1 },
  Voltage: { ...Dimensionless, M: 1, L: 2, T: -3, I: -1 },
  Frequency: { ...Dimensionless, T: -1 }
} as const;

export function multiplyDimensions(a: Dimensions, b: Dimensions): Dimensions {
  return {
    M: a.M + b.M,
    L: a.L + b.L,
    T: a.T + b.T,
    I: a.I + b.I,
    Theta: a.Theta + b.Theta,
    N: a.N + b.N,
    J: a.J + b.J
  };
}

export function divideDimensions(a: Dimensions, b: Dimensions): Dimensions {
  return {
    M: a.M - b.M,
    L: a.L - b.L,
    T: a.T - b.T,
    I: a.I - b.I,
    Theta: a.Theta - b.Theta,
    N: a.N - b.N,
    J: a.J - b.J
  };
}

export function areDimensionsEqual(a: Dimensions, b: Dimensions): boolean {
  return (
    a.M === b.M &&
    a.L === b.L &&
    a.T === b.T &&
    a.I === b.I &&
    a.Theta === b.Theta &&
    a.N === b.N &&
    a.J === b.J
  );
}
