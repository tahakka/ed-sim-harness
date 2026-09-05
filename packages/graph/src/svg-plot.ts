export interface DataPoint {
  x: number;
  y: number;
}

export interface SeriesConfig {
  id: string;
  name: string;
  color: string;
  points: DataPoint[];
}

export interface SVGPlotOptions {
  width?: number;
  height?: number;
  xLabel?: string;
  yLabel?: string;
  xUnit?: string;
  yUnit?: string;
  maxPoints?: number;
  minY?: number;
  maxY?: number;
}

export class SVGPlot {
  private width: number;
  private height: number;
  private padding = { top: 20, right: 20, bottom: 40, left: 60 };
  private xLabel: string;
  private yLabel: string;
  private xUnit: string;
  private yUnit: string;
  private maxPoints: number;

  private userMinY?: number;
  private userMaxY?: number;

  private seriesMap: Map<string, SeriesConfig> = new Map();
  private svgElement: SVGSVGElement | null = null;

  constructor(options: SVGPlotOptions = {}) {
    this.width = options.width ?? 400;
    this.height = options.height ?? 240;
    this.xLabel = options.xLabel ?? "Time";
    this.yLabel = options.yLabel ?? "Value";
    this.xUnit = options.xUnit ?? "s";
    this.yUnit = options.yUnit ?? "";
    this.maxPoints = options.maxPoints ?? 500;
    this.userMinY = options.minY;
    this.userMaxY = options.maxY;
  }

  addSeries(id: string, name: string, color: string): void {
    this.seriesMap.set(id, { id, name, color, points: [] });
  }

  addPoint(seriesId: string, x: number, y: number): void {
    const s = this.seriesMap.get(seriesId);
    if (!s) return;

    s.points.push({ x, y });
    if (s.points.length > this.maxPoints) {
      s.points.shift();
    }

    if (this.svgElement) {
      this.updateView();
    }
  }

  clear(): void {
    for (const s of this.seriesMap.values()) {
      s.points = [];
    }
    if (this.svgElement) {
      this.updateView();
    }
  }

  mount(container: HTMLElement): void {
    container.innerHTML = this.renderSVGString();
    this.svgElement = container.querySelector("svg");
  }

  getBounds(): { minX: number; maxX: number; minY: number; maxY: number } {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = this.userMinY ?? Infinity;
    let maxY = this.userMaxY ?? -Infinity;

    for (const s of this.seriesMap.values()) {
      for (const pt of s.points) {
        if (pt.x < minX) minX = pt.x;
        if (pt.x > maxX) maxX = pt.x;
        if (this.userMinY === undefined && pt.y < minY) minY = pt.y;
        if (this.userMaxY === undefined && pt.y > maxY) maxY = pt.y;
      }
    }

    if (minX === Infinity) minX = 0;
    if (maxX === -Infinity || maxX === minX) maxX = minX + 1;
    if (minY === Infinity) minY = 0;
    if (maxY === -Infinity || maxY === minY) maxY = minY + 1;

    // Add 10% breathing room to Y if automatic
    if (this.userMinY === undefined && this.userMaxY === undefined) {
      const yRange = maxY - minY;
      minY -= yRange * 0.05;
      maxY += yRange * 0.05;
    }

    return { minX, maxX, minY, maxY };
  }

  renderSVGString(): string {
    const { minX, maxX, minY, maxY } = this.getBounds();
    const plotW = this.width - this.padding.left - this.padding.right;
    const plotH = this.height - this.padding.top - this.padding.bottom;

    const scaleX = (x: number) => this.padding.left + ((x - minX) / (maxX - minX)) * plotW;
    const scaleY = (y: number) => this.padding.top + plotH - ((y - minY) / (maxY - minY)) * plotH;

    // Paths
    const paths = Array.from(this.seriesMap.values())
      .map((s) => {
        if (s.points.length === 0) return "";
        const d = s.points
          .map((pt, i) => `${i === 0 ? "M" : "L"} ${scaleX(pt.x).toFixed(1)} ${scaleY(pt.y).toFixed(1)}`)
          .join(" ");
        return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />`;
      })
      .join("");

    // Gridlines & ticks
    const xZero = scaleX(0);
    const yZero = scaleY(0);

    const xUnitStr = this.xUnit ? ` (${this.xUnit})` : "";
    const yUnitStr = this.yUnit ? ` (${this.yUnit})` : "";

    return `
      <svg class="sim-svg-plot" width="${this.width}" height="${this.height}" viewBox="0 0 ${this.width} ${this.height}" xmlns="http://www.w3.org/2000/svg">
        <rect width="${this.width}" height="${this.height}" fill="var(--color-surface, #ffffff)" rx="6" />
        
        <!-- Axes -->
        <line x1="${this.padding.left}" y1="${this.height - this.padding.bottom}" x2="${this.width - this.padding.right}" y2="${this.height - this.padding.bottom}" stroke="#94a3b8" stroke-width="1.5" />
        <line x1="${this.padding.left}" y1="${this.padding.top}" x2="${this.padding.left}" y2="${this.height - this.padding.bottom}" stroke="#94a3b8" stroke-width="1.5" />
        
        <!-- Data lines -->
        ${paths}

        <!-- Labels -->
        <text x="${this.width / 2}" y="${this.height - 8}" font-size="11" font-family="system-ui, sans-serif" fill="#64748b" text-anchor="middle">
          ${this.xLabel}${xUnitStr}
        </text>
        <text x="14" y="${this.height / 2}" font-size="11" font-family="system-ui, sans-serif" fill="#64748b" text-anchor="middle" transform="rotate(-90 14 ${this.height / 2})">
          ${this.yLabel}${yUnitStr}
        </text>

        <!-- Y bounds -->
        <text x="${this.padding.left - 6}" y="${this.padding.top + 10}" font-size="10" font-family="monospace" fill="#94a3b8" text-anchor="end">
          ${maxY.toFixed(1)}
        </text>
        <text x="${this.padding.left - 6}" y="${this.height - this.padding.bottom}" font-size="10" font-family="monospace" fill="#94a3b8" text-anchor="end">
          ${minY.toFixed(1)}
        </text>
      </svg>
    `.trim();
  }

  private updateView(): void {
    if (!this.svgElement || !this.svgElement.parentElement) return;
    this.mount(this.svgElement.parentElement);
  }
}
