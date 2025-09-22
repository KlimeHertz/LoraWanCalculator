// js/NavBar.js
export const icons = {
      linedraw: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="6" cy="6" r="2"/>
              <circle cx="18" cy="18" r="2"/>
              <path d="M8 8 L16 16"/>
              <path d="M12 9v3"/>
              <path d="M10.5 10.5h3"/>
              <text x="12" y="29" text-anchor="middle" font-size="3.5" fill="currentColor">Draw Line</text>
            </svg>`,
      editdevice: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="4" y="4" width="10" height="10" rx="2"/>
            <path d="M14.5 13.5 L20 8"/>
            <path d="M13 15.5 L14.5 13.5 L16.5 15.5 L15 17 Z"/>
            <text x="12" y="29" text-anchor="middle" font-size="3.5" fill="currentColor">Edit Device</text>
            </svg>`,
      deletedevice: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 6h18"/>
              <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              <rect x="6" y="6" width="12" height="14" rx="2"/>
              <path d="M10 10v8"/>
              <path d="M14 10v8"/>
              <text x="12" y="29" text-anchor="middle" font-size="3.5" fill="currentColor">Delete Device</text>
            </svg>`,
      linedelete: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <circle cx="6" cy="18" r="2"/>
                    <circle cx="18" cy="6" r="2"/>
                    <path d="M8 16 L16 8"/>
                    <path d="M11 11 L13 13"/>
                    <path d="M13 11 L11 13"/>
                    <text x="12" y="29" text-anchor="middle" font-size="3.5" fill="currentColor">Delete Line</text>
                  </svg>`,
      duplicatedevice: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <rect x="5" y="7" width="9" height="9" rx="2"/>
                    <rect x="10" y="4" width="9" height="9" rx="2"/>
                    <path d="M9 16l-2 2"/>
                    <path d="M15 8l2-2"/>
                    <text x="12" y="29" text-anchor="middle" font-size="3.5" fill="currentColor">Duplicate</text>
                  </svg>`,
      measure: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="3" y="9" width="18" height="6" rx="2"/>
                  <path d="M6 9v3"/>
                  <path d="M9 9v2"/>
                  <path d="M12 9v3"/>
                  <path d="M15 9v2"/>
                  <path d="M18 9v3"/>
                  <text x="12" y="29" text-anchor="middle" font-size="3.5" fill="currentColor">Measure</text>
                </svg>`,
      showhidelab: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/>
                      <circle cx="12" cy="12" r="2.5"/>
                      <path d="M6 6L7 3L8 6"/>
                      <path d="M6.5 5h1"/>
                      <text x="12" y="29" text-anchor="middle" font-size="3.5" fill="currentColor">Labels</text>
                    </svg>`,
      gotocoordinates: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="3"/>
                      <path d="M12 2v4"/>
                      <path d="M12 18v4"/>
                      <path d="M2 12h4"/>
                      <path d="M18 12h4"/>
                      <circle cx="12" cy="12" r="8"/>
                      <text x="12" y="29" text-anchor="middle" font-size="3.5" fill="currentColor">Go to Coords</text>
                    </svg>`                 
};

export class NavBar {
  /**
   * @param {Object} options
   * @param {HTMLElement} options.mount - container element to render into
   * @param {Array<{id:string,label:string,icon:string,onClick?:Function}>} options.items
   * @param {string} [options.activeId]
   */
  constructor({ mount, items = [], activeId = null } = {}) {
    if (!mount) throw new Error("NavBar: 'mount' element is required");
    this.mount = mount;
    this.items = items;
    this.activeId = activeId ?? (items[0]?.id ?? null);
    this.buttons = new Map();
    this._render();
    this._wireKeys();
  }

  _render() {
    // Clean mount
    this.mount.innerHTML = "";
    this.mount.setAttribute("role", "menubar");

    this.items.forEach((it, idx) => {
      const btn = document.createElement("button");
      btn.className = "nav-btn";
      btn.type = "button";
      btn.setAttribute("role", "menuitem");
      btn.setAttribute("aria-label", it.label);
      btn.setAttribute("title", it.label);
      btn.innerHTML = it.icon;
      btn.dataset.id = it.id;
      btn.tabIndex = idx === 0 ? 0 : -1;

      if (it.id === this.activeId) btn.setAttribute("aria-current", "page");

      btn.addEventListener("click", () => {
        this.setActive(it.id);
        if (typeof it.onClick === "function") it.onClick(it);
      });

      this.mount.appendChild(btn);
      this.buttons.set(it.id, btn);
    });
  }

  _wireKeys() {
    this.mount.addEventListener("keydown", (e) => {
      const ids = this.items.map(i => i.id);
      const current = this.getActive();
      const curIdx = Math.max(0, ids.indexOf(current));

      if (e.key === "ArrowRight") {
        e.preventDefault();
        const nextIdx = (curIdx + 1) % ids.length;
        this._focusAndMaybeActivate(ids[nextIdx], e);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        const prevIdx = (curIdx - 1 + ids.length) % ids.length;
        this._focusAndMaybeActivate(ids[prevIdx], e);
      } else if (e.key === "Home") {
        e.preventDefault();
        this._focusAndMaybeActivate(ids[0], e);
      } else if (e.key === "End") {
        e.preventDefault();
        this._focusAndMaybeActivate(ids[ids.length - 1], e);
      } else if (e.key === "Enter" || e.key === " ") {
        // activate focused
        const focusedBtn = document.activeElement;
        if (focusedBtn?.classList.contains("nav-btn")) {
          focusedBtn.click();
        }
      }
    });
  }

  _focusAndMaybeActivate(id, e) {
    const btn = this.buttons.get(id);
    if (!btn) return;
    btn.focus();
    // Do not auto-activate on arrow keys; only focus
  }

  setActive(id) {
    if (!this.buttons.has(id)) return;
    // Remove previous
    if (this.activeId && this.buttons.has(this.activeId)) {
      this.buttons.get(this.activeId).removeAttribute("aria-current");
    }
    // Set new
    this.activeId = id;
    this.buttons.get(id).setAttribute("aria-current", "page");

    // Update tab order (roving tabindex)
    for (const [bid, btn] of this.buttons.entries()) {
      btn.tabIndex = (bid === id) ? 0 : -1;
    }
  }

  getActive() {
    return this.activeId;
  }
}
