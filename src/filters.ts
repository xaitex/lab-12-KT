// Стан фільтрів каталогу з форми й адресного рядка. Тип FilterState і DEFAULT_STATE -
// у types/filter-state.ts. Значення з форми й адреси - недовірені рядки: кожне перевіряється
// функцією-перевіркою, а невідоме замінюється значенням зі стану за замовчуванням.
// Сюди переїхав запасний варіант, який у ЛР11 зник із getComparator
import { requireElement } from './dom.js';
import { readText } from './form-values.js';
import { isCategoryFilter, isSortKey } from './guards.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import type { FilterState } from './types/filter-state.js';

// Збігається з maxlength поля пошуку
const MAX_QUERY_LENGTH = 100;

function toFilterState(query: string, category: string | null, sort: string | null, baseOnly: boolean): FilterState {
  return {
    query: query.length <= MAX_QUERY_LENGTH ? query : DEFAULT_STATE.query,
    category: isCategoryFilter(category) ? category : DEFAULT_STATE.category,
    sort: isSortKey(sort) ? sort : DEFAULT_STATE.sort,
    baseOnly,
  };
}

// Функція отримує FormData, а не форму: такий об'єкт можна створити й у Node.js,
// тож функцію перевіряє модуль перевірок без браузера.
// Невідмічений прапорець у FormData не потрапляє
export function readFilterState(data: FormData): FilterState {
  return toFilterState(readText(data, 'query'), readText(data, 'category'), readText(data, 'sort'), readText(data, 'baseOnly') === 'true');
}

// Стан з параметрів адреси (додаткове завдання ЛР9): відфільтрований каталог можна відкрити за посиланням
export function parseFilterParams(params: URLSearchParams): FilterState {
  return toFilterState(params.get('query') ?? DEFAULT_STATE.query, params.get('category'), params.get('sort'), params.get('baseOnly') === 'true');
}

// У адресу потрапляють лише значення, що відрізняються від початкових: index.html без параметрів
// і є початковим станом. Ключі перелічено явно: індексування стану рядком з Object.entries
// не компілюється (TS7053)
export function buildFilterParams(state: FilterState): URLSearchParams {
  const params = new URLSearchParams();
  if (state.query !== DEFAULT_STATE.query) {
    params.set('query', state.query);
  }
  if (state.category !== DEFAULT_STATE.category) {
    params.set('category', state.category);
  }
  if (state.sort !== DEFAULT_STATE.sort) {
    params.set('sort', state.sort);
  }
  if (state.baseOnly !== DEFAULT_STATE.baseOnly) {
    params.set('baseOnly', String(state.baseOnly));
  }
  return params;
}

// Значення полів форми зі стану (під час завантаження сторінки за посиланням).
// Група перемикачів - RadioNodeList, її value обирає перемикач із таким значенням
export function writeFilterState(form: HTMLFormElement, state: FilterState): void {
  requireElement('[name="query"]', HTMLInputElement, form).value = state.query;
  const category = form.elements.namedItem('category');
  if (category instanceof RadioNodeList) {
    category.value = state.category;
  }
  requireElement('[name="sort"]', HTMLSelectElement, form).value = state.sort;
  requireElement('[name="baseOnly"]', HTMLInputElement, form).checked = state.baseOnly;
}
