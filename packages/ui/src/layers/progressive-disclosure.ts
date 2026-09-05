import { LayoutManager, UIMode } from "../layout/layout-manager.js";

export interface ProgressiveDisclosureUIOptions {
  container: HTMLElement;
  layoutManager?: LayoutManager;
  onDrawerChange?: (isOpen: boolean) => void;
}

export class ProgressiveDisclosureUI {
  public root: HTMLElement;
  public phenomenonContainer: HTMLElement;
  public layer1Immediate: HTMLElement;
  public layer2Contextual: HTMLElement;
  public layer3Drawer: HTMLElement;
  public teacherOverlay: HTMLElement;

  private isDrawerOpen: boolean = false;
  private layoutManager: LayoutManager;
  private onDrawerChange?: (isOpen: boolean) => void;

  constructor(options: ProgressiveDisclosureUIOptions) {
    this.root = options.container;
    this.layoutManager = options.layoutManager ?? new LayoutManager();
    this.onDrawerChange = options.onDrawerChange;

    this.root.classList.add("sim-harness-root");

    // 1. Phenomenon Main Viewport (Guaranteed >= 70%)
    this.phenomenonContainer = document.createElement("div");
    this.phenomenonContainer.className = "sim-phenomenon-container";
    this.root.appendChild(this.phenomenonContainer);

    // 2. Layer 1: Immediate Controls Toolbar (docked, compact)
    this.layer1Immediate = document.createElement("div");
    this.layer1Immediate.className = "sim-layer1-immediate";
    this.root.appendChild(this.layer1Immediate);

    // 3. Layer 2: Contextual Controls (floating overlay)
    this.layer2Contextual = document.createElement("div");
    this.layer2Contextual.className = "sim-layer2-contextual sim-hidden";
    this.phenomenonContainer.appendChild(this.layer2Contextual);

    // 4. Layer 3: Experiment Drawer (slide out from side or bottom)
    this.layer3Drawer = document.createElement("div");
    this.layer3Drawer.className = "sim-layer3-drawer sim-drawer-closed";
    this.root.appendChild(this.layer3Drawer);

    // Drawer Toggle Tab / Button
    const drawerToggle = document.createElement("button");
    drawerToggle.className = "sim-drawer-toggle-btn";
    drawerToggle.type = "button";
    drawerToggle.setAttribute("aria-expanded", "false");
    drawerToggle.setAttribute("aria-label", "Toggle Experiment Drawer");
    drawerToggle.innerHTML = `<span>📊 Experiment Tools</span>`;
    drawerToggle.addEventListener("click", () => this.toggleDrawer());
    this.layer1Immediate.appendChild(drawerToggle);

    // 5. Teacher / Debug Overlay
    this.teacherOverlay = document.createElement("div");
    this.teacherOverlay.className = "sim-teacher-overlay";
    if (this.layoutManager.getMode() !== "teacher") {
      this.teacherOverlay.classList.add("sim-hidden");
    }
    this.root.appendChild(this.teacherOverlay);

    // Keyboard shortcut listener (Alt+T for teacher mode, 'D' for drawer)
    window.addEventListener("keydown", (e) => {
      if (e.altKey && (e.key === "t" || e.key === "T")) {
        this.toggleTeacherMode();
      } else if (e.key === "d" || e.key === "D") {
        if (document.activeElement?.tagName !== "INPUT") {
          this.toggleDrawer();
        }
      }
    });
  }

  toggleDrawer(): boolean {
    this.isDrawerOpen = !this.isDrawerOpen;
    if (this.isDrawerOpen) {
      this.layer3Drawer.classList.remove("sim-drawer-closed");
      this.layer3Drawer.classList.add("sim-drawer-open");
    } else {
      this.layer3Drawer.classList.remove("sim-drawer-open");
      this.layer3Drawer.classList.add("sim-drawer-closed");
    }
    const btn = this.layer1Immediate.querySelector(".sim-drawer-toggle-btn");
    btn?.setAttribute("aria-expanded", this.isDrawerOpen ? "true" : "false");
    this.onDrawerChange?.(this.isDrawerOpen);
    return this.isDrawerOpen;
  }

  showContextual(x: number, y: number, content: HTMLElement | string): void {
    this.layer2Contextual.innerHTML = "";
    if (typeof content === "string") {
      this.layer2Contextual.innerHTML = content;
    } else {
      this.layer2Contextual.appendChild(content);
    }
    this.layer2Contextual.style.left = `${x}px`;
    this.layer2Contextual.style.top = `${y}px`;
    this.layer2Contextual.classList.remove("sim-hidden");
  }

  hideContextual(): void {
    this.layer2Contextual.classList.add("sim-hidden");
  }

  toggleTeacherMode(): UIMode {
    const newMode = this.layoutManager.toggleMode();
    if (newMode === "teacher") {
      this.teacherOverlay.classList.remove("sim-hidden");
    } else {
      this.teacherOverlay.classList.add("sim-hidden");
    }
    return newMode;
  }

  getIsDrawerOpen(): boolean {
    return this.isDrawerOpen;
  }
}
