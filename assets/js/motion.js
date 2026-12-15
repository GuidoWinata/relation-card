const preference = matchMedia('(prefers-reduced-motion: reduce)');
const styles = getComputedStyle(document.documentElement);
const duration = (name) => parseFloat(styles.getPropertyValue(`--${name}-time`));

export class Motion {
  constructor(onLockChange) {
    this.onLockChange = onLockChange;
    this.active = new Set();
    this.locked = false;
    preference.addEventListener('change', () => this.cancel());
  }

  async run(work) {
    if (this.locked) return;
    this.locked = true;
    this.onLockChange();
    try {
      await work();
    } finally {
      this.locked = false;
      this.onLockChange();
    }
  }

  cancel() {
    for (const animation of this.active) animation.cancel();
  }

  async track(animation) {
    this.active.add(animation);
    try {
      await animation.finished;
    } catch (error) {
      if (error.name !== 'AbortError') throw error;
    } finally {
      this.active.delete(animation);
    }
  }

  animate(element, keyframes, name, easing = 'cubic-bezier(.22,.7,.2,1)') {
    if (preference.matches || !element.animate) return Promise.resolve();
    const animation = element.animate(keyframes, { duration: duration(name), easing });
    return this.track(animation);
  }

  flip(faces) {
    const transition = faces.getAnimations?.().find((animation) => animation.transitionProperty === 'transform');
    return transition ? this.track(transition) : Promise.resolve();
  }

  shuffle(card, layers) {
    const animations = layers.map((layer, index) => {
      const rest = getComputedStyle(layer).transform;
      const side = index % 2 ? 1 : -1;
      return this.animate(layer, [
        { transform: rest },
        { transform: `translate(${side * (11 + index * 3)}%, ${index % 2 ? 3 : -6}%) rotate(${side * 13}deg)`, offset: .5 },
        { transform: rest },
      ], 'shuffle');
    });

    return Promise.all([
      ...animations,
      this.animate(card, [
        { transform: 'none' },
        { transform: 'translateY(-5%) rotate(-5deg) scale(1.035)', offset: .47 },
        { transform: 'none' },
      ], 'shuffle'),
    ]);
  }

  draw(card, direction = 0) {
    return this.animate(card, [
      { transform: `translate(${direction * 8}%, 5%) scale(.95)`, opacity: .45 },
      { transform: 'translateY(-2%) scale(1.012)', opacity: 1, offset: .65 },
      { transform: 'none', opacity: 1 },
    ], 'draw');
  }

  exit(card, direction) {
    return this.animate(card, [
      { transform: getComputedStyle(card).transform, opacity: 1 },
      { transform: `translateX(${direction * 48}%) rotate(${direction * 11}deg)`, opacity: 0 },
    ], 'exit', 'cubic-bezier(.45,.08,.6,1)');
  }

  returnCard(card, from) {
    return this.animate(card, [
      { transform: from },
      { transform: 'translateX(-1%) rotate(-.3deg)', offset: .72 },
      { transform: 'none' },
    ], 'return');
  }

  completion(section) {
    return this.animate(section, [
      { transform: 'translateY(9px)', opacity: 0 },
      { transform: 'none', opacity: 1 },
    ], 'completion');
  }
}
