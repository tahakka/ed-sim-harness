export class Vector2D {
  constructor(public x: number = 0, public y: number = 0) {}

  static fromAngle(angleRad: number, magnitude: number = 1): Vector2D {
    return new Vector2D(Math.cos(angleRad) * magnitude, Math.sin(angleRad) * magnitude);
  }

  clone(): Vector2D {
    return new Vector2D(this.x, this.y);
  }

  set(x: number, y: number): this {
    this.x = x;
    this.y = y;
    return this;
  }

  add(v: Vector2D): Vector2D {
    return new Vector2D(this.x + v.x, this.y + v.y);
  }

  addScaled(v: Vector2D, s: number): Vector2D {
    return new Vector2D(this.x + v.x * s, this.y + v.y * s);
  }

  sub(v: Vector2D): Vector2D {
    return new Vector2D(this.x - v.x, this.y - v.y);
  }

  scale(s: number): Vector2D {
    return new Vector2D(this.x * s, this.y * s);
  }

  dot(v: Vector2D): number {
    return this.x * v.x + this.y * v.y;
  }

  magSq(): number {
    return this.x * this.x + this.y * this.y;
  }

  mag(): number {
    return Math.sqrt(this.magSq());
  }

  normalize(): Vector2D {
    const m = this.mag();
    if (m === 0) return new Vector2D(0, 0);
    return new Vector2D(this.x / m, this.y / m);
  }

  rotate(angleRad: number): Vector2D {
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);
    return new Vector2D(this.x * cos - this.y * sin, this.x * sin + this.y * cos);
  }

  angle(): number {
    return Math.atan2(this.y, this.x);
  }

  distanceTo(v: Vector2D): number {
    return Math.hypot(this.x - v.x, this.y - v.y);
  }
}
