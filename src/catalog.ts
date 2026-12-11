import { createCard } from './card.js';
import { requireElement } from './dom.js';
import { categoryLabel } from './format.js';
import { createHighlightedText } from './highlight.js';
import type { Exercise } from './types/exercise.js';
import type { FilterState } from './types/filter-state.js';

const NO_DATA_MESSAGE = 'У каталозі ще немає жодної вправи.';

// Текст порожнього стану з умов відбору: «За запитом «жим» у категорії «Руки» вправ не знайдено.»
// Запит користувача потрапляє в DOM лише через textContent
export function describeEmptyResult(state: FilterState): string {
  const conditions: string[] = [];
  const query = state.query.trim();
  if (query !== '') {
    conditions.push(`за запитом «${query}»`);
  }
  if (state.category !== 'all') {
    conditions.push(`у категорії «${categoryLabel(state.category)}»`);
  }
  if (state.baseOnly) {
    conditions.push('серед базових вправ');
  }
  if (conditions.length === 0) {
    return 'Вправ не знайдено.';
  }
  const text = `${conditions.join(' ')} вправ не знайдено.`;
  // charAt, а не text[0]: звернення за індексом має тип string | undefined
  return text.charAt(0).toLocaleUpperCase('uk-UA') + text.slice(1);
}

// Порожній стан: окремий елемент списку без класу catalog__item, тож підсітка картки
// на нього не поширюється, а правило grid-column: 1 / -1 з ЛР7 розтягує його на всю ширину.
// resetFormId - id форми фільтрів: кнопка type="reset" з атрибутом form скидає її поза формою
export function createEmptyState(message: string, resetFormId: string | null = null): HTMLLIElement {
  const item = document.createElement('li');
  item.className = 'catalog__empty';
  const text = document.createElement('p');
  text.textContent = message;
  item.append(text);
  if (resetFormId !== null) {
    const button = document.createElement('button');
    button.className = 'button button--secondary';
    button.type = 'reset';
    button.setAttribute('form', resetFormId);
    button.textContent = 'Скинути фільтри';
    item.append(button);
  }
  return item;
}

export interface RenderOptions {
  query?: string;
  emptyMessage?: string;
  resetFormId?: string | null;
}

// Замінює вміст списку одним викликом і повертає кількість відрендерених карток.
// Без options працює так само, як у ЛР8
export function renderCatalog(
  list: HTMLUListElement,
  items: readonly Exercise[],
  template: HTMLTemplateElement,
  { query = '', emptyMessage = NO_DATA_MESSAGE, resetFormId = null }: RenderOptions = {},
): number {
  if (items.length === 0) {
    list.replaceChildren(createEmptyState(emptyMessage, resetFormId));
    return 0;
  }
  list.replaceChildren(...items.map((item) => {
    const card = createCard(item, template);
    requireElement('.card__link', HTMLAnchorElement, card).replaceChildren(...createHighlightedText(item.title, query));
    return card;
  }));
  return items.length;
}
