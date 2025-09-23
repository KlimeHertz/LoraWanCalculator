const bar = document.querySelector('.edgebar');
const hotzone = document.querySelector('.edgebar-hotzone');
const REVEAL_DISTANCE = parseInt(getComputedStyle(document.documentElement)
                        .getPropertyValue('--edgebar-reveal-distance')) || 24;
let hideTimer = null;
let pinnedVisible = false;
const showBar = () => {
  if (!bar.classList.contains('edgebar--visible')) {
    bar.classList.add('edgebar--visible');
  }
  clearTimeout(hideTimer);
};
const scheduleHide = (delay = 350) => {
  if (pinnedVisible) return;
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    if (!bar.matches(':hover') && !document.activeElement.closest('.edgebar')) {
      bar.classList.remove('edgebar--visible');
    }
  }, delay);
};
// Reveal when pointer is near the right edge
const onMove = (e) => {
  const dist = window.innerWidth - e.clientX;
  if (dist <= REVEAL_DISTANCE) showBar();
  else if (!bar.matches(':hover')) scheduleHide(200);
};
// Keep shown while interacting
bar.addEventListener('mouseenter', showBar);
bar.addEventListener('mouseleave', () => scheduleHide(300));
bar.addEventListener('focusin', showBar);
bar.addEventListener('focusout', () => scheduleHide(300));
// Touch support via hotzone
['touchstart','pointerdown'].forEach(evt =>
  hotzone.addEventListener(evt, () => showBar(), {passive:true})
);
// Optional: pin/unpin with keyboard (Ctrl/Cmd+Shift+E)
window.addEventListener('keydown', (e) => {
  const mod = e.ctrlKey || e.metaKey;
  if (mod && e.shiftKey && (e.key === 'E' || e.key === 'e')) {
    pinnedVisible = !pinnedVisible;
    if (pinnedVisible) showBar();
    else scheduleHide(0);
  }
});
// Global pointer monitor (throttled via requestAnimationFrame)
let raf = null;
window.addEventListener('mousemove', (e) => {
  if (raf) return;
  raf = requestAnimationFrame(() => { onMove(e); raf = null; });
});
// Dispatch a custom event when icons are clicked
bar.addEventListener('click', (e) => {
  const btn = e.target.closest('.edgebar-btn');
  if (!btn) return;
  const action = btn.dataset.action;
  const id = btn.dataset.itemId;
  const event = new CustomEvent('edgebar:action', { detail: { action:action,id:id }, bubbles: true });
  btn.dispatchEvent(event);
});

export function disableAllEdgeBar(){
  const buttons = document.querySelectorAll('.edgebar-btn');
  buttons.forEach(btn => btn.setAttribute('disabled', 'true'));
}

export function enableAllEdgeBar(){
  const buttons = document.querySelectorAll('.edgebar-btn');
  buttons.forEach(btn => btn.removeAttribute('disabled'));
}
