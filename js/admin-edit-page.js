// Точка входу сторінки редагування: знаходить вправу за параметром id, заповнює форму,
// формує контекст валідації й реєструє обробники подій форми.
import { exercises } from './data.js';
import { requireElement } from './dom.js';
import { toLocalIsoDate } from './format.js';
import { readText } from './form-values.js';
import { lookupItem } from './collection.js';
import { buildPageTitle, readItemId } from './details.js';
import { EXERCISE_DEPENDENTS_MAP, EXERCISE_RULE_MAP } from './validators.js';
import { createFormValidation } from './form-validation.js';
import { describeParseError, fillForm, formDataToItem } from './form-data.js';
import { renderPreview } from './preview.js';
import { isDifficultyRadio, readSelectedLevel, updateDescriptionRequirement } from './description-requirement.js';
const form = requireElement('#exercise-edit-form', HTMLFormElement);
const summary = requireElement('#exercise-edit-form-errors', HTMLDivElement);
const heading = requireElement('#edit-heading', HTMLHeadingElement);
const crumb = requireElement('#edit-crumb', HTMLLIElement);
const intro = requireElement('#edit-intro', HTMLParagraphElement);
const notFound = requireElement('#edit-not-found', HTMLDivElement);
const notFoundText = requireElement('#edit-not-found-text', HTMLParagraphElement);
const backLink = requireElement('#edit-back', HTMLParagraphElement);
const preview = requireElement('#preview', HTMLElement);
const previewTitle = requireElement('#preview-title', HTMLHeadingElement, preview);
const template = requireElement('#card-template', HTMLTemplateElement);
const description = requireElement('#edit-description', HTMLTextAreaElement, form);
const descriptionHint = requireElement('#edit-description-hint', HTMLParagraphElement, form);
function showNotFound(rawId) {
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
// Заповнення форми даними вправи й узгодження обов'язковості опису з її рівнем
function fillWithItem(item) {
    fillForm(form, item);
    updateDescriptionRequirement(readSelectedLevel(form), description, descriptionHint);
}
function startEditing(item) {
    heading.textContent = `Редагування: ${item.title}`;
    crumb.textContent = `Редагування: ${item.title}`;
    document.title = buildPageTitle(`Редагування: ${item.title}`);
    fillWithItem(item);
    // currentId: правило унікальності не вважає дублікатом саму вправу, що редагується
    const getContext = () => {
        const data = new FormData(form);
        return {
            items: exercises,
            currentId: item.id,
            today: toLocalIsoDate(new Date()),
            values: { sets: readText(data, 'sets'), difficulty: readText(data, 'difficulty') },
        };
    };
    const validation = createFormValidation({
        form, rules: EXERCISE_RULE_MAP, getContext, summary, dependents: EXERCISE_DEPENDENTS_MAP,
    });
    form.noValidate = true;
    form.addEventListener('input', validation.onInput);
    form.addEventListener('change', (event) => {
        if (isDifficultyRadio(event.target)) {
            updateDescriptionRequirement(readSelectedLevel(form), description, descriptionHint);
        }
    });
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
        previewTitle.focus();
    });
    // Скидання повернуло б поля до атрибутів value, тобто до порожньої форми:
    // замість цього форма заповнюється даними вправи повторно
    form.addEventListener('reset', (event) => {
        event.preventDefault();
        fillWithItem(item);
        validation.reset();
    });
    summary.addEventListener('click', validation.onSummaryClick);
}
// Параметр id читається як string | null і перевіряється в lookupItem
const rawId = readItemId(window.location.search);
const result = lookupItem(exercises, rawId);
switch (result.status) {
    case 'found':
        startEditing(result.item);
        break;
    case 'not-found':
        showNotFound(result.id);
        break;
    default: {
        const unreachable = result;
        throw new Error(`Невідомий результат пошуку ${String(unreachable)}`);
    }
}
//# sourceMappingURL=admin-edit-page.js.map