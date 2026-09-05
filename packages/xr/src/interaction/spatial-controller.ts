import { Vector3D } from "@simharness/core";

export interface SpatialGrabTarget {
  id: string;
  position: Vector3D;
  radius: number;
  onGrabStart?: () => void;
  onGrabMove?: (newPos: Vector3D, delta: Vector3D) => void;
  onGrabEnd?: () => void;
}

export class SpatialController {
  public position: Vector3D = new Vector3D();
  public isGrabbing: boolean = false;
  private targets: SpatialGrabTarget[] = [];
  private activeTarget: SpatialGrabTarget | null = null;
  private lastGrabPos: Vector3D = new Vector3D();

  registerTarget(target: SpatialGrabTarget): void {
    this.targets.push(target);
  }

  updatePosition(x: number, y: number, z: number): void {
    this.position.set(x, y, z);
    if (this.isGrabbing && this.activeTarget) {
      const delta = this.position.sub(this.lastGrabPos);
      this.activeTarget.position = this.activeTarget.position.add(delta);
      this.activeTarget.onGrabMove?.(this.activeTarget.position, delta);
      this.lastGrabPos = this.position.clone();
    }
  }

  triggerGrab(grab: boolean): void {
    this.isGrabbing = grab;
    if (grab) {
      for (const t of this.targets) {
        if (t.position.distanceTo(this.position) <= t.radius) {
          this.activeTarget = t;
          this.lastGrabPos = this.position.clone();
          t.onGrabStart?.();
          break;
        }
      }
    } else {
      if (this.activeTarget) {
        this.activeTarget.onGrabEnd?.();
        this.activeTarget = null;
      }
    }
  }
}
