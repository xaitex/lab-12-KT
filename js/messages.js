import { formatNumber, pluralize } from './format.js';
const SYMBOL_FORMS = { one: 'символ', few: 'символи', many: 'символів', other: 'символу' };
const MINUTE_FORMS = { one: 'хвилина', few: 'хвилини', many: 'хвилин', other: 'хвилини' };
const isDateType = (field) => field.type === 'date' || field.type === 'datetime-local';
// '2024-01-01' -> '01.01.2024', '2026-12-07T08:00' -> '07.12.2026 08:00'
export function formatBound(value) {
    const [date = '', time] = value.split('T');
    const [year, month, day] = date.split('-');
    return time === undefined ? `${day}.${month}.${year}` : `${day}.${month}.${year} ${time}`;
}
function formatLimit(field, value) {
    if (isDateType(field)) {
        return formatBound(value);
    }
    return field.type === 'time' ? value : formatNumber(Number(value));
}
function symbols(count) {
    return `${formatNumber(count)} ${pluralize(count, SYMBOL_FORMS)}`;
}
// Текст для порожнього обов'язкового поля можна уточнити атрибутом data-required-message
// на самому полі або на <fieldset> групи перемикачів. closest повертає Element без dataset,
// тож результат звужується до HTMLElement
function requiredMessage(field) {
    const holder = field.closest('[data-required-message]');
    if (holder instanceof HTMLElement && holder.dataset.requiredMessage !== undefined) {
        return holder.dataset.requiredMessage;
    }
    if (field.type === 'radio') {
        return 'Оберіть один із варіантів';
    }
    if (field.type === 'checkbox') {
        return 'Позначте це поле';
    }
    return field instanceof HTMLSelectElement ? 'Оберіть значення зі списку' : 'Заповніть це поле';
}
function stepMessage(field) {
    if (!(field instanceof HTMLInputElement)) {
        return 'Введіть значення з допустимим кроком';
    }
    if (field.type === 'datetime-local' || field.type === 'time') {
        const minutes = Number(field.step) / 60;
        return `Оберіть час із кроком ${formatNumber(minutes)} ${pluralize(minutes, MINUTE_FORMS)}, наприклад 18:00 або 18:30`;
    }
    return field.step === '1' || field.step === '' ? 'Введіть ціле число' : `Введіть число з кроком ${field.step}`;
}
function badInputMessage(field) {
    if (isDateType(field)) {
        return 'Введіть повну дату';
    }
    return field.type === 'time' ? 'Введіть повний час' : 'Введіть число';
}
function rangeMessage(field, kind) {
    if (!(field instanceof HTMLInputElement)) {
        return 'Значення поза допустимими межами';
    }
    const limit = formatLimit(field, kind === 'min' ? field.min : field.max);
    const word = kind === 'min' ? 'не раніше' : 'не пізніше';
    if (isDateType(field)) {
        return `Оберіть дату ${word} ${limit}`;
    }
    if (field.type === 'time') {
        return `Оберіть час ${word} ${limit}`;
    }
    return `Значення має бути ${kind === 'min' ? 'не менше' : 'не більше'} ${limit}`;
}
// minLength і maxLength є в полі введення й текстовій області, але не в списку
function lengthLimit(field, kind) {
    if (field instanceof HTMLSelectElement) {
        return 0;
    }
    return kind === 'min' ? field.minLength : field.maxLength;
}
// Порядок елементів - порядок перевірки: показується перша знайдена помилка
const NATIVE_CHECKS = [
    { flag: 'badInput', message: badInputMessage },
    { flag: 'valueMissing', message: requiredMessage },
    {
        flag: 'typeMismatch',
        message: (field) => (field.type === 'email' ? 'Введіть адресу у форматі name@example.com' : 'Введіть значення у правильному форматі'),
    },
    // Формат пояснює атрибут data-pattern-message, бо сам шаблон користувачеві нічого не скаже
    { flag: 'patternMismatch', message: (field) => field.dataset.patternMessage ?? 'Введіть значення у вказаному форматі' },
    { flag: 'tooShort', message: (field) => `Введіть щонайменше ${symbols(lengthLimit(field, 'min'))} (зараз ${formatNumber(field.value.length)})` },
    { flag: 'tooLong', message: (field) => `Введіть не більше ${symbols(lengthLimit(field, 'max'))}` },
    { flag: 'rangeUnderflow', message: (field) => rangeMessage(field, 'min') },
    { flag: 'rangeOverflow', message: (field) => rangeMessage(field, 'max') },
    { flag: 'stepMismatch', message: stepMessage },
];
// Повідомлення для першої вбудованої помилки поля або порожній рядок
export function getNativeMessage(field) {
    const failed = NATIVE_CHECKS.find(({ flag }) => field.validity[flag]);
    return failed === undefined ? '' : failed.message(field);
}
//# sourceMappingURL=messages.js.map