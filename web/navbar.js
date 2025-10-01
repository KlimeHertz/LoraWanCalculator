import { enumStates,enumActionNotification } from './observer.js';

export class SideNavBar {
  constructor(options = {}, observer) {
    this.observer = observer;
    this.bar = document.querySelector(options.barSelector || '.edgebar');
    this.hotzone = document.querySelector(options.hotzoneSelector || '.edgebar-hotzone');
    this.REVEAL_DISTANCE = options.revealDistance ||
      parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--edgebar-reveal-distance')) || 24;
    this.hideTimer = null;
    this.pinnedVisible = false;
    this.raf = null;
    this._bindEvents();
  }

  attachObserver(observer) {
    this.observer = observer;
  }

  showBar() {
    if (!this.bar.classList.contains('edgebar--visible')) {
      this.bar.classList.add('edgebar--visible');
    }
    clearTimeout(this.hideTimer);
  }

  scheduleHide(delay = 350) {
    if (this.pinnedVisible) return;
    clearTimeout(this.hideTimer);
    this.hideTimer = setTimeout(() => {
      if (!this.bar.matches(':hover') && !document.activeElement.closest('.edgebar')) {
        this.bar.classList.remove('edgebar--visible');
      }
    }, delay);
  }

  onMove(e) {
    const dist = window.innerWidth - e.clientX;
    if (dist <= this.REVEAL_DISTANCE) this.showBar();
    else if (!this.bar.matches(':hover')) this.scheduleHide(200);
  }

  _bindEvents() {
    // Mouse and focus events
    this.bar.addEventListener('mouseenter', () => this.showBar());
    this.bar.addEventListener('mouseleave', () => this.scheduleHide(300));
    this.bar.addEventListener('focusin', () => this.showBar());
    this.bar.addEventListener('focusout', () => this.scheduleHide(300));

    // Touch support via hotzone
    ['touchstart', 'pointerdown'].forEach(evt =>
      this.hotzone.addEventListener(evt, () => this.showBar(), { passive: true })
    );

    // Pin/unpin with keyboard (Ctrl/Cmd+Shift+E)
    window.addEventListener('keydown', (e) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.shiftKey && (e.key === 'E' || e.key === 'e')) {
        this.pinnedVisible = !this.pinnedVisible;
        if (this.pinnedVisible) this.showBar();
        else this.scheduleHide(0);
      }
    });

    // Global pointer monitor (throttled via requestAnimationFrame)
    window.addEventListener('mousemove', (e) => {
      if (this.raf) return;
      this.raf = requestAnimationFrame(() => { this.onMove(e); this.raf = null; });
    });

    // Dispatch a custom event when icons are clicked
    this.bar.addEventListener('click', (e) => {
      const btn = e.target.closest('.edgebar-btn');
      if (!btn) return;
      this.observer.navBarActionEventTriggered(enumStates.addMarkerState,enumActionNotification.addMarkerState);
      const action = btn.dataset.action;
      const id = btn.dataset.itemId;
      const event = new CustomEvent('edgebar:action', { detail: { action, id }, bubbles: true });
      btn.dispatchEvent(event);
    });
  }
}

export function disableAllEdgeBar(){
  const buttons = document.querySelectorAll('.edgebar-btn');
  buttons.forEach(btn => btn.setAttribute('disabled', 'true'));
}

export function enableAllEdgeBar(){
  const buttons = document.querySelectorAll('.edgebar-btn');
  buttons.forEach(btn => btn.removeAttribute('disabled'));
}
