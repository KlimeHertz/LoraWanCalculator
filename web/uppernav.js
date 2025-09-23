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

// js/NavBar.js (message-only)
export class NavBar {
  /**
   * @param {Object} options
   * @param {HTMLElement} options.mount
   * @param {Array<{id:string,label:string,icon:string,onClick?:Function}>} options.items
   * @param {string} [options.activeId]
   * @param {number} [options.defaultDuration=3500]  // ms; 0 = stay until cleared
   * @param {"polite"|"assertive"} [options.ariaLive="polite"]
   */
  constructor({ mount, items = [], activeId = null, defaultDuration = 3500, ariaLive = "polite" } = {}) {
    if (!mount) throw new Error("NavBar: 'mount' element is required");
    this.mount = mount;
    this.items = items;
    this.activeId = activeId ?? (items[0]?.id ?? null);
    this.defaultDuration = defaultDuration;
    this.ariaLive = ariaLive;
    this.buttons = new Map();
    this._queue = [];
    this._timer = null;

    this._render();
    this._wireKeys();
    //this._wireOutsideClicks();
  }

  // ---------- public: icons ----------
  setActive(id) {
    if (!this.buttons.has(id)) return;
    if (this.activeId && this.buttons.has(this.activeId)) {
      this.buttons.get(this.activeId).removeAttribute("aria-current");
    }
    this.activeId = id;
    this.buttons.get(id).setAttribute("aria-current", "page");
    for (const [bid, btn] of this.buttons.entries()) btn.tabIndex = (bid === id) ? 0 : -1;
  }
  getActive() { return this.activeId; }

  // ---------- public: messaging ----------
  /**
   * Show a message in the center info zone.
   * @param {string} text
   * @param {{variant?:"info"|"success"|"warn"|"error", duration?:number}} [opts]
   */
  notify(text, opts = {}) {
    const { variant = "info", duration = this.defaultDuration } = opts;
    this._queue.push({ text, variant, duration });
    if (!this._showing) this._dequeueAndShow();
  }

  /** Immediately clears the current message and queue. */
  clearMessages() {
    this._queue = [];
    this._hideInfo(true);
  }

  attachObserver(observer){
    this.observer = observer;
  }

  disableAllExceptActive() {
    for (const [id, btn] of this.buttons.entries()) {
      const keepEnabled = (this.activeId && id === this.activeId);
      btn.disabled = !keepEnabled;
      btn.setAttribute("aria-disabled", String(!keepEnabled));
      // keep tabbing only on the active one
      btn.tabIndex = keepEnabled ? 0 : -1;
    }
}

  enableAll() {
    for (const [id, btn] of this.buttons.entries()) {
      btn.disabled = false;
      btn.setAttribute("aria-disabled", "false");
      btn.tabIndex = (this.activeId && id === this.activeId) ? 0 : -1;
    }
}

  // ---------- internal ----------
  _render() {
    this.mount.innerHTML = "";
    this.mount.classList.add("nav-ui");

    // left brand spacer (optional)
    const spacerLeft = document.createElement("div");
    spacerLeft.style.width = "1px"; spacerLeft.style.opacity = 0;
    this.mount.appendChild(spacerLeft);

    // info zone (aria-live for screen readers)
    this.infoEl = document.createElement("div");
    this.infoEl.className = "info-zone info";
    this.infoEl.setAttribute("aria-live", this.ariaLive);
    this.infoText = document.createElement("div");
    this.infoText.className = "info-text";
    this.infoEl.appendChild(this.infoText);
    this.mount.appendChild(this.infoEl);

    // right icons
    this.iconsWrap = document.createElement("div");
    this.iconsWrap.className = "nav-group";
    this.mount.appendChild(this.iconsWrap);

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
      this.iconsWrap.appendChild(btn);
      this.buttons.set(it.id, btn);
    });
  }

  _wireKeys() {
    // arrow key roving for icon buttons
    this.mount.addEventListener("keydown", (e) => {
      const ids = this.items.map(i => i.id);
      if (!ids.length) return;
      const current = this.getActive();
      const curIdx = Math.max(0, ids.indexOf(current));
      if (e.key === "ArrowRight") {
        e.preventDefault(); this._focus(ids[(curIdx + 1) % ids.length]);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault(); this._focus(ids[(curIdx - 1 + ids.length) % ids.length]);
      }
    });
  }

  clearActive() {
    if (this.activeId && this.buttons.has(this.activeId)) {
      this.buttons.get(this.activeId).removeAttribute("aria-current");
    }
    this.activeId = null;
    // no icon is “current”; make them unfocusable via roving tabindex
    for (const [, btn] of this.buttons.entries()) btn.tabIndex = -1;
    this.clearMessages();
    }

  _wireOutsideClicks() {
  // Use pointerdown so it fires before focus changes; fallback to mousedown if needed
  this._outsideHandler = (e) => {
    // If the click target is NOT inside the icons wrapper, clear selection
    if (!this.iconsWrap.contains(e.target)) {
      this.clearActive();
    }
  };
  document.addEventListener("pointerdown", this._outsideHandler, true);
  }
  _focus(id){ const btn = this.buttons.get(id); if (btn) btn.focus(); }

  _dequeueAndShow() {
    const next = this._queue.shift();
    if (!next) { this._showing = false; return; }
    this._showing = true;
    this._setInfo(next.text, next.variant);
    this._showInfo();

   /* if (this._timer) clearTimeout(this._timer);
    if (next.duration > 0) {
      this._timer = setTimeout(() => {
        this._hideInfo();
        // show next after transition
        setTimeout(() => this._dequeueAndShow(), 170);
      }, next.duration);
    } else {
      // persist until cleared; still allow queue to proceed when cleared
      this._timer = null;}*/
  }

  _setInfo(text, variant) {
    this.infoText.textContent = text ?? "";
    this.infoEl.classList.remove("info", "success", "warn", "error");
    this.infoEl.classList.add(variant || "info");
  }

  _showInfo()  { this.infoEl.classList.add("show"); }

  _hideInfo(immediate = false) {
    if (immediate) {
      this.infoEl.classList.remove("show");
      this._showing = false;
      return;
    }
    this.infoEl.classList.remove("show");
    // wait for CSS transition before marking not showing
    setTimeout(() => { this._showing = false; }, 160);
  }
}


export function dispatchUpperNavBarEvent(action, id=null) {
  const event = new CustomEvent('upperbar:action', { detail: { action:action,id:id }, bubbles: true });
  window.dispatchEvent(event);
}