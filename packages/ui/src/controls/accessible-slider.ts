export interface AccessibleSliderOptions {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  unit?: string;
  onChange: (value: number) => void;
}

export class AccessibleSlider {
  public element: HTMLElement;
  public input: HTMLInputElement;
  public valueDisplay: HTMLElement;
  private currentValue: number;
  private options: AccessibleSliderOptions;

  constructor(options: AccessibleSliderOptions) {
    this.options = options;
    this.currentValue = options.defaultValue;

    this.element = document.createElement("div");
    this.element.className = "sim-accessible-slider";

    const label = document.createElement("label");
    label.htmlFor = options.id;
    label.className = "sim-slider-label";
    label.textContent = options.label;

    this.valueDisplay = document.createElement("span");
    this.valueDisplay.className = "sim-slider-value";
    this.updateDisplay(options.defaultValue);

    const inputRow = document.createElement("div");
    inputRow.className = "sim-slider-row";

    // Decrement stepper
    const decBtn = document.createElement("button");
    decBtn.type = "button";
    decBtn.className = "sim-stepper-btn";
    decBtn.textContent = "−";
    decBtn.setAttribute("aria-label", `Decrease ${options.label}`);
    decBtn.addEventListener("click", () => this.setValue(this.currentValue - options.step));

    // Range Input
    this.input = document.createElement("input");
    this.input.type = "range";
    this.input.id = options.id;
    this.input.min = options.min.toString();
    this.input.max = options.max.toString();
    this.input.step = options.step.toString();
    this.input.value = options.defaultValue.toString();
    this.input.setAttribute("aria-valuemin", options.min.toString());
    this.input.setAttribute("aria-valuemax", options.max.toString());
    this.input.setAttribute("aria-valuenow", options.defaultValue.toString());
    if (options.unit) {
      this.input.setAttribute("aria-valuetext", `${options.defaultValue} ${options.unit}`);
    }

    this.input.addEventListener("input", () => {
      const val = parseFloat(this.input.value);
      this.setValue(val);
    });

    // Increment stepper
    const incBtn = document.createElement("button");
    incBtn.type = "button";
    incBtn.className = "sim-stepper-btn";
    incBtn.textContent = "+";
    incBtn.setAttribute("aria-label", `Increase ${options.label}`);
    incBtn.addEventListener("click", () => this.setValue(this.currentValue + options.step));

    inputRow.appendChild(decBtn);
    inputRow.appendChild(this.input);
    inputRow.appendChild(incBtn);

    this.element.appendChild(label);
    this.element.appendChild(this.valueDisplay);
    this.element.appendChild(inputRow);
  }

  setValue(val: number): void {
    const clamped = Math.max(this.options.min, Math.min(this.options.max, val));
    this.currentValue = clamped;
    this.input.value = clamped.toString();
    this.input.setAttribute("aria-valuenow", clamped.toString());
    if (this.options.unit) {
      this.input.setAttribute("aria-valuetext", `${clamped} ${this.options.unit}`);
    }
    this.updateDisplay(clamped);
    this.options.onChange(clamped);
  }

  getValue(): number {
    return this.currentValue;
  }

  private updateDisplay(val: number): void {
    const unitStr = this.options.unit ? ` ${this.options.unit}` : "";
    this.valueDisplay.textContent = `${val.toFixed(2)}${unitStr}`;
  }
}
