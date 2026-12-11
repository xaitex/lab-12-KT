export function isFormField(element) {
    return element instanceof HTMLInputElement
        || element instanceof HTMLSelectElement
        || element instanceof HTMLTextAreaElement;
}
export function getFields(form) {
    return Array.from(form.elements).filter(isFormField);
}
// Перше поле з указаним name; для групи перемикачів - перший перемикач
export function getField(form, name) {
    return getFields(form).find((field) => field.name === name) ?? null;
}
export function isRadio(field) {
    return field instanceof HTMLInputElement && field.type === 'radio';
}
//# sourceMappingURL=form-fields.js.map