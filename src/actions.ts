// Дії користувача в картках. Стан зберігається в атрибутах ARIA,
// які розуміють і CSS, і програми екранного доступу.
import { requireElement } from './dom.js';

// Набір дій скінченний: перелік, тип-об'єднання і функція-перевірка для значення data-action
export const CARD_ACTIONS = ['favorite', 'toggle-description'] as const;
export type CardAction = (typeof CARD_ACTIONS)[number];

export function isCardAction(value: string | undefined): value is CardAction {
  return CARD_ACTIONS.some((action) => action === value);
}

export function toggleFavorite(button: HTMLButtonElement): void {
  const pressed = button.getAttribute('aria-pressed') === 'true';
  button.setAttribute('aria-pressed', String(!pressed));
}

export function toggleDescription(button: HTMLButtonElement, card: HTMLElement): void {
  const description = requireElement('.card__desc', HTMLElement, card);
  const expanded = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!expanded));
  description.hidden = expanded;
  requireElement('.card__action-label', HTMLSpanElement, button).textContent = expanded ? 'Показати опис' : 'Сховати опис';
}

// Вичерпна обробка: дія без case стає помилкою компіляції в гілці default
function runAction(action: CardAction, button: HTMLButtonElement, card: HTMLElement): void {
  switch (action) {
    case 'favorite':
      toggleFavorite(button);
      break;
    case 'toggle-description':
      toggleDescription(button, card);
      break;
    default: {
      const unreachable: never = action;
      throw new Error(`Невідома дія ${String(unreachable)}`);
    }
  }
}

export interface CardActionResult {
  action: CardAction;
  button: HTMLButtonElement;
  card: HTMLElement;
}

// Один делегований обробник на списку: дія визначається атрибутом data-action
// найближчої кнопки, тож він працює і з картками, створеними після реєстрації.
// event.target має тип EventTarget | null (подію може згенерувати не лише елемент),
// тому ціль і знайдена кнопка звужуються instanceof. Список передається параметром
// із замикання точки входу, а не через event.currentTarget, тип якого теж EventTarget | null.
// Повертає виконану дію з кнопкою й карткою або null
export function handleCatalogClick(event: MouseEvent, list: HTMLElement): CardActionResult | null {
  if (!(event.target instanceof Element)) {
    return null;
  }
  const button = event.target.closest('[data-action]');
  if (!(button instanceof HTMLButtonElement) || !list.contains(button)) {
    return null;
  }
  const card = button.closest('.card');
  const action = button.dataset.action;
  if (!(card instanceof HTMLElement) || !isCardAction(action)) {
    return null;
  }
  runAction(action, button, card);
  return { action, button, card };
}
