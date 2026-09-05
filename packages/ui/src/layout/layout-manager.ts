export interface ViewportMetrics {
  viewportWidth: number;
  viewportHeight: number;
  phenomenonWidth: number;
  phenomenonHeight: number;
  areaRatio: number; // phenomenonArea / viewportArea
  isCompliant: boolean; // areaRatio >= 0.70
}

export type UIMode = "student" | "teacher";

export class LayoutManager {
  private minRatio: number = 0.70;
  private mode: UIMode = "student";

  constructor(minRatio: number = 0.70) {
    this.minRatio = minRatio;
    this.detectInitialMode();
  }

  detectInitialMode(): void {
    if (typeof window !== "undefined" && window.location) {
      const params = new URLSearchParams(window.location.search);
      if (params.get("mode") === "teacher") {
        this.mode = "teacher";
      }
    }
  }

  getMode(): UIMode {
    return this.mode;
  }

  setMode(mode: UIMode): void {
    this.mode = mode;
  }

  toggleMode(): UIMode {
    this.mode = this.mode === "student" ? "teacher" : "student";
    return this.mode;
  }

  calculateMetrics(
    viewportWidth: number,
    viewportHeight: number,
    phenomenonWidth: number,
    phenomenonHeight: number
  ): ViewportMetrics {
    const viewportArea = viewportWidth * viewportHeight;
    const phenomenonArea = phenomenonWidth * phenomenonHeight;

    const areaRatio = viewportArea > 0 ? phenomenonArea / viewportArea : 0;
    const isCompliant = areaRatio >= this.minRatio;

    return {
      viewportWidth,
      viewportHeight,
      phenomenonWidth,
      phenomenonHeight,
      areaRatio,
      isCompliant
    };
  }
}
