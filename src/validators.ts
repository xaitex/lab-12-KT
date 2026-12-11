// Власні правила валідації: чисті функції (value, context) -> текст помилки або ''.
// Вони не звертаються до DOM і не викликають new Date(): поточна дата, дані каталогу
// і значення інших полів приходять у context. Сигнатуру описує тип Validator.
import { normalize } from './collection.js';
import { formatNumber, pluralize } from './format.js';
import type { PluralForms } from './format.js';
import type { Exercise, NewExercise } from './types/exercise.js';
import type { Feedback } from './types/feedback.js';
import type { DependentsMap, FeedbackContext, RuleMap, ValidationContext, Validator } from './types/validation.js';

const SYMBOL_FORMS: PluralForms = { one: 'символ', few: 'символи', many: 'символів', other: 'символу' };

// Нормалізація тексту: пробіли на краях прибираються, кілька пробілів поспіль стають одним
export function normalizeText(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

// Для порівняння назв: ще й регістр за правилами української мови (normalize з ЛР9)
const comparable = (text: string): string => normalize(normalizeText(text));

// ---------- Текст ----------

// minlength рахує пробіли, а значення, записане скриптом, взагалі не перевіряє,
// тому довжина після нормалізації перевіряється окремо. Порожнє значення пропускається:
// для обов'язкового поля його вже відхилила вбудована перевірка valueMissing.
// Фабрика правил: контекст правилу не потрібен (unknown), тож воно підходить для обох форм
export function minTrimmedLength(min: number): Validator<unknown> {
  return (value) => {
    const length = normalizeText(value).length;
    if (value === '' || length >= min) {
      return '';
    }
    return `Введіть щонайменше ${formatNumber(min)} ${pluralize(min, SYMBOL_FORMS)}, не враховуючи пробілів на початку й у кінці (зараз ${formatNumber(length)})`;
  };
}

// ---------- Унікальність (context.items, context.currentId) ----------

// Позиція, що редагується (context.currentId), не вважається дублікатом сама себе
function findDuplicate(value: string, context: ValidationContext, field: 'title' | 'code'): Exercise | undefined {
  const needle = comparable(value);
  return context.items.find((item) => item.id !== context.currentId && comparable(item[field]) === needle);
}

export function validateTitleUnique(value: string, context: ValidationContext): string {
  if (normalizeText(value) === '') {
    return '';
  }
  const duplicate = findDuplicate(value, context, 'title');
  return duplicate === undefined ? '' : `Вправа з такою назвою вже є в каталозі (код ${duplicate.code})`;
}

export function validateCodeUnique(value: string, context: ValidationContext): string {
  if (value.trim() === '') {
    return '';
  }
  const duplicate = findDuplicate(value, context, 'code');
  return duplicate === undefined ? '' : `Код ${value.trim()} уже має вправа «${duplicate.title}»`;
}

// ---------- Дата (context.today у форматі РРРР-ММ-ДД, context.time - ГГ:ХХ) ----------

// Рядки в цих форматах порівнюються як рядки: абетковий порядок збігається з хронологічним
export function validateNotInFuture(value: string, context: ValidationContext): string {
  return value !== '' && value > context.today ? 'Дата затвердження не може бути в майбутньому' : '';
}

// Дата тренування: сьогодні або пізніше (рядки РРРР-ММ-ДД порівнюються як дати)
export function validateNotPastDate(value: string, context: FeedbackContext): string {
  return value !== '' && value < context.today ? 'Оберіть сьогоднішню або майбутню дату' : '';
}

export const WORK_HOURS: Readonly<{ from: string; to: string }> = { from: '08:00', to: '21:00' };

// Час із поля type="time" (ГГ:ХХ): не раніше відкриття залу і раніше закриття.
// Рядки однакової довжини з нулями попереду порівнюються як час
export function validateWorkingHours(value: string): string {
  if (value === '' || (value >= WORK_HOURS.from && value < WORK_HOURS.to)) {
    return '';
  }
  return `Зал працює з ${WORK_HOURS.from} до ${WORK_HOURS.to}: оберіть початок тренування в цей час`;
}

// Для сьогоднішньої дати час початку ще не має минути
export function validateTimeNotPassed(value: string, context: FeedbackContext): string {
  if (value === '' || context.values.trainingDate !== context.today || value > context.time) {
    return '';
  }
  return `Сьогодні цей час уже минув (зараз ${context.time}): оберіть пізніший час або іншу дату`;
}

// ---------- Залежності між полями (context.values - значення інших полів форми) ----------

// Обсяг повторень = підходи × повторення, тому він має ділитися на кількість підходів
export function validateRepsDivisible(value: string, context: ValidationContext): string {
  const reps = Number(value);
  const sets = Number(context.values.sets);
  if (value === '' || !Number.isInteger(sets) || sets < 1 || reps % sets === 0) {
    return '';
  }
  const nearest = Math.max(sets, Math.round(reps / sets) * sets);
  return `Обсяг має ділитися на кількість підходів (${formatNumber(sets)}) без остачі, наприклад ${formatNumber(nearest)}`;
}

// Варіант 8: для рівня «Високий» опис техніки обов'язковий і довший за 50 символів
export const ADVANCED_DESCRIPTION_MIN = 51;

export function validateAdvancedDescription(value: string, context: ValidationContext): string {
  const length = normalizeText(value).length;
  if (context.values.difficulty !== 'advanced' || length >= ADVANCED_DESCRIPTION_MIN) {
    return '';
  }
  return `Для рівня «Високий» опишіть техніку довше: потрібно більше 50 символів (зараз ${formatNumber(length)})`;
}

// ---------- Правила за атрибутами name полів ----------

// satisfies перевіряє, що кожен ключ - поле моделі (описка в ключі стає помилкою компіляції),
// а Partial дозволяє не згадувати поля без власних правил

export const EXERCISE_RULES = {
  title: [minTrimmedLength(3), validateTitleUnique],
  code: [validateCodeUnique],
  reps: [validateRepsDivisible],
  addedAt: [validateNotInFuture],
  description: [minTrimmedLength(20), validateAdvancedDescription],
} satisfies Partial<Record<keyof NewExercise, readonly Validator[]>>;

// Які поля перевірити повторно, коли змінилося поле-ключ
export const EXERCISE_DEPENDENTS = {
  sets: ['reps'],
  difficulty: ['description'],
} satisfies Partial<Record<keyof NewExercise, readonly (keyof NewExercise)[]>>;

export const FEEDBACK_RULES = {
  name: [minTrimmedLength(2)],
  trainingDate: [validateNotPastDate],
  trainingTime: [validateWorkingHours, validateTimeNotPassed],
  comment: [minTrimmedLength(10)],
} satisfies Partial<Record<keyof Feedback, readonly Validator<FeedbackContext>[]>>;

// Об'єкти правил перетворюються на Map один раз під час завантаження модуля
export const EXERCISE_RULE_MAP: RuleMap<ValidationContext> = new Map(Object.entries(EXERCISE_RULES));
export const EXERCISE_DEPENDENTS_MAP: DependentsMap = new Map(Object.entries(EXERCISE_DEPENDENTS));
export const FEEDBACK_RULE_MAP: RuleMap<FeedbackContext> = new Map(Object.entries(FEEDBACK_RULES));
// Після зміни дати повторно перевіряється час: сьогоднішній час міг уже минути
export const FEEDBACK_DEPENDENTS_MAP: DependentsMap = new Map([['trainingDate', ['trainingTime']]]);
