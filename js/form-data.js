// Перетворення даних форми на об'єкт моделі (docs/model.md) і заповнення форми об'єктом.
import { normalizeText } from './validators.js';
const getString = (formData, name) => String(formData.get(name) ?? '');
// Необов'язковий текст: після нормалізації порожній рядок стає null, а не ''
function optionalText(formData, name) {
    const text = normalizeText(getString(formData, name));
    return text === '' ? null : text;
}
// Число: порожній рядок стає null, а не 0 (Number('') === 0)
function optionalNumber(formData, name) {
    const value = getString(formData, name).trim();
    return value === '' ? null : Number(value);
}
// Чиста функція: FormData -> об'єкт моделі вправи. Невідмічений прапорець у FormData
// не потрапляє зовсім, тому isBase визначається через has. id передає точка входу
export function formDataToItem(formData, id) {
    const image = formData.get('image');
    return {
        id,
        title: normalizeText(getString(formData, 'title')),
        code: getString(formData, 'code').trim(),
        category: getString(formData, 'category'),
        difficulty: getString(formData, 'difficulty'),
        sets: optionalNumber(formData, 'sets'),
        reps: optionalNumber(formData, 'reps'),
        addedAt: getString(formData, 'addedAt'),
        image: image instanceof File && image.name !== '' ? image.name : null,
        description: optionalText(formData, 'description'),
        isBase: formData.has('isBase'),
    };
}
// Поля моделі, які є у формі вправи (image не заповнюється: значення поля файлу
// браузер не дозволяє встановити зі скрипта)
const FORM_FIELDS = ['id', 'title', 'code', 'category', 'difficulty', 'sets', 'reps', 'addedAt', 'description', 'isBase'];
// Встановлює властивості полів (а не атрибути), тобто поточні значення
export function fillForm(form, item) {
    for (const name of FORM_FIELDS) {
        const element = form.elements[name];
        if (element === undefined) {
            continue;
        }
        const value = item[name];
        if (element instanceof RadioNodeList) {
            element.value = String(value); // обирає перемикач із таким value
        }
        else if (element.type === 'checkbox') {
            element.checked = Boolean(value);
        }
        else {
            element.value = value === null || value === undefined ? '' : String(value);
        }
    }
}
//# sourceMappingURL=form-data.js.map