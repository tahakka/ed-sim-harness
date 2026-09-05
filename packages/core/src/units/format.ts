export interface FormatOptions {
  decimals?: number;
  usePrefix?: boolean;
  spaceBeforeUnit?: boolean;
}

const SI_PREFIXES = [
  { factor: 1e12, symbol: "T" },
  { factor: 1e9, symbol: "G" },
  { factor: 1e6, symbol: "M" },
  { factor: 1e3, symbol: "k" },
  { factor: 1, symbol: "" },
  { factor: 1e-3, symbol: "m" },
  { factor: 1e-6, symbol: "µ" },
  { factor: 1e-9, symbol: "n" },
  { factor: 1e-12, symbol: "p" }
];

export function formatQuantity(
  value: number,
  unitSymbol: string,
  options: FormatOptions = {}
): string {
  const { decimals = 2, usePrefix = false, spaceBeforeUnit = true } = options;

  if (Number.isNaN(value) || !Number.isFinite(value)) {
    return `${value} ${unitSymbol}`.trim();
  }

  const space = spaceBeforeUnit ? " " : "";

  if (!usePrefix || value === 0) {
    return `${value.toFixed(decimals)}${space}${unitSymbol}`.trim();
  }

  const absVal = Math.abs(value);
  for (const prefix of SI_PREFIXES) {
    if (absVal >= prefix.factor * 0.999 || prefix.factor === 1e-12) {
      const scaled = value / prefix.factor;
      return `${scaled.toFixed(decimals)}${space}${prefix.symbol}${unitSymbol}`.trim();
    }
  }

  return `${value.toFixed(decimals)}${space}${unitSymbol}`.trim();
}
