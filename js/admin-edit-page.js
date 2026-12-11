// Точка входу сторінки редагування: знаходить вправу за параметром id, заповнює форму,
// формує контекст валідації й реєструє обробники подій форми.
import { exercises } from './data.js';
import { requireElement } from './dom.js';
import { toLocalIsoDate } from './format.js';
import { lookupItem } from './collection.js';
import { buildPageTitle } from './details.js';
import { EXERCISE_DEPENDENTS_MAP, EXERCISE_RULE_MAP } from './validators.js';
import { createFormValidation } from './form-validation.js';
import { describeParseError, fillForm, formDataToItem } from './form-data.js';
import { renderPreview } from './preview.js';
const form = requireElement('#exercise-edit-form', HTMLFormElement);
const summary = requireElement('#exercise-edit-form-errors', HTMLDivElement);
const heading = requireElement('#edit-heading', HTMLHeadingElement);
const crumb = requireElement('#edit-crumb', HTMLLIElement);
const intro = requireElement('#edit-intro', HTMLParagraphElement);
const notFound = requireElement('#edit-not-found', HTMLDivElement);
const notFoundText = requireElement('#edit-not-found-text', HTMLParagraphElement);
const backLink = requireElement('#edit-back', HTMLParagraphElement);
const preview = requireElement('#preview', HTMLElement);
const template = requireElement('#card-template', HTMLTemplateElement);
// Значення з адреси перевіряє lookupItem: лише рядок із цифр
const rawId = new URLSearchParams(window.location.search).get('id');
const result = lookupItem(exercises, rawId);
if (result.status === 'not-found') {
    form.hidden = true;
    intro.hidden = true;
    backLink.hidden = true; // у повідомленні вже є посилання на адміністрування
    notFound.hidden = false;
    notFoundText.textContent = rawId === null || rawId === ''
        ? 'В адресі сторінки не вказано ідентифікатор вправи.'
        : `Вправи з ідентифікатором «${rawId}» немає в каталозі.`;
    heading.textContent = 'Вправу не знайдено';
    crumb.textContent = 'Вправу не знайдено';
    document.title = buildPageTitle('Вправу не знайдено');
}
else {
    const { item } = result;
    heading.textContent = `Редагування: ${item.title}`;
    crumb.textContent = `Редагування: ${item.title}`;
    document.title = buildPageTitle(`Редагування: ${item.title}`);
    fillForm(form, item);
    // currentId: правило унікальності не вважає дублікатом саму вправу, що редагується
    const getContext = () => ({
        items: exercises,
        currentId: item.id,
        today: toLocalIsoDate(new Date()),
        values: { sets: form.elements.sets.value, difficulty: form.elements.difficulty.value },
    });
    const validation = createFormValidation({
        form, rules: EXERCISE_RULE_MAP, getContext, summary, dependents: EXERCISE_DEPENDENTS_MAP,
    });
    form.noValidate = true;
    form.addEventListener('input', validation.onInput);
    form.addEventListener('change', validation.onChange);
    form.addEventListener('focusout', validation.onFocusOut);
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!validation.validateAll()) {
            return;
        }
        const parsed = formDataToItem(new FormData(form));
        if (!parsed.ok) {
            validation.showError(parsed.field, describeParseError(parsed.field));
            return;
        }
        renderPreview(preview, item.id, parsed.item, template);
        preview.querySelector('#preview-title').focus();
    });
    // Скидання повернуло б поля до атрибутів value, тобто до порожньої форми:
    // замість цього форма заповнюється даними вправи повторно
    form.addEventListener('reset', (event) => {
        event.preventDefault();
        fillForm(form, item);
        validation.reset();
    });
    summary.addEventListener('click', validation.onSummaryClick);
}
//# sourceMappingURL=admin-edit-page.js.map