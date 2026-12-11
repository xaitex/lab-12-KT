// Поля форми: у колекції form.elements є ще кнопки, <fieldset> і <output>,
// тож поля відбираються функцією-перевіркою. Спільні властивості трьох типів
// (name, value, validity, setCustomValidity, form, labels) доступні одразу,
// решта (minLength, min, step) - лише після звуження
export type FormField = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export function isFormField(element: Element): element is FormField {
  return element instanceof HTMLInputElement
    || element instanceof HTMLSelectElement
    || element instanceof HTMLTextAreaElement;
}

export function getFields(form: HTMLFormElement): FormField[] {
  return Array.from(form.elements).filter(isFormField);
}

// Перше поле з указаним name; для групи перемикачів - перший перемикач
export function getField(form: HTMLFormElement, name: string): FormField | null {
  return getFields(form).find((field) => field.name === name) ?? null;
}

export function isRadio(field: FormField): field is HTMLInputElement {
  return field instanceof HTMLInputElement && field.type === 'radio';
}
