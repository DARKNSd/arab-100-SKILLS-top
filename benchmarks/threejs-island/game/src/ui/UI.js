export class GameUI {
  constructor(playerController) {
    this.player = playerController;
    this.prompt = document.querySelector("#interaction-prompt");
    this.inventoryPanel = document.querySelector("#inventory-panel");
    this.items = document.querySelector("#inventory-items");
    this.toastElement = document.querySelector("#toast");
    this.toastTimer = 0;
    this.bind();
  }

  bind() {
    document.querySelector("#inventory-toggle").addEventListener("click", () => this.toggleInventory());
    document.querySelector("#inventory-close").addEventListener("click", () => this.toggleInventory(false));
    document.addEventListener("keydown", (event) => {
      if (event.code === "KeyI" && !event.repeat) this.toggleInventory();
    });
    document.querySelector("#mobile-jump").addEventListener("click", () => this.player.jump());
    this.bindJoystick();
  }

  bindJoystick() {
    const base = document.querySelector("#joystick");
    const knob = document.querySelector("#joystick-knob");
    let pointerId = null;
    const update = (event) => {
      const rect = base.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const max = rect.width * 0.34;
      const length = Math.hypot(dx, dy);
      const scale = length > max ? max / length : 1;
      const x = dx * scale;
      const y = dy * scale;
      knob.style.transform = `translate(${x}px, ${y}px)`;
      this.player.setMobileInput(x / max, -y / max);
    };
    base.addEventListener("pointerdown", (event) => {
      pointerId = event.pointerId;
      base.setPointerCapture(pointerId);
      update(event);
    });
    base.addEventListener("pointermove", (event) => { if (event.pointerId === pointerId) update(event); });
    const release = (event) => {
      if (event.pointerId !== pointerId) return;
      pointerId = null;
      knob.style.transform = "translate(0, 0)";
      this.player.setMobileInput(0, 0);
    };
    base.addEventListener("pointerup", release);
    base.addEventListener("pointercancel", release);
  }

  toggleInventory(force) {
    const open = typeof force === "boolean" ? force : this.inventoryPanel.hidden;
    this.inventoryPanel.hidden = !open;
    this.player.setInputEnabled(!open);
    if (open) this.renderInventory(this.state);
  }

  setState(state) {
    this.state = state;
    const progress = state.getObjectiveProgress();
    for (const key of ["wood", "stone", "crystal"]) {
      document.querySelector(`#${key}-count`).textContent = `${progress[key].current} / ${progress[key].required}`;
    }
    this.renderInventory(state);
  }

  renderInventory(state) {
    if (!state) return;
    const labels = { wood: "Wood", stone: "Stone", crystal: "Crystal" };
    this.items.innerHTML = Object.entries(state.inventory).map(([key, count]) =>
      `<div class="inventory-item"><span class="inventory-icon ${key}"></span><span>${labels[key]}</span><b>${count}</b></div>`
    ).join("");
    this.items.querySelectorAll(".inventory-item").forEach((element) => {
      element.setAttribute("aria-label", element.textContent.trim());
    });
    document.querySelector("#inventory-total").textContent = Object.values(state.inventory).reduce((sum, count) => sum + count, 0);
  }

  showPrompt(text) {
    this.prompt.textContent = text;
    this.prompt.hidden = false;
  }

  hidePrompt() {
    this.prompt.hidden = true;
  }

  toast(message) {
    this.toastElement.textContent = message;
    this.toastElement.classList.add("visible");
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastElement.classList.remove("visible"), 2200);
  }
}