import { Vector2D } from "../math/vector2d.js";
import { Vector3D } from "../math/vector3d.js";

export interface RigidBodyProxy {
  id: string;
  getPosition2D?(): Vector2D;
  getPosition3D?(): Vector3D;
  getVelocity2D?(): Vector2D;
  getVelocity3D?(): Vector3D;
  applyImpulse2D?(impulse: Vector2D): void;
  applyImpulse3D?(impulse: Vector3D): void;
}

export interface PhysicsEngineAdapter {
  name: string;
  isInitialized: boolean;
  init(): Promise<void>;
  step(dt: number): void;
  createBody(id: string, initialPos: Vector2D | Vector3D): RigidBodyProxy;
  destroyBody(id: string): void;
}

/**
 * Mock/Fallback physics adapter when Rapier is not bundled or loaded.
 * Real simulations can pass the actual Rapier world into an implementation of PhysicsEngineAdapter.
 */
export class FallbackPhysicsAdapter implements PhysicsEngineAdapter {
  name = "fallback_analytical";
  isInitialized = true;
  private bodies: Map<string, RigidBodyProxy> = new Map();

  async init(): Promise<void> {
    this.isInitialized = true;
  }

  step(dt: number): void {
    // Pure no-op for analytical models
  }

  createBody(id: string, initialPos: Vector2D | Vector3D): RigidBodyProxy {
    const pos = initialPos instanceof Vector2D ? initialPos.clone() : (initialPos as Vector3D).clone();
    const proxy: RigidBodyProxy = {
      id,
      getPosition2D: () => (pos instanceof Vector2D ? pos : new Vector2D(pos.x, pos.y)),
      getPosition3D: () => (pos instanceof Vector3D ? pos : new Vector3D(pos.x, pos.y, 0))
    };
    this.bodies.set(id, proxy);
    return proxy;
  }

  destroyBody(id: string): void {
    this.bodies.delete(id);
  }
}
