import type { ExerciseStats } from './collection.js';
import { requireElement } from './dom.js';
import { categoryLabel, formatAverage, formatNumber, formatStat, levelLabel } from './format.js';
import { LEVELS, MUSCLE_GROUPS } from './types/exercise.js';
import type { Level, MuscleGroup } from './types/exercise.js';

// Пара «термін - значення» списку визначень. Обгортка div дозволена всередині dl
// і потрібна, щоб кожна пара стала однією плиткою сітки
function createStatItem(term: string, value: string): HTMLDivElement {
  const item = document.createElement('div');
  item.className = 'stats__item';
  const dt = document.createElement('dt');
  dt.textContent = term;
  const dd = document.createElement('dd');
  dd.textContent = value;
  item.append(dt, dd);
  return item;
}

// Плитки в порядку переліку з модуля типів; Record гарантує лічильник для кожного ключа
function createCountItems<K extends string>(keys: readonly K[], counts: Record<K, number>, label: (key: K) => string): HTMLDivElement[] {
  return keys.map((key) => createStatItem(label(key), formatNumber(counts[key])));
}

// Заповнює три списки панелі статистики. Усі значення стосуються відібраних вправ
export function renderStats(
  panel: HTMLElement,
  stats: ExerciseStats,
  byCategory: Record<MuscleGroup, number>,
  byDifficulty: Record<Level, number>,
): void {
  requireElement('[data-stats="summary"]', HTMLDListElement, panel).replaceChildren(
    createStatItem('Відібрано вправ', formatNumber(stats.count)),
    createStatItem('Середній обсяг, повторень', formatStat(stats.average, formatAverage)),
    createStatItem('Найменший обсяг', formatStat(stats.min)),
    createStatItem('Найбільший обсяг', formatStat(stats.max)),
    createStatItem('Доступні в програмі', formatNumber(stats.available)),
  );
  requireElement('[data-stats="categories"]', HTMLDListElement, panel)
    .replaceChildren(...createCountItems(MUSCLE_GROUPS, byCategory, categoryLabel));
  requireElement('[data-stats="levels"]', HTMLDListElement, panel)
    .replaceChildren(...createCountItems(LEVELS, byDifficulty, levelLabel));
}
