// Точка входу сторінки адміністрування: знаходить форму, формує контекст валідації,
// реєструє обробники подій форми й викликає функції інших модулів.
import { exercises } from './data.js';
import { requireElement } from './dom.js';
import { toLocalIsoDate } from './format.js';
import { readText } from './form-values.js';
import { EXERCISE_DEPENDENTS_MAP, EXERCISE_RULE_MAP } from './validators.js';
import { createFormValidation } from './form-validation.js';
import { describeParseError, formDataToItem } from './form-data.js';
import { renderPreview } from './preview.js';
import { isDifficultyRadio, readSelectedLevel, updateDescriptionRequirement } from './description-requirement.js';
const form = requireElement('#exercise-form', HTMLFormElement);
const summary = requireElement('#exercise-form-errors', HTMLDivElement);
const preview = requireElement('#preview', HTMLElement);
const previewTitle = requireElement('#preview-title', HTMLHeadingElement, preview);
const template = requireElement('#card-template', HTMLTemplateElement);
const description = requireElement('#add-description', HTMLTextAreaElement, form);
const descriptionHint = requireElement('#add-description-hint', HTMLParagraphElement, form);
// Ідентифікатор нової вправи - наступний після найбільшого; у ЛР15 його призначатиме сервер
const nextId = Math.max(...exercises.map((item) => item.id)) + 1;
// Контекст будується під час кожної перевірки: значення залежних полів і дата актуальні
function getContext() {
    const data = new FormData(form);
    return {
        items: exercises,
        currentId: null,
        today: toLocalIsoDate(new Date()),
        values: { sets: readText(data, 'sets'), difficulty: readText(data, 'difficulty') },
    };
}
const validation = createFormValidation({
    form, rules: EXERCISE_RULE_MAP, getContext, summary, dependents: EXERCISE_DEPENDENTS_MAP,
});
// Без JavaScript атрибута novalidate немає і форму перевіряє браузер
form.noValidate = true;
form.addEventListener('input', validation.onInput);
// Обробник рівня складності зареєстровано першим: перевірка change бачить уже оновлений required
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
    // Масив exercises не змінюється: нова вправа лише показується
    const result = formDataToItem(new FormData(form));
    if (!result.ok) {
        validation.showError(result.field, describeParseError(result.field));
        return;
    }
    renderPreview(preview, nextId, result.item, template);
    form.reset();
    previewTitle.focus();
});
// Подія reset настає до повернення полів до початкових значень; у початковому стані
// рівень не вибрано, тож опис знову необов'язковий
form.addEventListener('reset', () => {
    validation.reset();
    updateDescriptionRequirement(null, description, descriptionHint);
});
summary.addEventListener('click', validation.onSummaryClick);
//# sourceMappingURL=admin-page.js.map