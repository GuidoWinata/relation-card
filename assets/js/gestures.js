const INTENT_DISTANCE = 9;

export function bindGestures(card, { enabled, swipe, returnCard }) {
  let pointer = null;
  let frame = 0;
  let suppressClick = false;

  function paint() {
    frame = 0;
    if (!pointer) return;
    const offset = Math.max(-pointer.width, Math.min(pointer.width, pointer.offset));
    const angle = offset / pointer.width * 12;
    card.style.setProperty('--drag-transform', `translateX(${offset}px) rotate(${angle}deg)`);
  }

  function clear() {
    const previous = pointer;
    pointer = null;
    cancelAnimationFrame(frame);
    frame = 0;
    card.style.removeProperty('--drag-transform');
    if (previous && card.hasPointerCapture(previous.id)) {
      card.releasePointerCapture(previous.id);
    }
  }

  function finish(event, cancelled = false) {
    if (!pointer || (event && event.pointerId !== pointer.id)) return;
    const dragged = pointer.axis === 'horizontal';
    if (cancelled || dragged) suppressClick = true;

    if (!cancelled && dragged) {
      pointer.offset = event.clientX - pointer.x;
      cancelAnimationFrame(frame);
      paint();
      const threshold = Math.max(56, pointer.width * .25);
      if (Math.abs(pointer.offset) >= threshold && swipe(pointer.offset < 0 ? 'next' : 'previous')) {
        clear();
        return;
      }
    }

    const from = dragged ? getComputedStyle(card).transform : 'none';
    clear();
    if (dragged) returnCard(from);
  }

  card.addEventListener('pointerdown', (event) => {
    if (!enabled() || !event.isPrimary || event.button !== 0 || pointer) return;
    suppressClick = false;
    pointer = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      width: card.getBoundingClientRect().width, offset: 0, axis: null,
    };
  });

  window.addEventListener('pointerdown', (event) => {
    if (pointer && event.pointerId !== pointer.id) finish(null, true);
  }, { capture: true, passive: true });

  window.addEventListener('pointermove', (event) => {
    if (!pointer || event.pointerId !== pointer.id || pointer.axis === 'vertical') return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;

    if (!pointer.axis) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < INTENT_DISTANCE) return;
      suppressClick = true;
      if (Math.abs(dx) < Math.abs(dy) * 1.25) {
        pointer.axis = 'vertical';
        return;
      }
      pointer.axis = 'horizontal';
      card.setPointerCapture(event.pointerId);
    }

    pointer.offset = dx;
    if (!frame) frame = requestAnimationFrame(paint);
  }, { passive: true });

  window.addEventListener('pointerup', (event) => finish(event));
  window.addEventListener('pointercancel', (event) => finish(event, true));
  window.addEventListener('blur', () => finish(null, true));
  window.addEventListener('resize', () => finish(null, true));
  card.addEventListener('lostpointercapture', (event) => {
    if (event.target === card) finish(event, true);
  });

  card.addEventListener('click', (event) => {
    if (suppressClick && event.detail !== 0) {
      event.preventDefault();
      event.stopImmediatePropagation();
      suppressClick = false;
    }
  }, true);

  return { clear };
}
