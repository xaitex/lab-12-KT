// Попередній перегляд створеної або зміненої вправи: картка з ЛР8 і об'єкт у форматі JSON.
import { createCard } from './card.js';
import { requireElement } from './dom.js';
import type { Exercise, ExerciseDraft } from './types/exercise.js';

// Зображення-замінник: вибраний файл без сервера нікуди не завантажується
const PREVIEW_IMAGE = 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48';
const PREVIEW_ALT = 'Ряди гантелей на стійках у залі для силового тренування';

// Картці потрібні поля, яких немає у формі: їх додає копія об'єкта, сам об'єкт не змінюється.
// Тип результату Exercise: компілятор перевіряє, що жодного поля моделі не пропущено
export function toCardItem(id: number, draft: ExerciseDraft): Exercise {
  return {
    ...draft,
    id,
    image: PREVIEW_IMAGE,
    imageAlt: PREVIEW_ALT,
    imageCaption: '',
    biomechanics: [],
    muscles: '',
    equipment: '',
    available: true,
    programLevels: [],
  };
}

export function renderPreview(section: HTMLElement, id: number, draft: ExerciseDraft, template: HTMLTemplateElement): void {
  requireElement('.preview__card', HTMLUListElement, section).replaceChildren(createCard(toCardItem(id, draft), template));
  // textContent: введене користувачем не розбирається як розмітка навіть у перегляді
  requireElement('.preview__json', HTMLPreElement, section).textContent = JSON.stringify({ id, ...draft }, null, 2);
  section.hidden = false;
}
