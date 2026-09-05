export type XRSessionType = "immersive-vr" | "immersive-ar" | "inline" | "fallback-2d";

export interface XRSessionState {
  type: XRSessionType;
  isSupported: boolean;
  isActive: boolean;
  frameRate: number;
}

export class XRSessionManager {
  private state: XRSessionState = {
    type: "fallback-2d",
    isSupported: false,
    isActive: false,
    frameRate: 60
  };

  async checkXRSupport(): Promise<boolean> {
    if (typeof navigator !== "undefined" && "xr" in navigator && navigator.xr) {
      try {
        const vrSupported = await navigator.xr.isSessionSupported("immersive-vr");
        this.state.isSupported = vrSupported;
        return vrSupported;
      } catch {
        this.state.isSupported = false;
        return false;
      }
    }
    this.state.isSupported = false;
    return false;
  }

  getState(): XRSessionState {
    return { ...this.state };
  }

  setSessionActive(type: XRSessionType, active: boolean): void {
    this.state.type = type;
    this.state.isActive = active;
    this.state.frameRate = type.startsWith("immersive") ? 90 : 60;
  }
}
