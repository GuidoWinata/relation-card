export const QUESTION_COUNT = 60;

const categories = new Set([
  'emotional_connection',
  'honesty_vulnerability',
  'trust_loyalty',
  'conflict_repair',
  'identity_boundaries',
  'commitment_growth',
  'future_uncertainty',
]);

function normalize(text) {
  return text.normalize('NFKC').replace(/\s+/gu, ' ').trim().toLocaleLowerCase('id-ID');
}

export function validateQuestions(questions) {
  if (!Array.isArray(questions) || questions.length !== QUESTION_COUNT) {
    throw new Error('Dek harus berisi tepat 60 pertanyaan.');
  }

  const byId = new Map();
  const texts = new Set();
  for (const question of questions) {
    if (!question || typeof question.id !== 'string' || !question.id.trim() ||
        !categories.has(question.category) || typeof question.text !== 'string') {
      throw new Error('Format pertanyaan tidak valid.');
    }

    const id = question.id.trim();
    const normalized = normalize(question.text);
    if (!normalized || byId.has(id) || texts.has(normalized)) {
      throw new Error('Pertanyaan kosong atau duplikat.');
    }

    byId.set(id, question.text.trim());
    texts.add(normalized);
  }
  return byId;
}

export class Deck {
  constructor(questions) {
    this.questions = questions;
    this.order = [...questions.keys()];
    for (let index = this.order.length - 1; index > 0; index -= 1) {
      const other = Math.floor(Math.random() * (index + 1));
      [this.order[index], this.order[other]] = [this.order[other], this.order[index]];
    }
    this.index = 0;
    this.revealedIds = new Set();
  }

  get currentId() { return this.order[this.index]; }
  get text() { return this.questions.get(this.currentId); }
  get revealed() { return this.revealedIds.has(this.currentId); }
  get remaining() { return this.order.length - this.index - 1; }

  reveal() {
    this.revealedIds.add(this.currentId);
  }

  canNavigate(action) {
    switch (action) {
      case 'previous': return this.index > 0;
      case 'next': return this.revealed;
      case 'skip': return true;
      default: return false;
    }
  }

  navigate(action) {
    if (!this.canNavigate(action)) return 'playing';
    if (action === 'previous') {
      this.index -= 1;
    } else if (this.remaining > 0) {
      this.index += 1;
    } else {
      return 'completed';
    }
    return 'playing';
  }
}
