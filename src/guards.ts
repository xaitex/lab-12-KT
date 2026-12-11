// Функції-перевірки для значень, що надходять з DOM, форми й адресного рядка.
// Перевірка під час виконання водночас звужує тип: після if (isLevel(value)) значення має тип Level.
// Набори значень беруться з масивів модуля типів, а не повторюються тут.
// some з порівнянням ===, а не includes: includes масиву as const приймає лише його літерали,
// а перевіряти треба довільний рядок
import { LEVELS, MUSCLE_GROUPS } from './types/exercise.js';
import type { Level, MuscleGroup } from './types/exercise.js';
import { SORT_KEYS } from './types/filter-state.js';
import type { FilterState, SortKey } from './types/filter-state.js';

export function isMuscleGroup(value: string | null | undefined): value is MuscleGroup {
  return MUSCLE_GROUPS.some((group) => group === value);
}

export function isLevel(value: string | null | undefined): value is Level {
  return LEVELS.some((level) => level === value);
}

// Значення фільтра категорії: група м'язів або 'all'
export function isCategoryFilter(value: string | null | undefined): value is FilterState['category'] {
  return value === 'all' || isMuscleGroup(value);
}

export function isSortKey(value: string | null | undefined): value is SortKey {
  return SORT_KEYS.some((key) => key === value);
}
