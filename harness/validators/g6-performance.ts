import { GateFinding, GateResult } from "./types.js";

export interface PerformanceMetricsInput {
  isWebXR?: boolean;
  averageFps: number;
  maxFrameTimeMs: number;
  bundleSizeBytes?: number;
  drawCalls?: number;
  triangleCount?: number;
}

export async function validateG6Performance(metrics: PerformanceMetricsInput): Promise<GateResult> {
  const start = Date.now();
  const findings: GateFinding[] = [];

  const minFps = metrics.isWebXR ? 90 : 60;
  const maxFrameTime = metrics.isWebXR ? 11.1 : 16.6;

  if (metrics.averageFps < minFps) {
    findings.push({
      gateId: "G6",
      severity: "BLOCKER",
      title: "Framerate Below Target",
      message: `Average FPS was ${metrics.averageFps.toFixed(1)}, below required ${minFps} FPS (${metrics.isWebXR ? "WebXR" : "HTML5"}).`
    });
  }

  if (metrics.maxFrameTimeMs > maxFrameTime * 2) {
    findings.push({
      gateId: "G6",
      severity: "WARNING",
      title: "Frame Time Jitter",
      message: `Max frame time was ${metrics.maxFrameTimeMs.toFixed(1)}ms (target: ${maxFrameTime}ms). Potential frame drops detected.`
    });
  }

  if (metrics.bundleSizeBytes && metrics.bundleSizeBytes > 500 * 1024) {
    findings.push({
      gateId: "G6",
      severity: "WARNING",
      title: "Bundle Size Large",
      message: `Total bundle size is ${(metrics.bundleSizeBytes / 1024).toFixed(0)} KB (recommendation: < 500 KB).`
    });
  }

  if (metrics.isWebXR) {
    if (metrics.drawCalls && metrics.drawCalls > 100) {
      findings.push({
        gateId: "G6",
        severity: "WARNING",
        title: "High Draw Call Count in WebXR",
        message: `Draw calls (${metrics.drawCalls}) exceed recommended budget of 100.`
      });
    }
    if (metrics.triangleCount && metrics.triangleCount > 50000) {
      findings.push({
        gateId: "G6",
        severity: "WARNING",
        title: "High Poly Count in WebXR",
        message: `Triangles count (${metrics.triangleCount}) exceeds recommended budget of 50,000.`
      });
    }
  }

  const passed = !findings.some((f) => f.severity === "BLOCKER");
  return {
    gateId: "G6",
    name: "G6 Performance & XR Gate",
    passed,
    durationMs: Date.now() - start,
    findings
  };
}
