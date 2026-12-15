import { Deck, QUESTION_COUNT, validateQuestions } from './deck.js';
import { bindGestures } from './gestures.js';
import { Motion } from './motion.js';

const byId = (id) => document.getElementById(id);
const screens = ['welcome', 'loading', 'deck', 'completion', 'error'].map(byId);
const card = byId('card');
const faces = byId('faces');
const front = byId('front');
const question = byId('question');
const hint = byId('card-hint');
const reveal = byId('reveal');
const layers = byId('layers');
const restart = byId('restart');
const dialog = byId('restart-dialog');
const navigation = ['previous', 'next', 'skip'].map(byId);
const controls = [byId('start'), byId('retry'), byId('again'), byId('last'), restart, reveal, ...navigation];
const touchInput = matchMedia('(pointer: coarse)');
const maxLayers = 3;

let phase = 'welcome';
let questions;
let deck;

function syncControls() {
  for (const control of controls) {
    if (motion.locked) control.setAttribute('aria-disabled', 'true');
    else control.removeAttribute('aria-disabled');
  }
  if (!deck) return;
  for (const control of navigation) {
    control.disabled = !deck.canNavigate(control.id);
  }
}

const motion = new Motion(syncControls);

function show(screen, nextPhase = screen) {
  phase = nextPhase;
  for (const section of screens) section.hidden = section.id !== screen;
}

function focus(element) {
  element.focus({ preventScroll: true });
  const bounds = element.getBoundingClientRect();
  if (bounds.top < 0 || bounds.bottom > innerHeight) {
    element.scrollIntoView({ block: 'nearest' });
  }
}

function updateHint() {
  if (front.inert) {
    hint.textContent = touchInput.matches ? 'Ketuk kartu untuk membukanya.' : 'Klik kartu untuk membukanya.';
  } else {
    hint.textContent = touchInput.matches
      ? 'Geser ke kiri untuk lanjut, ke kanan untuk kembali.'
      : 'Seret kartu atau gunakan tombol navigasi.';
  }
}

touchInput.addEventListener('change', updateHint);

function setFace(isRevealed, animate = false) {
  faces.classList.toggle('without-flip', !animate || !faces.getAnimations);
  faces.classList.toggle('is-revealed', isRevealed);
  reveal.setAttribute('aria-hidden', String(isRevealed));
  reveal.inert = isRevealed;
  reveal.tabIndex = isRevealed ? -1 : 0;
  front.setAttribute('aria-hidden', String(!isRevealed));
  front.inert = !isRevealed;
  updateHint();
}

function updateLayers() {
  const count = Math.min(maxLayers, deck.remaining);
  while (layers.children.length > count) layers.lastElementChild.remove();
  while (layers.children.length < count) {
    const layer = document.createElement('div');
    layer.className = 'layer';
    layer.style.setProperty('--depth', layers.children.length + 1);
    layers.append(layer);
  }
}

function renderCard() {
  const text = deck.text;
  question.textContent = text;
  question.toggleAttribute('data-long', text.length > 110);
  setFace(deck.revealed);
  updateLayers();

  const current = String(deck.index + 1).padStart(2, '0');
  const label = `${current} / ${QUESTION_COUNT}`;
  const position = byId('position');
  if (position.textContent !== label) position.textContent = label;
  byId('progress').value = deck.index + 1;
  syncControls();
}

function focusCard() {
  focus(deck.revealed ? question : reveal);
}

function startSession() {
  return motion.run(async () => {
    if (!questions) {
      show('loading');
      focus(byId('loading-title'));
      try {
        const response = await fetch(new URL('../../data/questions.json', import.meta.url), { cache: 'no-cache' });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        questions = validateQuestions(await response.json());
      } catch {
        show('error');
        focus(byId('error-title'));
        return;
      }
    }

    gestures.clear();
    deck = new Deck(questions);
    show('deck', 'shuffling');
    renderCard();
    focusCard();
    await motion.shuffle(card, [...layers.children]);
    await motion.draw(card);
    phase = 'playing';
  });
}

function canPlay() {
  return phase === 'playing' && !motion.locked && !dialog.open;
}

function navigate(action) {
  if (!canPlay() || !deck.canNavigate(action)) return false;

  void motion.run(async () => {
    const direction = action === 'previous' ? 1 : -1;
    const exit = motion.exit(card, direction);
    gestures.clear();
    if (direction < 0 && deck.remaining <= maxLayers) {
      layers.lastElementChild?.classList.add('is-removed');
    }
    await exit;

    if (deck.navigate(action) === 'completed') {
      show('completion', 'completed');
      focus(byId('completion-title'));
      await motion.completion(byId('completion'));
      return;
    }

    renderCard();
    focusCard();
    await motion.draw(card, -direction);
  });
  return true;
}

const gestures = bindGestures(card, {
  enabled: canPlay,
  swipe: navigate,
  returnCard(from) {
    if (canPlay()) void motion.run(() => motion.returnCard(card, from));
  },
});

for (const id of ['start', 'retry', 'again']) {
  byId(id).addEventListener('click', startSession);
}

for (const control of navigation) {
  control.addEventListener('click', () => navigate(control.id));
}

reveal.addEventListener('click', () => {
  if (!canPlay() || deck.revealed) return;
  void motion.run(async () => {
    gestures.clear();
    deck.reveal();
    setFace(true, true);
    syncControls();
    focusCard();
    await motion.flip(faces);
  });
});

restart.addEventListener('click', () => {
  if (!canPlay()) return;
  gestures.clear();
  focus(restart);
  dialog.showModal();
});

dialog.addEventListener('submit', (event) => {
  if (event.submitter?.value !== 'restart') return;
  event.preventDefault();
  dialog.close();
  void startSession();
});

byId('last').addEventListener('click', () => {
  void motion.run(async () => {
    show('deck', 'playing');
    renderCard();
    focusCard();
    await motion.draw(card);
  });
});

card.addEventListener('keydown', (event) => {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    navigate(event.key === 'ArrowLeft' ? 'previous' : 'next');
  }
});

window.addEventListener('resize', () => motion.cancel());
