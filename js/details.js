import { buildImageUrl, categoryLabel, formatDate, formatIntensity, formatNumber, formatRange, formatReps, levelLabel, pluralize, MINUTE_FORMS, REPETITION_FORMS, SET_FORMS, } from './format.js';
const PROJECT_NAME = 'Силовий Атлет';
// ---------- Чисті функції ----------
export function buildPageTitle(heading) {
    return `${heading} – ${PROJECT_NAME}`;
}
export function describeMissing(rawId) {
    if (rawId === null || rawId === '') {
        return 'В адресі сторінки не вказано ідентифікатор вправи. Оберіть вправу в каталозі.';
    }
    return `Вправи з ідентифікатором «${rawId}» немає в каталозі. Перевірте адресу або поверніться до каталогу.`;
}
// ---------- Функції роботи з DOM: усе потрібне отримують через параметри ----------
function createCell(className, child) {
    const cell = document.createElement('td');
    if (className) {
        cell.className = className;
    }
    cell.append(child);
    return cell;
}
function createData(value, text) {
    const data = document.createElement('data');
    data.value = String(value);
    data.textContent = text;
    return data;
}
// Рядок таблиці програми з одного елемента вкладеного масиву programLevels
export function createProgramRow(level) {
    const row = document.createElement('tr');
    const header = document.createElement('th');
    header.scope = 'row';
    header.textContent = level.level;
    const rest = document.createElement('time');
    rest.dateTime = `PT${level.restMinutes}M`;
    rest.textContent = `${formatNumber(level.restMinutes)} ${pluralize(level.restMinutes, MINUTE_FORMS)}`;
    row.append(header, createCell('data-table__num', createData(level.sets, `${formatNumber(level.sets)} ${pluralize(level.sets, SET_FORMS)}`)), createCell('data-table__num', createData(level.repsTo, formatRange(level.repsFrom, level.repsTo, REPETITION_FORMS))), createCell('data-table__num', createData(level.intensityTo, formatIntensity(level.intensityFrom, level.intensityTo))), createCell('', rest));
    return row;
}
export function renderDetails(container, item, template) {
    const fragment = template.content.cloneNode(true);
    const field = (name) => fragment.querySelector(`[data-field="${name}"]`);
    fragment.querySelector('.details__title').textContent = item.title;
    const description = fragment.querySelector('.details__description');
    for (const text of item.biomechanics) {
        const paragraph = document.createElement('p');
        paragraph.textContent = text;
        description.append(paragraph);
    }
    const [avif, webp] = fragment.querySelectorAll('.hero source');
    avif.srcset = buildImageUrl(item.image, 800, 'avif');
    webp.srcset = buildImageUrl(item.image, 800, 'webp');
    const image = fragment.querySelector('.hero img');
    image.src = buildImageUrl(item.image, 800);
    image.alt = item.imageAlt;
    fragment.querySelector('.hero figcaption').textContent = item.imageCaption;
    field('code').textContent = item.code;
    field('category').textContent = `${categoryLabel(item.category)} (${item.muscles})`;
    field('difficulty').textContent = levelLabel(item.difficulty);
    const reps = field('reps');
    reps.value = String(item.reps);
    reps.textContent = `${formatReps(item.reps, item.sets)} за тренування`;
    const date = field('addedAt');
    date.dateTime = item.addedAt;
    date.textContent = formatDate(item.addedAt);
    const base = field('isBase');
    base.value = String(item.isBase);
    base.textContent = item.isBase ? 'Базова змагальна вправа (входить у триборство)' : 'Допоміжна силова вправа';
    field('available').textContent = item.available ? 'Доступна в програмі' : 'Тимчасово недоступна';
    field('equipment').textContent = item.equipment;
    fragment.querySelector('.data-table__caption').textContent = `Параметри виконання вправи «${item.title}» за рівнями підготовки атлета`;
    fragment.querySelector('.data-table tbody').append(...item.programLevels.map(createProgramRow));
    container.replaceChildren(fragment);
}
export function renderNotFound(container, template, rawId) {
    const fragment = template.content.cloneNode(true);
    fragment.querySelector('.details__message').textContent = describeMissing(rawId);
    container.replaceChildren(fragment);
}
// Останній пункт хлібних крихт - назва вправи; пункт категорії видно лише для знайденої вправи
export function renderBreadcrumbs(current, category, item) {
    if (item === null) {
        current.textContent = 'Позицію не знайдено';
        category.hidden = true;
        return;
    }
    current.textContent = item.title;
    category.querySelector('a').textContent = categoryLabel(item.category);
    category.hidden = false;
}
//# sourceMappingURL=details.js.map