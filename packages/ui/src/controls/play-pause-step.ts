export interface TimelineControllerOptions {
  onPlay: () => void;
  onPause: () => void;
  onStep: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
}

export class TimelineToolbar {
  public element: HTMLElement;
  private playBtn: HTMLButtonElement;
  private stepBtn: HTMLButtonElement;
  private resetBtn: HTMLButtonElement;
  private speedSelect: HTMLSelectElement;

  private isRunning: boolean = false;

  constructor(options: TimelineControllerOptions) {
    this.element = document.createElement("div");
    this.element.className = "sim-timeline-toolbar";

    // Play / Pause Button
    this.playBtn = document.createElement("button");
    this.playBtn.type = "button";
    this.playBtn.className = "sim-btn sim-btn-primary";
    this.playBtn.innerHTML = "▶ Play";
    this.playBtn.setAttribute("aria-label", "Play simulation");
    this.playBtn.addEventListener("click", () => {
      this.isRunning = !this.isRunning;
      if (this.isRunning) {
        this.playBtn.innerHTML = "⏸ Pause";
        this.playBtn.setAttribute("aria-label", "Pause simulation");
        options.onPlay();
      } else {
        this.playBtn.innerHTML = "▶ Play";
        this.playBtn.setAttribute("aria-label", "Play simulation");
        options.onPause();
      }
    });

    // Step Button
    this.stepBtn = document.createElement("button");
    this.stepBtn.type = "button";
    this.stepBtn.className = "sim-btn sim-btn-secondary";
    this.stepBtn.innerHTML = "⏭ Step";
    this.stepBtn.setAttribute("aria-label", "Step forward one frame");
    this.stepBtn.addEventListener("click", () => {
      if (this.isRunning) {
        this.isRunning = false;
        this.playBtn.innerHTML = "▶ Play";
        options.onPause();
      }
      options.onStep();
    });

    // Reset Button
    this.resetBtn = document.createElement("button");
    this.resetBtn.type = "button";
    this.resetBtn.className = "sim-btn sim-btn-secondary";
    this.resetBtn.innerHTML = "↺ Reset";
    this.resetBtn.setAttribute("aria-label", "Reset simulation");
    this.resetBtn.addEventListener("click", () => {
      this.isRunning = false;
      this.playBtn.innerHTML = "▶ Play";
      options.onReset();
    });

    // Speed Selector
    const speedWrapper = document.createElement("label");
    speedWrapper.className = "sim-speed-label";
    speedWrapper.textContent = "Speed: ";

    this.speedSelect = document.createElement("select");
    this.speedSelect.className = "sim-select";
    this.speedSelect.setAttribute("aria-label", "Simulation speed");
    const speeds = [
      { label: "0.25x", val: 0.25 },
      { label: "0.5x", val: 0.5 },
      { label: "1.0x", val: 1.0 },
      { label: "2.0x", val: 2.0 }
    ];
    for (const s of speeds) {
      const opt = document.createElement("option");
      opt.value = s.val.toString();
      opt.textContent = s.label;
      if (s.val === 1.0) opt.selected = true;
      this.speedSelect.appendChild(opt);
    }
    this.speedSelect.addEventListener("change", () => {
      options.onSpeedChange(parseFloat(this.speedSelect.value));
    });
    speedWrapper.appendChild(this.speedSelect);

    this.element.appendChild(this.playBtn);
    this.element.appendChild(this.stepBtn);
    this.element.appendChild(this.resetBtn);
    this.element.appendChild(speedWrapper);
  }

  setRunning(running: boolean): void {
    this.isRunning = running;
    this.playBtn.innerHTML = running ? "⏸ Pause" : "▶ Play";
  }
}
