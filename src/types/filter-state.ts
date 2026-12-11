// Стан фільтрів каталогу. Ключі збігаються з атрибутами name полів форми #catalog-filter-form
// і з параметрами адреси (index.html?query=жим&category=chest)
import type { MuscleGroup } from './exercise.js';

// Значення option у списку «Сортувати»
export const SORT_KEYS = ['title-asc', 'reps-asc', 'reps-desc', 'difficulty-asc', 'date-desc'] as const;
export type SortKey = (typeof SORT_KEYS)[number];

export interface FilterState {
  query: string;
  category: MuscleGroup | 'all';
  sort: SortKey;
  baseOnly: boolean;
}

// Збігається з початковими значеннями полів у розмітці index.html
export const DEFAULT_STATE: Readonly<FilterState> = Object.freeze({
  query: '',
  category: 'all',
  sort: 'title-asc',
  baseOnly: false,
});
