// Точка входу форми відгуку на сторінці деталей: формує контекст валідації,
// реєструє обробники подій форми і повідомляє про успіх у живій області.
import { requireElement } from './dom.js';
import { formatDateTime, toLocalIsoDateTime } from './format.js';
import { FEEDBACK_RULE_MAP, normalizeText } from './validators.js';
import { readText } from './form-values.js';
import { createFormValidation } from './form-validation.js';
const form = requireElement('#feedback-form', HTMLFormElement);
const summary = requireElement('#feedback-form-errors', HTMLDivElement);
const status = requireElement('#feedback-status', HTMLParagraphElement);
// Поточний час передається в правила через контекст
const getContext = () => ({ now: toLocalIsoDateTime(new Date()) });
const validation = createFormValidation({ form, rules: FEEDBACK_RULE_MAP, getContext, summary });
form.noValidate = true;
form.addEventListener('input', validation.onInput);
form.addEventListener('change', validation.onChange);
form.addEventListener('focusout', validation.onFocusOut);
form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.textContent = '';
    if (!validation.validateAll()) {
        return;
    }
    const data = new FormData(form);
    const name = normalizeText(readText(data, 'name'));
    // Повідомлення в живій області aria-live="polite": програма екранного доступу прочитає його
    // після поточної фрази, а фокус лишається на кнопці надсилання
    status.textContent = `Дякуємо, ${name}! Відгук з оцінкою ${readText(data, 'rating')} з 5 надіслано, тренування заплановано на ${formatDateTime(readText(data, 'trainingAt'))}.`;
    form.reset();
});
form.addEventListener('reset', validation.reset);
summary.addEventListener('click', validation.onSummaryClick);
//# sourceMappingURL=feedback.js.map