export class HistoryManager<T> {
  private snapshots: { time: number; state: T }[] = [];
  private maxCapacity: number;

  constructor(maxCapacity: number = 600) {
    this.maxCapacity = maxCapacity;
  }

  record(time: number, state: T): void {
    if (this.snapshots.length >= this.maxCapacity) {
      this.snapshots.shift();
    }
    // Deep clone if object/array, or store directly if primitive
    const cloned = typeof state === "object" && state !== null
      ? JSON.parse(JSON.stringify(state)) as T
      : state;
    this.snapshots.push({ time, state: cloned });
  }

  getStateAt(targetTime: number): T | null {
    if (this.snapshots.length === 0) return null;
    if (targetTime <= (this.snapshots[0]?.time ?? 0)) return this.snapshots[0]?.state ?? null;
    const last = this.snapshots[this.snapshots.length - 1];
    if (targetTime >= (last?.time ?? 0)) return last?.state ?? null;

    // Find closest snapshot
    for (let i = 0; i < this.snapshots.length - 1; i++) {
      const current = this.snapshots[i];
      const next = this.snapshots[i + 1];
      if (current && next && targetTime >= current.time && targetTime <= next.time) {
        return (targetTime - current.time < next.time - targetTime) ? current.state : next.state;
      }
    }

    return last?.state ?? null;
  }

  clear(): void {
    this.snapshots = [];
  }

  getAll(): readonly { time: number; state: T }[] {
    return this.snapshots;
  }
}
