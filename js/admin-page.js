// Точка входу сторінки адміністрування: знаходить форму, формує контекст валідації,
// реєструє обробники подій форми й викликає функції інших модулів.
import { exercises } from './data.js';
import { requireElement } from './dom.js';
import { toLocalIsoDate } from './format.js';
import { EXERCISE_DEPENDENTS_MAP, EXERCISE_RULE_MAP } from './validators.js';
import { createFormValidation } from './form-validation.js';
import { describeParseError, formDataToItem } from './form-data.js';
import { renderPreview } from './preview.js';
const form = requireElement('#exercise-form', HTMLFormElement);
const summary = requireElement('#exercise-form-errors', HTMLDivElement);
const preview = requireElement('#preview', HTMLElement);
const template = requireElement('#card-template', HTMLTemplateElement);
// Ідентифікатор нової вправи - наступний після найбільшого; у ЛР15 його призначатиме сервер
const nextId = Math.max(...exercises.map((item) => item.id)) + 1;
// Контекст будується під час кожної перевірки: значення залежних полів і дата актуальні
const getContext = () => ({
    items: exercises,
    currentId: null,
    today: toLocalIsoDate(new Date()),
    values: { sets: form.elements.sets.value, difficulty: form.elements.difficulty.value },
});
const validation = createFormValidation({
    form, rules: EXERCISE_RULE_MAP, getContext, summary, dependents: EXERCISE_DEPENDENTS_MAP,
});
// Без JavaScript атрибута novalidate немає і форму перевіряє браузер
form.noValidate = true;
form.addEventListener('input', validation.onInput);
form.addEventListener('change', validation.onChange);
form.addEventListener('focusout', validation.onFocusOut);
form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validation.validateAll()) {
        return;
    }
    // Масив exercises не змінюється: нова вправа лише показується
    const result = formDataToItem(new FormData(form));
    if (!result.ok) {
        validation.showError(result.field, describeParseError(result.field));
        return;
    }
    renderPreview(preview, nextId, result.item, template);
    form.reset();
    preview.querySelector('#preview-title').focus();
});
form.addEventListener('reset', validation.reset);
summary.addEventListener('click', validation.onSummaryClick);
//# sourceMappingURL=admin-page.js.map