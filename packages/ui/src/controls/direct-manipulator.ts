import { Vector2D } from "@simharness/core";

export interface DragTarget {
  id: string;
  hitTest: (point: Vector2D) => boolean;
  onDragStart?: (point: Vector2D) => void;
  onDrag: (point: Vector2D, delta: Vector2D) => void;
  onDragEnd?: (point: Vector2D) => void;
}

export class DirectManipulator {
  private element: HTMLElement | SVGElement;
  private targets: DragTarget[] = [];
  private activeTarget: DragTarget | null = null;
  private lastPoint: Vector2D = new Vector2D();

  constructor(element: HTMLElement | SVGElement) {
    this.element = element;
    this.element.style.touchAction = "none"; // Disable browser default gestures on canvas

    this.element.addEventListener("pointerdown", this.handlePointerDown.bind(this));
    this.element.addEventListener("pointermove", this.handlePointerMove.bind(this));
    this.element.addEventListener("pointerup", this.handlePointerUp.bind(this));
    this.element.addEventListener("pointercancel", this.handlePointerUp.bind(this));
  }

  registerTarget(target: DragTarget): void {
    this.targets.push(target);
  }

  unregisterTarget(id: string): void {
    this.targets = this.targets.filter((t) => t.id !== id);
  }

  private getPoint(event: PointerEvent): Vector2D {
    const rect = this.element.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    return new Vector2D(x, y);
  }

  private handlePointerDown(event: PointerEvent): void {
    const pt = this.getPoint(event);
    for (const target of this.targets) {
      if (target.hitTest(pt)) {
        this.activeTarget = target;
        this.lastPoint = pt;
        (this.element as HTMLElement).setPointerCapture?.(event.pointerId);
        target.onDragStart?.(pt);
        event.preventDefault();
        break;
      }
    }
  }

  private handlePointerMove(event: PointerEvent): void {
    const pt = this.getPoint(event);

    if (this.activeTarget) {
      const delta = pt.sub(this.lastPoint);
      this.activeTarget.onDrag(pt, delta);
      this.lastPoint = pt;
      event.preventDefault();
    } else {
      // Hover cursor check
      let hovered = false;
      for (const target of this.targets) {
        if (target.hitTest(pt)) {
          this.element.style.cursor = "grab";
          hovered = true;
          break;
        }
      }
      if (!hovered) {
        this.element.style.cursor = "default";
      }
    }
  }

  private handlePointerUp(event: PointerEvent): void {
    if (this.activeTarget) {
      const pt = this.getPoint(event);
      this.activeTarget.onDragEnd?.(pt);
      this.activeTarget = null;
      this.element.style.cursor = "default";
      try {
        (this.element as HTMLElement).releasePointerCapture?.(event.pointerId);
      } catch {
        // Ignored if not captured
      }
    }
  }
}
