import { buildDetailsUrl, buildImageUrl, categoryLabel, formatDate, formatReps, levelLabel } from './format.js';
// Створює елемент картки з об'єкта даних за шаблоном і повертає його, нікуди не вставляючи.
// Дані виводяться лише через textContent, атрибути й властивості.
export function createCard(item, template) {
    const fragment = template.content.cloneNode(true);
    const card = fragment.querySelector('.card');
    const detailsUrl = buildDetailsUrl(item.id);
    card.id = `exercise-${item.id}`;
    card.dataset.id = String(item.id);
    card.dataset.available = String(item.available);
    const link = card.querySelector('.card__link');
    link.href = detailsUrl;
    link.textContent = item.title;
    const image = card.querySelector('.card__image');
    image.src = buildImageUrl(item.image, 400);
    image.srcset = `${buildImageUrl(item.image, 400)} 400w, ${buildImageUrl(item.image, 800)} 800w`;
    image.alt = item.imageAlt;
    const category = card.querySelector('.card__category');
    category.dataset.category = item.category;
    category.querySelector('.card__value').textContent = categoryLabel(item.category);
    const type = card.querySelector('.card__type data');
    type.value = String(item.isBase);
    type.textContent = item.isBase ? 'Базова змагальна вправа' : 'Допоміжна силова вправа';
    card.querySelector('.card__status').textContent = item.available ? 'Доступна в програмі' : 'Тимчасово недоступна';
    card.querySelector('.card__desc .card__value').textContent = item.description;
    const date = card.querySelector('.card__date time');
    date.dateTime = item.addedAt;
    date.textContent = formatDate(item.addedAt);
    const reps = card.querySelector('.card__reps data');
    reps.value = String(item.reps);
    reps.textContent = formatReps(item.reps, item.sets);
    const level = card.querySelector('.card__level');
    level.classList.add(`card__level--${item.difficulty}`);
    level.querySelector('.card__value').textContent = levelLabel(item.difficulty);
    // Опис схований атрибутом hidden; aria-controls пов'язує кнопку з ним через унікальний id
    const description = card.querySelector('.card__desc');
    description.id = `description-${item.id}`;
    card.querySelector('[data-action="toggle-description"]').setAttribute('aria-controls', description.id);
    card.querySelector('.card__details').href = detailsUrl;
    for (const hint of card.querySelectorAll('.card__sr-title')) {
        hint.textContent = item.title;
    }
    return fragment.firstElementChild;
}
//# sourceMappingURL=card.js.map