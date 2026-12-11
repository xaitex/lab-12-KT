// Обробка колекції вправ: лише чисті функції. Вони не звертаються до DOM,
// не змінюють аргументів і не читають глобального стану: усе потрібне приходить параметрами.
// Параметри-масиви мають тип readonly Exercise[]: компілятор не дасть викликати sort чи push.
import { LEVELS } from './types/exercise.js';
import type { Exercise, Level, MuscleGroup } from './types/exercise.js';
import type { FilterState, SortKey } from './types/filter-state.js';

// ---------- Пошук ----------

// Регістр за правилами української мови, без пробілів на початку й у кінці
export function normalize(text: string): string {
  return text.trim().toLocaleLowerCase('uk-UA');
}

// needle - уже нормалізований запит: нормалізація виконується один раз на весь пошук.
// Опису може не бути (null): тоді шукається лише в назві
function matchesNeedle(item: Exercise, needle: string): boolean {
  return normalize(item.title).includes(needle)
    || (item.description !== null && normalize(item.description).includes(needle));
}

export function matchesQuery(item: Exercise, query: string): boolean {
  const needle = normalize(query);
  return needle === '' || matchesNeedle(item, needle);
}

// Пошук за назвою й описом техніки; порожній запит означає «без обмежень»
export function filterByQuery(items: readonly Exercise[], query: string): Exercise[] {
  const needle = normalize(query);
  if (needle === '') {
    return [...items];
  }
  return items.filter((item) => matchesNeedle(item, needle));
}

// ---------- Фільтри ----------

export function filterByCategory(items: readonly Exercise[], category: MuscleGroup | 'all'): Exercise[] {
  if (category === 'all') {
    return [...items];
  }
  return items.filter((item) => item.category === category);
}

// Прапорець «лише базові вправи» (поле isBase)
export function filterByBase(items: readonly Exercise[], baseOnly: boolean): Exercise[] {
  return baseOnly ? items.filter((item) => item.isBase) : [...items];
}

// ---------- Сортування ----------

export type Comparator<T> = (a: T, b: T) => number;

// Колатор створюється один раз на рівні модуля: під час сортування порівняння
// викликається багато разів, а створення колатора відносно дороге
const collator = new Intl.Collator('uk-UA');

export function compareByTitle(a: Exercise, b: Exercise): number {
  return collator.compare(a.title, b.title);
}

export function compareByRepsAsc(a: Exercise, b: Exercise): number {
  return a.reps - b.reps;
}

// Ранг рівня - його позиція в переліку LEVELS, тож окремої таблиці рангів не потрібно
export function compareByDifficultyAsc(a: Exercise, b: Exercise): number {
  return LEVELS.indexOf(a.difficulty) - LEVELS.indexOf(b.difficulty);
}

// Дати РРРР-ММ-ДД порівнюються як рядки: абетковий порядок збігається з хронологічним
export function compareByDateDesc(a: Exercise, b: Exercise): number {
  return b.addedAt.localeCompare(a.addedAt);
}

// satisfies перевіряє, що для кожного ключа сортування є функція порівняння
// і немає зайвих ключів, але тип об'єкта лишається точним
const COMPARATORS = {
  'title-asc': compareByTitle,
  'reps-asc': compareByRepsAsc,
  'reps-desc': (a, b) => compareByRepsAsc(b, a),
  'difficulty-asc': compareByDifficultyAsc,
  'date-desc': compareByDateDesc,
} satisfies Record<SortKey, Comparator<Exercise>>;

// Запасного варіанта для невідомого ключа немає: тип SortKey не допускає інших значень.
// Значення з адреси й форми перевіряються на межі програми (parseFilterParams)
export function getComparator(sortKey: SortKey): Comparator<Exercise> {
  return COMPARATORS[sortKey];
}

// Пошук -> фільтри -> сортування. Спершу відкидається зайве, потім сортується менший масив.
// Кожен крок повертає новий масив, тож вихідний масив даних не змінюється
export function applyFilters(items: readonly Exercise[], state: FilterState): Exercise[] {
  const found = filterByQuery(items, state.query);
  const inCategory = filterByCategory(found, state.category);
  return filterByBase(inCategory, state.baseOnly).toSorted(getComparator(state.sort));
}

// ---------- Статистика ----------

// null - «немає даних»: для порожнього списку середнє, мінімум і максимум не визначені
export interface ExerciseStats {
  count: number;
  average: number | null;
  min: number | null;
  max: number | null;
  available: number;
}

// Один прохід reduce: кількість, сума, мінімум і максимум обсягу повторень, доступні вправи.
// Для порожнього масиву середнє було б 0 / 0 = NaN, а мінімум і максимум - нескінченностями,
// тому функція сама повертає null, а відображення показує прочерк
export function calculateStats(items: readonly Exercise[]): ExerciseStats {
  const initial = { count: 0, total: 0, min: Infinity, max: -Infinity, available: 0 };
  const acc = items.reduce((result, item) => ({
    count: result.count + 1,
    total: result.total + item.reps,
    min: Math.min(result.min, item.reps),
    max: Math.max(result.max, item.reps),
    available: result.available + (item.available ? 1 : 0),
  }), initial);

  return {
    count: acc.count,
    average: acc.count === 0 ? null : acc.total / acc.count,
    min: acc.count === 0 ? null : acc.min,
    max: acc.count === 0 ? null : acc.max,
    available: acc.available,
  };
}

// Нулі для всіх значень переліку: Record<MuscleGroup, number> вимагає кожну групу,
// тож після додавання групи до моделі компілятор вкаже на цей об'єкт,
// і група без вправ не зникне зі статистики
function createEmptyCategoryCounts(): Record<MuscleGroup, number> {
  return { legs: 0, chest: 0, back: 0, shoulders: 0, core: 0, arms: 0 };
}

function createEmptyLevelCounts(): Record<Level, number> {
  return { beginner: 0, intermediate: 0, advanced: 0 };
}

export function countByCategory(items: readonly Exercise[]): Record<MuscleGroup, number> {
  const counts = createEmptyCategoryCounts();
  for (const item of items) {
    counts[item.category] += 1;
  }
  return counts;
}

export function countByDifficulty(items: readonly Exercise[]): Record<Level, number> {
  const counts = createEmptyLevelCounts();
  for (const item of items) {
    counts[item.difficulty] += 1;
  }
  return counts;
}

// ---------- Пошук за ідентифікатором ----------

// Узагальнена функція: підходить для будь-якого масиву об'єктів із числовим id
export function findById<T extends { readonly id: number }>(items: readonly T[], id: number): T | undefined {
  return items.find((item) => item.id === id);
}

// Значення з адресного рядка - дані від користувача: приймається лише рядок із цифр
export function parseId(rawId: string | null): number | null {
  return rawId !== null && /^\d{1,6}$/.test(rawId) ? Number(rawId) : null;
}

// Розрізнюване об'єднання за полем status: у гілці 'not-found' поля item немає,
// а id - сире значення з адреси для повідомлення (null - параметра немає)
export type LookupResult =
  | { status: 'found'; item: Exercise }
  | { status: 'not-found'; id: string | null };

export function lookupItem(items: readonly Exercise[], rawId: string | null): LookupResult {
  const id = parseId(rawId);
  const item = id === null ? undefined : findById(items, id);
  return item === undefined
    ? { status: 'not-found', id: rawId }
    : { status: 'found', item };
}
