export type UpdateCallback = (dt: number, totalTime: number) => void;
export type RenderCallback = (alpha: number) => void;

export interface SimulationLoopDiagnostics {
  totalTime: number;
  fixedDt: number;
  substepCount: number;
  phase: "update" | "render";
  error: Error;
}

export interface SimulationLoopOptions {
  fixedDt?: number; // e.g., 1 / 60
  maxSubsteps?: number; // Clamp to avoid spiral of death
  speedMultiplier?: number;
  autoPauseOnError?: boolean; // Pause loop on error to avoid browser freeze/crash (default: true)
  onError?: (error: Error, diagnostics: SimulationLoopDiagnostics) => void;
}

export class SimulationLoop {
  private fixedDt: number;
  private maxSubsteps: number;
  private speedMultiplier: number;
  private autoPauseOnError: boolean;
  private onError?: (error: Error, diagnostics: SimulationLoopDiagnostics) => void;
  private lastError: Error | null = null;

  private isRunning: boolean = false;
  private totalTime: number = 0;
  private accumulator: number = 0;
  private lastTimestamp: number = 0;
  private animationFrameId: number | null = null;

  private onUpdate: UpdateCallback;
  private onRender: RenderCallback;

  constructor(
    onUpdate: UpdateCallback,
    onRender: RenderCallback,
    options: SimulationLoopOptions = {}
  ) {
    this.onUpdate = onUpdate;
    this.onRender = onRender;
    this.fixedDt = options.fixedDt ?? 1 / 60;
    this.maxSubsteps = options.maxSubsteps ?? 10;
    this.speedMultiplier = options.speedMultiplier ?? 1.0;
    this.autoPauseOnError = options.autoPauseOnError ?? true;
    this.onError = options.onError;
  }

  start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTimestamp = (typeof performance !== "undefined" ? performance.now() : Date.now()) / 1000;
    this.accumulator = 0;
    this.scheduleFrame();
  }

  stop(): void {
    this.isRunning = false;
    if (this.animationFrameId !== null && typeof cancelAnimationFrame !== "undefined") {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  toggle(): boolean {
    if (this.isRunning) {
      this.stop();
    } else {
      this.start();
    }
    return this.isRunning;
  }

  stepOnce(dt: number = this.fixedDt): void {
    try {
      this.onUpdate(dt, this.totalTime);
      this.totalTime += dt;
      this.onRender(1.0);
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));
      this.lastError = error;
      console.error(`[SimulationLoop] Unhandled error during stepOnce at t=${this.totalTime.toFixed(3)}s:`, error);
      if (this.onError) {
        this.onError(error, {
          totalTime: this.totalTime,
          fixedDt: dt,
          substepCount: 0,
          phase: "update",
          error
        });
      }
    }
  }

  reset(): void {
    this.stop();
    this.totalTime = 0;
    this.accumulator = 0;
    this.lastError = null;
    this.onRender(1.0);
  }

  setSpeed(speed: number): void {
    this.speedMultiplier = Math.max(0.05, Math.min(speed, 10));
  }

  getSpeed(): number {
    return this.speedMultiplier;
  }

  getIsRunning(): boolean {
    return this.isRunning;
  }

  getTotalTime(): number {
    return this.totalTime;
  }

  getLastError(): Error | null {
    return this.lastError;
  }

  clearError(): void {
    this.lastError = null;
  }

  private scheduleFrame(): void {
    if (!this.isRunning) return;
    if (typeof requestAnimationFrame !== "undefined") {
      this.animationFrameId = requestAnimationFrame(this.tick.bind(this));
    } else {
      // Node / test environment fallback
      setTimeout(() => this.tick((Date.now())), (this.fixedDt * 1000));
    }
  }

  private tick(nowTimestampMs: number): void {
    if (!this.isRunning) return;

    const nowSeconds = nowTimestampMs / 1000;
    let frameDelta = nowSeconds - this.lastTimestamp;
    this.lastTimestamp = nowSeconds;

    // Safety clamp frameDelta to prevent spiral of death when tab is backgrounded
    if (frameDelta > 0.25) frameDelta = 0.25;

    this.accumulator += frameDelta * this.speedMultiplier;

    let substepCount = 0;
    while (this.accumulator >= this.fixedDt && substepCount < this.maxSubsteps) {
      try {
        this.onUpdate(this.fixedDt, this.totalTime);
      } catch (err: unknown) {
        const error = err instanceof Error ? err : new Error(String(err));
        this.lastError = error;
        console.error(`[SimulationLoop] Unhandled error during physics update at t=${this.totalTime.toFixed(3)}s:`, error);
        if (this.onError) {
          this.onError(error, {
            totalTime: this.totalTime,
            fixedDt: this.fixedDt,
            substepCount,
            phase: "update",
            error
          });
        }
        if (this.autoPauseOnError) {
          this.stop();
        }
        return;
      }
      this.totalTime += this.fixedDt;
      this.accumulator -= this.fixedDt;
      substepCount++;
    }

    try {
      // Alpha for interpolation between current and previous render state
      const alpha = this.accumulator / this.fixedDt;
      this.onRender(alpha);
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));
      this.lastError = error;
      console.error(`[SimulationLoop] Unhandled error during render at t=${this.totalTime.toFixed(3)}s:`, error);
      if (this.onError) {
        this.onError(error, {
          totalTime: this.totalTime,
          fixedDt: this.fixedDt,
          substepCount,
          phase: "render",
          error
        });
      }
      if (this.autoPauseOnError) {
        this.stop();
      }
      return;
    }

    this.scheduleFrame();
  }
}
