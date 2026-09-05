export class Vector3D {
  constructor(public x: number = 0, public y: number = 0, public z: number = 0) {}

  clone(): Vector3D {
    return new Vector3D(this.x, this.y, this.z);
  }

  set(x: number, y: number, z: number): this {
    this.x = x;
    this.y = y;
    this.z = z;
    return this;
  }

  add(v: Vector3D): Vector3D {
    return new Vector3D(this.x + v.x, this.y + v.y, this.z + v.z);
  }

  addScaled(v: Vector3D, s: number): Vector3D {
    return new Vector3D(this.x + v.x * s, this.y + v.y * s, this.z + v.z * s);
  }

  sub(v: Vector3D): Vector3D {
    return new Vector3D(this.x - v.x, this.y - v.y, this.z - v.z);
  }

  scale(s: number): Vector3D {
    return new Vector3D(this.x * s, this.y * s, this.z * s);
  }

  dot(v: Vector3D): number {
    return this.x * v.x + this.y * v.y + this.z * v.z;
  }

  cross(v: Vector3D): Vector3D {
    return new Vector3D(
      this.y * v.z - this.z * v.y,
      this.z * v.x - this.x * v.z,
      this.x * v.y - this.y * v.x
    );
  }

  magSq(): number {
    return this.x * this.x + this.y * this.y + this.z * this.z;
  }

  mag(): number {
    return Math.sqrt(this.magSq());
  }

  normalize(): Vector3D {
    const m = this.mag();
    if (m === 0) return new Vector3D(0, 0, 0);
    return new Vector3D(this.x / m, this.y / m, this.z / m);
  }

  distanceTo(v: Vector3D): number {
    return Math.hypot(this.x - v.x, this.y - v.y, this.z - v.z);
  }
}
