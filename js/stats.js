import { categoryLabel, formatAverage, formatNumber, formatStat, levelLabel } from './format.js';
// Пара «термін - значення» списку визначень. Обгортка div дозволена всередині dl
// і потрібна, щоб кожна пара стала однією плиткою сітки
function createStatItem(term, value) {
    const item = document.createElement('div');
    item.className = 'stats__item';
    const dt = document.createElement('dt');
    dt.textContent = term;
    const dd = document.createElement('dd');
    dd.textContent = value;
    item.append(dt, dd);
    return item;
}
function createCountItems(counts, label) {
    return Object.entries(counts).map(([key, count]) => createStatItem(label(key), formatNumber(count)));
}
// Заповнює три списки панелі статистики. Усі значення стосуються відібраних вправ
export function renderStats(panel, stats, byCategory, byDifficulty) {
    panel.querySelector('[data-stats="summary"]').replaceChildren(createStatItem('Відібрано вправ', formatNumber(stats.count)), createStatItem('Середній обсяг, повторень', formatStat(stats.average, formatAverage)), createStatItem('Найменший обсяг', formatStat(stats.min)), createStatItem('Найбільший обсяг', formatStat(stats.max)), createStatItem('Доступні в програмі', formatNumber(stats.available)));
    panel.querySelector('[data-stats="categories"]').replaceChildren(...createCountItems(byCategory, categoryLabel));
    panel.querySelector('[data-stats="levels"]').replaceChildren(...createCountItems(byDifficulty, levelLabel));
}
//# sourceMappingURL=stats.js.map