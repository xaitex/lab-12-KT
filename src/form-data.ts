// Перетворення даних форми на об'єкт моделі (docs/model.md) і заповнення форми об'єктом.
import { readText, parseOptionalNumber } from './form-values.js';
import { isFormField } from './form-fields.js';
import { isLevel, isMuscleGroup } from './guards.js';
import { normalizeText } from './validators.js';
import type { Exercise, ExerciseDraft } from './types/exercise.js';

// Розрізнюване об'єднання: код, що викликає formDataToItem, не може звернутися до item,
// не перевіривши ok. Варіант помилки називає поле моделі
export type ParseResult =
  | { ok: true; item: ExerciseDraft }
  | { ok: false; field: keyof ExerciseDraft };

// Необов'язковий текст: після нормалізації порожній рядок стає null, а не ''
function optionalText(data: FormData, name: string): string | null {
  const text = normalizeText(readText(data, name));
  return text === '' ? null : text;
}

// Обов'язкове ціле число: порожнє, нечислове чи дробове значення - null
function requiredInteger(data: FormData, name: string): number | null {
  const value = parseOptionalNumber(readText(data, name));
  return value !== null && Number.isInteger(value) ? value : null;
}

// Валідація вже перевірила поля, але компілятор цього не знає: для нього значення
// зі списку - просто рядок. Замість твердження as значення перевіряється ще раз,
// і некоректне (наприклад, змінене в DevTools) дає варіант помилки, а не вправу з undefined.
// Невідмічений прапорець у FormData не потрапляє, тому isBase визначається через has
export function formDataToItem(data: FormData): ParseResult {
  const category = readText(data, 'category');
  if (!isMuscleGroup(category)) {
    return { ok: false, field: 'category' };
  }
  const difficulty = readText(data, 'difficulty');
  if (!isLevel(difficulty)) {
    return { ok: false, field: 'difficulty' };
  }
  const sets = requiredInteger(data, 'sets');
  if (sets === null) {
    return { ok: false, field: 'sets' };
  }
  const reps = requiredInteger(data, 'reps');
  if (reps === null) {
    return { ok: false, field: 'reps' };
  }
  const image = data.get('image');
  return {
    ok: true,
    item: {
      title: normalizeText(readText(data, 'title')),
      code: readText(data, 'code').trim(),
      category,
      difficulty,
      sets,
      reps,
      addedAt: readText(data, 'addedAt'),
      image: image instanceof File && image.name !== '' ? image.name : null,
      description: optionalText(data, 'description'),
      isBase: data.has('isBase'),
    },
  };
}

// Повідомлення біля поля для варіанта помилки ParseResult
export function describeParseError(field: keyof ExerciseDraft): string {
  switch (field) {
    case 'category':
    case 'difficulty':
      return 'Значення не належить до переліку моделі: оберіть варіант зі списку ще раз';
    case 'sets':
    case 'reps':
      return 'Введіть ціле число';
    default:
      return 'Значення поля не вдалося перетворити на дані моделі';
  }
}

// Поля моделі, які є у формі вправи (image не заповнюється: значення поля файлу
// браузер не дозволяє встановити зі скрипта)
const FORM_FIELDS = ['id', 'title', 'code', 'category', 'difficulty', 'sets', 'reps', 'addedAt', 'description', 'isBase'] as const satisfies readonly (keyof Exercise)[];

// Встановлює властивості полів (а не атрибути), тобто поточні значення.
// namedItem повертає RadioNodeList для групи перемикачів, Element для окремого поля або null
export function fillForm(form: HTMLFormElement, item: Exercise): void {
  for (const name of FORM_FIELDS) {
    const element = form.elements.namedItem(name);
    const value = item[name];
    if (element instanceof RadioNodeList) {
      element.value = String(value);   // обирає перемикач із таким value
    } else if (element instanceof HTMLInputElement && element.type === 'checkbox') {
      element.checked = value === true;
    } else if (element !== null && isFormField(element)) {
      element.value = value === null ? '' : String(value);
    }
  }
}
