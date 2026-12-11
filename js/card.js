import { requireElement } from './dom.js';
import { buildDetailsUrl, buildImageUrl, categoryLabel, formatDate, formatReps, levelLabel } from './format.js';
// Створює елемент картки з об'єкта даних за шаблоном і повертає його, нікуди не вставляючи.
// importNode, на відміну від cloneNode, узагальнений: результат має тип DocumentFragment, а не Node.
// Типи елементів шаблону зафіксовано викликами requireElement: якщо в розмітці <data> замінити
// на <span>, помилка з назвою селектора виникне під час першого рендеру.
// Дані виводяться лише через textContent і властивості; атрибути й dataset - рядки, тож
// числа й логічні значення перетворюються явно
export function createCard(item, template) {
    const fragment = document.importNode(template.content, true);
    const listItem = requireElement('.catalog__item', HTMLLIElement, fragment);
    const card = requireElement('.card', HTMLElement, listItem);
    const detailsUrl = buildDetailsUrl(item.id);
    card.id = `exercise-${item.id}`;
    card.dataset.id = String(item.id);
    card.dataset.available = String(item.available);
    const link = requireElement('.card__link', HTMLAnchorElement, card);
    link.href = detailsUrl;
    link.textContent = item.title;
    const image = requireElement('.card__image', HTMLImageElement, card);
    image.src = buildImageUrl(item.image, 400);
    image.srcset = `${buildImageUrl(item.image, 400)} 400w, ${buildImageUrl(item.image, 800)} 800w`;
    image.alt = item.imageAlt;
    const category = requireElement('.card__category', HTMLParagraphElement, card);
    category.dataset.category = item.category;
    requireElement('.card__value', HTMLSpanElement, category).textContent = categoryLabel(item.category);
    const type = requireElement('.card__type data', HTMLDataElement, card);
    type.value = String(item.isBase);
    type.textContent = item.isBase ? 'Базова змагальна вправа' : 'Допоміжна силова вправа';
    requireElement('.card__status', HTMLParagraphElement, card).textContent = item.available ? 'Доступна в програмі' : 'Тимчасово недоступна';
    // Опис схований атрибутом hidden; aria-controls пов'язує кнопку з ним через унікальний id
    const description = requireElement('.card__desc', HTMLParagraphElement, card);
    description.id = `description-${item.id}`;
    requireElement('.card__value', HTMLSpanElement, description).textContent = item.description ?? '';
    requireElement('[data-action="toggle-description"]', HTMLButtonElement, card).setAttribute('aria-controls', description.id);
    const date = requireElement('.card__date time', HTMLTimeElement, card);
    date.dateTime = item.addedAt;
    date.textContent = formatDate(item.addedAt);
    const reps = requireElement('.card__reps data', HTMLDataElement, card);
    reps.value = String(item.reps);
    reps.textContent = formatReps(item.reps, item.sets);
    const level = requireElement('.card__level', HTMLParagraphElement, card);
    level.classList.add(`card__level--${item.difficulty}`);
    requireElement('.card__value', HTMLSpanElement, level).textContent = levelLabel(item.difficulty);
    requireElement('.card__details', HTMLAnchorElement, card).href = detailsUrl;
    for (const hint of card.querySelectorAll('.card__sr-title')) {
        hint.textContent = item.title;
    }
    return listItem;
}
//# sourceMappingURL=card.js.map