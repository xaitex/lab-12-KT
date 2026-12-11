// Точка входу форми відгуку на сторінці деталей: формує контекст валідації,
// реєструє обробники подій форми і повідомляє про успіх у живій області.
import { requireElement } from './dom.js';
import { formatDate, toLocalIsoDate, toLocalIsoDateTime } from './format.js';
import { FEEDBACK_DEPENDENTS_MAP, FEEDBACK_RULE_MAP, normalizeText } from './validators.js';
import { readText } from './form-values.js';
import { createFormValidation } from './form-validation.js';
import type { FeedbackContext } from './types/validation.js';

const form = requireElement('#feedback-form', HTMLFormElement);
const summary = requireElement('#feedback-form-errors', HTMLDivElement);
const status = requireElement('#feedback-status', HTMLParagraphElement);
const trainingDate = requireElement('#fb-training-date', HTMLInputElement, form);

// Поточні дата й час і вибрана дата тренування передаються в правила через контекст
function getContext(): FeedbackContext {
  const now = toLocalIsoDateTime(new Date());
  return { today: toLocalIsoDate(new Date()), time: now.slice(11), values: { trainingDate: trainingDate.value } };
}

const validation = createFormValidation({
  form, rules: FEEDBACK_RULE_MAP, getContext, summary, dependents: FEEDBACK_DEPENDENTS_MAP,
});

form.noValidate = true;

form.addEventListener('input', validation.onInput);
form.addEventListener('change', validation.onChange);
form.addEventListener('focusout', validation.onFocusOut);
// Тип події виведено з назви: для 'submit' на HTMLFormElement це SubmitEvent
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
  status.textContent = `Дякуємо, ${name}! Відгук з оцінкою ${readText(data, 'rating')} з 5 надіслано, тренування заплановано на ${formatDate(readText(data, 'trainingDate'))} о ${readText(data, 'trainingTime')}.`;
  form.reset();
});
form.addEventListener('reset', validation.reset);
summary.addEventListener('click', validation.onSummaryClick);
