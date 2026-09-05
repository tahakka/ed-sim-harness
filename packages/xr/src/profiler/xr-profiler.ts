export interface FrameMetrics {
  fps: number;
  frameTimeMs: number;
  drawCalls: number;
  triangleCount: number;
  isBudgetCompliant: boolean;
}

export class XRProfiler {
  private targetFps: number;
  private maxFrameTimeMs: number;
  private lastTimestamp: number | null = null;
  private frameCount: number = 0;
  private currentFps: number = 0;
  private currentFrameTimeMs: number = 0;

  constructor(isWebXR: boolean = true) {
    this.targetFps = isWebXR ? 90 : 60;
    this.maxFrameTimeMs = isWebXR ? 11.1 : 16.6;
  }

  beginFrame(timestamp: number): void {
    if (this.lastTimestamp !== null) {
      this.currentFrameTimeMs = timestamp - this.lastTimestamp;
      this.frameCount++;
      if (this.currentFrameTimeMs > 0) {
        this.currentFps = 1000 / this.currentFrameTimeMs;
      }
    }
    this.lastTimestamp = timestamp;
  }

  getMetrics(drawCalls: number = 0, triangleCount: number = 0): FrameMetrics {
    const isBudgetCompliant =
      this.currentFrameTimeMs <= this.maxFrameTimeMs * 1.15 &&
      this.currentFps >= this.targetFps * 0.95;

    return {
      fps: this.currentFps || this.targetFps,
      frameTimeMs: this.currentFrameTimeMs || this.maxFrameTimeMs,
      drawCalls,
      triangleCount,
      isBudgetCompliant
    };
  }
}
