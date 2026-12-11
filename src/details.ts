import type { LookupResult } from './collection.js';
import { requireElement } from './dom.js';
import {
  buildImageUrl, categoryLabel, formatDate, formatIntensity, formatNumber, formatRange, formatReps, levelLabel, pluralize,
  MINUTE_FORMS, REPETITION_FORMS, SET_FORMS,
} from './format.js';
import type { Exercise, ProgramLevel } from './types/exercise.js';

const PROJECT_NAME = 'Силовий Атлет';

// ---------- Чисті функції ----------

export function buildPageTitle(heading: string): string {
  return `${heading} \u2013 ${PROJECT_NAME}`;   // \u2013 - середнє тире, як у <title> сторінок
}

export function describeMissing(rawId: string | null): string {
  if (rawId === null || rawId === '') {
    return 'В адресі сторінки не вказано ідентифікатор вправи. Оберіть вправу в каталозі.';
  }
  return `Вправи з ідентифікатором «${rawId}» немає в каталозі. Перевірте адресу або поверніться до каталогу.`;
}

// Параметр id адресного рядка: string | null, перевіряє його lookupItem
export function readItemId(search: string): string | null {
  return new URLSearchParams(search).get('id');
}

// ---------- Функції роботи з DOM: усе потрібне отримують через параметри ----------

function createCell(className: string, child: Node): HTMLTableCellElement {
  const cell = document.createElement('td');
  if (className !== '') {
    cell.className = className;
  }
  cell.append(child);
  return cell;
}

function createData(value: number, text: string): HTMLDataElement {
  const data = document.createElement('data');
  data.value = String(value);
  data.textContent = text;
  return data;
}

// Рядок таблиці програми з одного елемента вкладеного масиву programLevels
export function createProgramRow(level: ProgramLevel): HTMLTableRowElement {
  const row = document.createElement('tr');

  const header = document.createElement('th');
  header.scope = 'row';
  header.textContent = level.level;

  const rest = document.createElement('time');
  rest.dateTime = `PT${level.restMinutes}M`;
  rest.textContent = `${formatNumber(level.restMinutes)} ${pluralize(level.restMinutes, MINUTE_FORMS)}`;

  row.append(
    header,
    createCell('data-table__num', createData(level.sets, `${formatNumber(level.sets)} ${pluralize(level.sets, SET_FORMS)}`)),
    createCell('data-table__num', createData(level.repsTo, formatRange(level.repsFrom, level.repsTo, REPETITION_FORMS))),
    createCell('data-table__num', createData(level.intensityTo, formatIntensity(level.intensityFrom, level.intensityTo))),
    createCell('', rest),
  );
  return row;
}

export function renderDetails(container: HTMLElement, item: Exercise, template: HTMLTemplateElement): void {
  const fragment = document.importNode(template.content, true);
  // Поле характеристик за атрибутом data-field з очікуваним типом елемента
  const field = <T extends Element>(name: string, type: new () => T): T => requireElement(`[data-field="${name}"]`, type, fragment);

  requireElement('.details__title', HTMLHeadingElement, fragment).textContent = item.title;

  const description = requireElement('.details__description', HTMLElement, fragment);
  for (const text of item.biomechanics) {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    description.append(paragraph);
  }

  requireElement('.hero source[type="image/avif"]', HTMLSourceElement, fragment).srcset = buildImageUrl(item.image, 800, 'avif');
  requireElement('.hero source[type="image/webp"]', HTMLSourceElement, fragment).srcset = buildImageUrl(item.image, 800, 'webp');
  const image = requireElement('.hero img', HTMLImageElement, fragment);
  image.src = buildImageUrl(item.image, 800);
  image.alt = item.imageAlt;
  requireElement('.hero figcaption', HTMLElement, fragment).textContent = item.imageCaption;

  field('code', HTMLElement).textContent = item.code;
  field('category', HTMLElement).textContent = `${categoryLabel(item.category)} (${item.muscles})`;
  field('difficulty', HTMLElement).textContent = levelLabel(item.difficulty);

  const reps = field('reps', HTMLDataElement);
  reps.value = String(item.reps);
  reps.textContent = `${formatReps(item.reps, item.sets)} за тренування`;

  const date = field('addedAt', HTMLTimeElement);
  date.dateTime = item.addedAt;
  date.textContent = formatDate(item.addedAt);

  const base = field('isBase', HTMLDataElement);
  base.value = String(item.isBase);
  base.textContent = item.isBase ? 'Базова змагальна вправа (входить у триборство)' : 'Допоміжна силова вправа';

  field('available', HTMLElement).textContent = item.available ? 'Доступна в програмі' : 'Тимчасово недоступна';
  field('equipment', HTMLElement).textContent = item.equipment;

  requireElement('.data-table__caption', HTMLTableCaptionElement, fragment).textContent = `Параметри виконання вправи «${item.title}» за рівнями підготовки атлета`;
  requireElement('.data-table tbody', HTMLTableSectionElement, fragment).append(...item.programLevels.map(createProgramRow));

  container.replaceChildren(fragment);
}

export function renderNotFound(container: HTMLElement, template: HTMLTemplateElement, rawId: string | null): void {
  const fragment = document.importNode(template.content, true);
  requireElement('.details__message', HTMLParagraphElement, fragment).textContent = describeMissing(rawId);
  container.replaceChildren(fragment);
}

// Останній пункт хлібних крихт - назва вправи; пункт категорії видно лише для знайденої вправи
export function renderBreadcrumbs(current: HTMLElement, category: HTMLElement, item: Exercise | null): void {
  if (item === null) {
    current.textContent = 'Позицію не знайдено';
    category.hidden = true;
    return;
  }
  current.textContent = item.title;
  requireElement('a', HTMLAnchorElement, category).textContent = categoryLabel(item.category);
  category.hidden = false;
}

// Елементи сторінки деталей, які знаходить точка входу
export interface DetailsPage {
  container: HTMLElement;
  detailsTemplate: HTMLTemplateElement;
  notFoundTemplate: HTMLTemplateElement;
  crumbCurrent: HTMLElement;
  crumbCategory: HTMLElement;
  feedback: HTMLElement;
  feedbackId: HTMLInputElement;
  backBottom: HTMLElement;
}

// Рендер за результатом lookupItem. switch за полем status звужує тип:
// поле item доступне лише в гілці 'found', у гілці 'not-found' компілятор його не дасть
export function renderDetailsPage(result: LookupResult, page: DetailsPage): void {
  switch (result.status) {
    case 'found': {
      const { item } = result;
      renderBreadcrumbs(page.crumbCurrent, page.crumbCategory, item);
      renderDetails(page.container, item, page.detailsTemplate);
      document.title = buildPageTitle(item.title);
      page.feedbackId.value = String(item.id);
      break;
    }
    case 'not-found':
      renderBreadcrumbs(page.crumbCurrent, page.crumbCategory, null);
      renderNotFound(page.container, page.notFoundTemplate, result.id);
      document.title = buildPageTitle('Позицію не знайдено');
      page.feedback.hidden = true;
      page.backBottom.hidden = true;   // у повідомленні вже є посилання на каталог
      break;
    default: {
      const unreachable: never = result;
      throw new Error(`Невідомий результат пошуку ${String(unreachable)}`);
    }
  }
}
