// Повідомлення для вбудованих видів помилок (властивості field.validity).
// Межі беруться з атрибутів поля (min, max, minLength, maxLength, step), а не записуються в коді,
// тож після зміни розмітки повідомлення не розійдеться з обмеженням.
import { formatNumber, pluralize } from './format.js';
const SYMBOL_FORMS = { one: 'символ', few: 'символи', many: 'символів', other: 'символу' };
const MINUTE_FORMS = { one: 'хвилина', few: 'хвилини', many: 'хвилин', other: 'хвилини' };
const isDateType = (field) => field.type === 'date' || field.type === 'datetime-local';
// '2024-01-01' -> '01.01.2024', '2026-12-07T08:00' -> '07.12.2026 08:00'
export function formatBound(value) {
    const [date, time] = value.split('T');
    const [year, month, day] = date.split('-');
    return time === undefined ? `${day}.${month}.${year}` : `${day}.${month}.${year} ${time}`;
}
function formatLimit(field, value) {
    return isDateType(field) ? formatBound(value) : formatNumber(Number(value));
}
function symbols(count) {
    return `${formatNumber(count)} ${pluralize(count, SYMBOL_FORMS)}`;
}
// Текст для порожнього обов'язкового поля можна уточнити атрибутом data-required-message
// на самому полі або на <fieldset> групи перемикачів
function requiredMessage(field) {
    const custom = field.closest('[data-required-message]')?.dataset.requiredMessage;
    if (custom !== undefined) {
        return custom;
    }
    if (field.type === 'radio') {
        return 'Оберіть один із варіантів';
    }
    if (field.type === 'checkbox') {
        return 'Позначте це поле';
    }
    return field.tagName === 'SELECT' ? 'Оберіть значення зі списку' : 'Заповніть це поле';
}
function stepMessage(field) {
    if (field.type === 'datetime-local' || field.type === 'time') {
        const minutes = Number(field.step) / 60;
        return `Оберіть час із кроком ${formatNumber(minutes)} ${pluralize(minutes, MINUTE_FORMS)}, наприклад 18:00 або 18:30`;
    }
    return field.step === '1' || field.step === '' ? 'Введіть ціле число' : `Введіть число з кроком ${field.step}`;
}
// Порядок ключів - порядок перевірки: показується перша знайдена помилка
const MESSAGES = {
    badInput: (field) => (isDateType(field) ? 'Введіть повну дату' : 'Введіть число'),
    valueMissing: requiredMessage,
    typeMismatch: (field) => (field.type === 'email'
        ? 'Введіть адресу у форматі name@example.com'
        : 'Введіть значення у правильному форматі'),
    // Формат пояснює атрибут data-pattern-message, бо сам шаблон користувачеві нічого не скаже
    patternMismatch: (field) => field.dataset.patternMessage ?? 'Введіть значення у вказаному форматі',
    tooShort: (field) => `Введіть щонайменше ${symbols(field.minLength)} (зараз ${formatNumber(field.value.length)})`,
    tooLong: (field) => `Введіть не більше ${symbols(field.maxLength)}`,
    rangeUnderflow: (field) => (isDateType(field)
        ? `Оберіть дату не раніше ${formatLimit(field, field.min)}`
        : `Значення має бути не менше ${formatLimit(field, field.min)}`),
    rangeOverflow: (field) => (isDateType(field)
        ? `Оберіть дату не пізніше ${formatLimit(field, field.max)}`
        : `Значення має бути не більше ${formatLimit(field, field.max)}`),
    stepMismatch: stepMessage,
};
// Повідомлення для першої вбудованої помилки поля або порожній рядок
export function getNativeMessage(field) {
    const failed = Object.keys(MESSAGES).find((key) => field.validity[key]);
    return failed === undefined ? '' : MESSAGES[failed](field);
}
//# sourceMappingURL=messages.js.map