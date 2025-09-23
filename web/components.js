// InfoBox.js — a tiny, dependency-free input box component.
// Usage example at the bottom of this message.

export class InfoBox {
  /**
   * @param {Object} opts
   * @param {HTMLElement} [opts.mount] - If provided, renders inline inside this element; otherwise renders as a modal overlay in <body>.
   * @param {string} [opts.title="Enter info"] - Box title.
   * @param {Array<Object>} opts.fields - Field definitions (see below).
   * @param {string} [opts.submitText="Submit"]
   * @param {string} [opts.cancelText="Cancel"]
   * @param {boolean} [opts.autoFocus=true] - Focus first input on show().
   * @param {Function} [opts.onSubmit] - (values:Object, event:SubmitEvent) => void|Promise<void>
   * @param {Function} [opts.onCancel] - (event) => void
   * 
   * Field object shape:
   * { name: "email", label: "Email", type: "text"|"number"|"password"|"email"|"textarea"|"select"|"checkbox"|"date"|"time", editable:boolean,
   *   placeholder, value, required, pattern, min, max, step, rows, options:[{value,label}], validate:(value, allValues)=>string|void }
   */
  constructor(opts = {}, bridge) {
    this.opts = Object.assign(
      {
        title: "Enter info",
        fields: [],
        submitText: "Submit",
        cancelText: "Cancel",
        autoFocus: true,
      },
      opts
    );

    if (!Array.isArray(this.opts.fields)) {
      throw new Error("InfoBox: 'fields' must be an array");
    }

    this.isModal = !this.opts.mount;
    this.values = {};
    this.pythonBridge = bridge
    this._build();
  }

  // ---------- Public API ----------
  show(initialValues = {}) {
    // preset values
    for (const f of this.opts.fields) {
      const v = initialValues[f.name];
      if (v !== undefined) this._setFieldValue(f.name, v);
    }

    if (this.isModal) {
      document.body.appendChild(this.overlay);
      requestAnimationFrame(() => this.overlay.classList.add("ibx-open"));
    } else {
      this.opts.mount.appendChild(this.root);
      requestAnimationFrame(() => this.root.classList.add("ibx-inline-open"));
    }

    if (this.opts.autoFocus) {
      const firstInput = this.form.querySelector(
        "input:not([type=hidden]):not([disabled]), textarea, select, button"
      );
      firstInput?.focus();
    }
    // trap focus for modal
    if (this.isModal) {
      this._focusHandler = (e) => this._trapFocus(e);
      document.addEventListener("keydown", this._focusHandler);
    }
  }

  hide() {
    if (this.isModal) {
      this.overlay.classList.remove("ibx-open");
      this.overlay.addEventListener(
        "transitionend",
        () => this.overlay.remove(),
        { once: true }
      );
      document.removeEventListener("keydown", this._focusHandler);
    } else {
      this.root.classList.remove("ibx-inline-open");
      this.root.addEventListener(
        "transitionend",
        () => this.root.remove(),
        { once: true }
      );
    }
  }

  destroy() {
    this.hide();
    this._styleTag?.remove();
  }

  getValues() {
    const out = {};
    for (const f of this.opts.fields) {
      out[f.name] = this._getFieldValue(f.name);
    }
    return out;
  }

  setError(fieldName, message) {
    const row = this.form.querySelector(`[data-name="${CSS.escape(fieldName)}"]`);
    if (!row) return;
    const err = row.querySelector(".ibx-error");
    err.textContent = message || "";
    row.classList.toggle("ibx-has-error", !!message);
  }

  setActive(state = true) {
    this.form.querySelectorAll("input, textarea, select, button").forEach(el => {
      if (el.dataset.lockable === "false") return;
      el.disabled = !state;
    });
  }

  // ---------- DOM build ----------
  _build() {
    // inject styles once per document
    const STYLE_ID = "ibx-styles";
    if (!document.getElementById(STYLE_ID)) {
      const css = `
                .ibx-overlay{position:fixed;inset:0;background:rgba(2,6,23,.55);display:grid;place-items:center;opacity:0;transition:opacity .15s ease;z-index:9999}
                .ibx-overlay.ibx-open{opacity:1}

                /* Responsive sizing with clamp() + viewport units */
                .ibx-root{
                  /* CSS vars so you can override from JS if needed */
                  --ibx-w-min: 300px;
                  --ibx-w-ideal: 92vw;
                  --ibx-w-max: 680px;
                  --ibx-h-max: 85vh;

                  background:#0b1327;border:1px solid #1f2937;color:#e2e8f0;
                  border-radius:14px;box-shadow:0 20px 50px rgba(0,0,0,.35);
                  width: clamp(var(--ibx-w-min), var(--ibx-w-ideal), var(--ibx-w-max));
                  max-height: var(--ibx-h-max);

                  /* Make header/body/footer stack and allow body to scroll */
                  display:flex;flex-direction:column;
                  opacity:0;transform:translateY(8px);
                  transition:opacity .15s ease,transform .15s ease;
                }
                .ibx-overlay.ibx-open .ibx-root{opacity:1;transform:translateY(0)}

                .ibx-inline{opacity:0;transform:translateY(8px);transition:opacity .15s ease,transform .15s ease}
                .ibx-inline.ibx-inline-open{opacity:1;transform:translateY(0)}

                .ibx-hdr{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid #1f2937;flex-shrink:0}
                .ibx-title{font-weight:700}
                .ibx-close{background:transparent;border:0;color:#94a3b8;cursor:pointer;border-radius:10px;width:36px;height:36px}
                .ibx-close:hover{background:#0f172a;color:#e2e8f0}

                .ibx-body{padding:14px 16px;flex:1 1 auto;min-height:0;overflow:auto} /* critical for short screens */

                .ibx-row{display:flex;flex-direction:column;gap:6px;margin-bottom:12px}
                .ibx-row label{font-size:.9rem;color:#cbd5e1}
                .ibx-input,.ibx-select,.ibx-textarea{background:#0a1223;border:1px solid #1f2937;color:#e5e7eb;border-radius:10px;padding:10px 12px;outline:none}
                .ibx-input:focus,.ibx-select:focus,.ibx-textarea:focus{border-color:#0ea5b7;box-shadow:0 0 0 2px rgba(34,211,238,.2)}
                .ibx-checkbox{display:flex;align-items:center;gap:10px}
                .ibx-error{min-height:1em;color:#fca5a5;font-size:.85rem}

                .ibx-ftr{display:flex;justify-content:flex-end;gap:8px;border-top:1px solid #1f2937;padding:12px 16px;flex-shrink:0}
                .ibx-btn{border:1px solid #1f2937;background:#0b1327;color:#cbd5e1;border-radius:10px;padding:9px 14px;cursor:pointer}
                .ibx-btn:hover{background:#0f172a;color:#e2e8f0}
                .ibx-btn.primary{border-color:#0e7490;color:#22d3ee}
                .ibx-row.ibx-has-error .ibx-input,.ibx-row.ibx-has-error .ibx-select,.ibx-row.ibx-has-error .ibx-textarea{border-color:#ef4444}

                /* Small screens: go edge-to-edge and remove rounding */
                @media (max-width: 480px){
                  .ibx-root{
                    --ibx-w-min: 100vw; --ibx-w-ideal: 100vw; --ibx-w-max: 100vw;
                    --ibx-h-max: 100vh;
                    border-radius:0;
                  }
                  .ibx-body{padding:12px}
                  .ibx-hdr,.ibx-ftr{padding:12px}
                }`;
      const style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = css;
      document.head.appendChild(style);
      this._styleTag = style;
    }

    // root nodes
    if (this.isModal) {
      this.overlay = document.createElement("div");
      this.overlay.className = "ibx-overlay";
      this.root = document.createElement("div");
      this.root.className = "ibx-root";
      this.overlay.appendChild(this.root);
    } else {
      this.root = document.createElement("div");
      this.root.className = "ibx-root ibx-inline";
    }

    // header
    const hdr = document.createElement("div");
    hdr.className = "ibx-hdr";
    const title = document.createElement("div");
    title.className = "ibx-title";
    title.textContent = this.opts.title;

    const btnClose = document.createElement("button");
    btnClose.className = "ibx-close";
    btnClose.type = "button";
    btnClose.setAttribute("aria-label", "Close");
    btnClose.innerHTML = "✕";
    btnClose.addEventListener("click", (e) => this._cancel(e));

    hdr.append(title, btnClose);

    // form body
    this.form = document.createElement("form");
    this.form.className = "ibx-form";
    this.form.noValidate = true;

    const body = document.createElement("div");
    body.className = "ibx-body";
    body.appendChild(this.form);

    // footer
    const ftr = document.createElement("div");
    ftr.className = "ibx-ftr";

    const cancel = document.createElement("button");
    cancel.className = "ibx-btn";
    cancel.type = "button";
    cancel.textContent = this.opts.cancelText || "Cancel";
    cancel.addEventListener("click", (e) => this._cancel(e));

    const submit = document.createElement("button");
    submit.className = "ibx-btn primary";
    submit.type = "submit";
    submit.textContent = this.opts.submitText || "Submit";
    submit.addEventListener("click", (e) => {
      this.form.requestSubmit();
    });
    

    ftr.append(cancel, submit);

    // assemble
    this.root.append(hdr, body, ftr);

    // build fields
    this._renderFields();

    // submit handling
    this.root.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        this._cancel(e);
      }
    });

    this.form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const valid = this._validateAll();
      this.pythonBridge.printMessage("Form valid: " + valid);
      if (!valid) return;

      const values = this.getValues();
      try {
        this.setActive(false);
        if (typeof this.opts.onSubmit === "function") {
          await this.opts.onSubmit(values, e);
        }
        this.hide();
      } finally {
        this.setActive(true);
      }
    });

    if (this.isModal) {
      // close when clicking outside the box
      this.overlay.addEventListener("mousedown", (e) => {
        if (e.target === this.overlay) this._cancel(e);
      });
    }
  }

  _renderFields() {
    this.form.innerHTML = "";
    for (const f of this.opts.fields) {
      const row = document.createElement("div");
      row.className = "ibx-row";
      row.dataset.name = f.name;

      // label
      if (f.type !== "checkbox") {
        const label = document.createElement("label");
        label.textContent = f.label ?? f.name;
        label.htmlFor = `ibx_${f.name}`;
        row.appendChild(label);
      }

      if (f.editable === false) {
        f.disabled = true;
      }

      // control
      let control;
      if (f.type === "textarea") {
        control = document.createElement("textarea");
        control.className = "ibx-textarea";
        if (f.rows) control.rows = f.rows;
      } else if (f.type === "select") {
        control = document.createElement("select");
        control.className = "ibx-select";
        (f.options || []).forEach(opt => {
          const o = document.createElement("option");
          o.value = opt.value;
          o.textContent = opt.label ?? opt.value;
          control.appendChild(o);
        });
      } else if (f.type === "checkbox") {
        const wrap = document.createElement("label");
        wrap.className = "ibx-checkbox";
        control = document.createElement("input");
        control.type = "checkbox";
        control.className = "ibx-input";
        wrap.appendChild(control);
        const txt = document.createElement("span");
        txt.textContent = f.label ?? f.name;
        wrap.appendChild(txt);
        row.appendChild(wrap);
      } else {
        control = document.createElement("input");
        control.type = f.type || "text";
        control.className = "ibx-input";
      }

      control.id = `ibx_${f.name}`;
      control.name = f.name;
      control.placeholder = f.placeholder ?? "";
      if (f.value !== undefined) this._applyValue(control, f.type, f.value);
      if (f.required) control.required = true;
      if (f.pattern) control.pattern = f.pattern;
      if (f.min !== undefined) control.min = f.min;
      if (f.max !== undefined) control.max = f.max;
      if (f.step !== undefined) control.step = f.step;
      if (f.disabled) control.disabled = true;

      if (f.type !== "checkbox" && f.type !== "select" && f.type !== "textarea") {
        control.inputMode = (f.type === "number") ? "decimal" : "text";
      }

      if (f.type !== "checkbox") row.appendChild(control);

      const err = document.createElement("div");
      err.className = "ibx-error";
      row.appendChild(err);

      // live validation clear
      control.addEventListener("input", () => this.setError(f.name, ""));

      this.form.appendChild(row);
    }
  }

  // ---------- helpers ----------
  _getFieldValue(name) {
    const el = this.form.querySelector(`#ibx_${CSS.escape(name)}`);
    const fieldDef = this.opts.fields.find(x => x.name === name);
    if (!el && fieldDef?.type === "checkbox") {
      // checkbox stored inside label wrapper
      const cb = this.form.querySelector(`[data-name="${CSS.escape(name)}"] input[type="checkbox"]`);
      return !!cb?.checked;
    }
    if (!fieldDef) return el?.value;

    switch (fieldDef.type) {
      case "number":
        return el.value === "" ? null : Number(el.value);
      case "checkbox":
        return !!this.form.querySelector(`[data-name="${CSS.escape(name)}"] input[type="checkbox"]`)?.checked;
      default:
        return el?.value ?? null;
    }
  }

  _setFieldValue(name, value) {
    const fieldDef = this.opts.fields.find(x => x.name === name);
    if (!fieldDef) return;
    if (fieldDef.type === "checkbox") {
      const cb = this.form.querySelector(`[data-name="${CSS.escape(name)}"] input[type="checkbox"]`);
      if (cb) cb.checked = !!value;
      return;
    }
    const el = this.form.querySelector(`#ibx_${CSS.escape(name)}`);
    if (el) this._applyValue(el, fieldDef.type, value);
  }

  _applyValue(el, type, value) {
    if (type === "number") {
      el.value = (value ?? "") === "" ? "" : String(value);
    } else {
      el.value = value ?? "";
    }
  }

  _validateAll() {
    let ok = true;
    const all = this.getValues();

    for (const f of this.opts.fields) {
      this.setError(f.name, "");
      const v = all[f.name];

      // native required
      if (f.required && (v === "" || v === null || (f.type === "checkbox" && !v))) {
        this.setError(f.name, "Required");
        ok = false;
        continue;
      }
      // native pattern (only for string-like)
      if (f.pattern && typeof v === "string" && v) {
        const re = new RegExp(f.pattern);
        if (!re.test(v)) {
          this.setError(f.name, "Invalid format");
          ok = false;
          continue;
        }
      }
      // min/max for numbers
      if (f.type === "number" && v !== null) {
        if (f.min !== undefined && v < Number(f.min)) {
          this.setError(f.name, `Must be ≥ ${f.min}`);
          ok = false;
          continue;
        }
        if (f.max !== undefined && v > Number(f.max)) {
          this.setError(f.name, `Must be ≤ ${f.max}`);
          ok = false;
          continue;
        }
      }
      // custom validate
      if (typeof f.validate === "function") {
        const msg = f.validate(v, all);
        if (typeof msg === "string" && msg) {
          this.setError(f.name, msg);
          ok = false;
          continue;
        }
      }
    }
    return ok;
  }

  _cancel(e) {
    if (typeof this.opts.onCancel === "function") this.opts.onCancel(e);
    this.hide();
  }

  _trapFocus(e) {
    if (e.key !== "Tab") return;
    const focusables = this.root.querySelectorAll(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex="0"]'
    );
    if (!focusables.length) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
}
