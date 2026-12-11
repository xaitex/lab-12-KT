// Точка входу сторінки деталей: знаходить елементи, читає параметр id, викликає інші модулі.
import { exercises } from './data.js';
import { requireElement } from './dom.js';
import { lookupItem } from './collection.js';
import { buildPageTitle, renderBreadcrumbs, renderDetails, renderNotFound } from './details.js';
const container = requireElement('#details-content', HTMLDivElement);
const detailsTemplate = requireElement('#details-template', HTMLTemplateElement);
const notFoundTemplate = requireElement('#not-found-template', HTMLTemplateElement);
const crumbCurrent = requireElement('#bc-current', HTMLLIElement);
const crumbCategory = requireElement('#bc-category', HTMLLIElement);
const feedback = requireElement('#feedback', HTMLElement);
const feedbackId = requireElement('#feedback-exercise-id', HTMLInputElement);
const backBottom = requireElement('#back-bottom', HTMLParagraphElement);
const rawId = new URLSearchParams(window.location.search).get('id');
// lookupItem повертає { status: 'found', item } або { status: 'not-found', id }
const result = lookupItem(exercises, rawId);
if (result.status === 'not-found') {
    renderBreadcrumbs(crumbCurrent, crumbCategory, null);
    renderNotFound(container, notFoundTemplate, result.id);
    document.title = buildPageTitle('Позицію не знайдено');
    feedback.hidden = true;
    backBottom.hidden = true; // у повідомленні вже є посилання на каталог
}
else {
    const { item } = result;
    renderBreadcrumbs(crumbCurrent, crumbCategory, item);
    renderDetails(container, item, detailsTemplate);
    document.title = buildPageTitle(item.title);
    feedbackId.value = String(item.id);
}
//# sourceMappingURL=details-page.js.map