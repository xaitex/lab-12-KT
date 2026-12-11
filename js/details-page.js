// Точка входу сторінки деталей: знаходить елементи, читає параметр id і передає результат пошуку в рендер.
import { lookupItem } from './collection.js';
import { exercises } from './data.js';
import { requireElement } from './dom.js';
import { readItemId, renderDetailsPage } from './details.js';
renderDetailsPage(lookupItem(exercises, readItemId(window.location.search)), {
    container: requireElement('#details-content', HTMLDivElement),
    detailsTemplate: requireElement('#details-template', HTMLTemplateElement),
    notFoundTemplate: requireElement('#not-found-template', HTMLTemplateElement),
    crumbCurrent: requireElement('#bc-current', HTMLLIElement),
    crumbCategory: requireElement('#bc-category', HTMLLIElement),
    feedback: requireElement('#feedback', HTMLElement),
    feedbackId: requireElement('#feedback-exercise-id', HTMLInputElement),
    backBottom: requireElement('#back-bottom', HTMLParagraphElement),
});
//# sourceMappingURL=details-page.js.map