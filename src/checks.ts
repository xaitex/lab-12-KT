// Тимчасовий модуль перевірок: виконується в Node.js командою npm run checks.
// Перевіряє чисті модулі й функції, що працюють лише з FormData і URLSearchParams
// (обидва класи є в Node.js), тому document і window тут не потрібні.
// Модулі з функціями DOM імпортуються безпечно: до DOM вони звертаються лише під час виклику.
import { exercises } from './data.js';
import {
  applyFilters, calculateStats, countByCategory, countByDifficulty, filterByQuery, getComparator, lookupItem,
} from './collection.js';
import { buildDetailsUrl, categoryLabel, levelLabel, LIFT_FORMS, pluralize } from './format.js';
import { debounce } from './debounce.js';
import {
  EXERCISE_RULES, minTrimmedLength, validateAdvancedDescription, validateNotInFuture, validateRepsDivisible,
  validateTitleUnique,
} from './validators.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import { LEVELS, MUSCLE_GROUPS } from './types/exercise.js';
import type { FeedbackContext, ValidationContext } from './types/validation.js';
import { isCategoryFilter, isLevel, isMuscleGroup, isSortKey } from './guards.js';
import { parseOptionalNumber, readText } from './form-values.js';
import { isCardAction } from './actions.js';
import { buildFilterParams, parseFilterParams, readFilterState } from './filters.js';
import { formDataToItem } from './form-data.js';
import { describeDescriptionHint } from './description-requirement.js';
import { FEEDBACK_RULE_MAP, validateTimeNotPassed, validateWorkingHours } from './validators.js';
import { getRules } from './form-validation.js';

let total = 0;

function assert(condition: boolean, message: string): void {
  total += 1;
  console.assert(condition, message);
}

function context(overrides: Partial<ValidationContext> = {}): ValidationContext {
  return {
    items: exercises,
    currentId: null,
    today: '2026-12-11',
    values: { sets: '4', difficulty: 'beginner' },
    ...overrides,
  };
}

function checkCollection(): void {
  const lower = filterByQuery(exercises, 'жим');
  const mixed = filterByQuery(exercises, '  ЖиМ  ');
  assert(lower.length > 0 && lower.length === mixed.length, 'пошук не залежить від регістру й пробілів на краях');
  assert(filterByQuery(exercises, '   ').length === exercises.length, 'запит із пробілів - без обмежень');

  const sorted = applyFilters(exercises, { ...DEFAULT_STATE, sort: 'reps-desc' });
  assert(sorted.every((item, i) => i === 0 || (sorted[i - 1]?.reps ?? 0) >= item.reps), 'сортування reps-desc');
  assert(exercises[0]?.id === 1, 'applyFilters не змінює вихідний масив');
  const [first, second] = exercises;
  assert(first !== undefined && second !== undefined && getComparator('date-desc')(first, second) > 0,
    'getComparator: date-desc ставить новішу вправу першою');

  const empty = calculateStats([]);
  assert(empty.count === 0 && empty.average === null && empty.min === null && empty.max === null,
    'статистика порожнього масиву: null замість NaN і нескінченностей');
  const stats = calculateStats(exercises);
  assert(stats.min === 15 && stats.max === 60, 'мінімум і максимум обсягу');

  const byCategory = countByCategory(exercises);
  assert(byCategory.arms === 0, 'countByCategory: група без вправ має 0');
  assert(Object.keys(byCategory).length === MUSCLE_GROUPS.length, 'countByCategory: є всі групи');
  assert(countByCategory([]).legs === 0, 'countByCategory порожнього масиву');
  const byLevel = countByDifficulty(exercises);
  assert(LEVELS.reduce((sum, level) => sum + byLevel[level], 0) === exercises.length, 'countByDifficulty: сума = кількість');

  const found = lookupItem(exercises, '2');
  assert(found.status === 'found' && found.item.id === 2, 'lookupItem: наявний id');
  const missing = lookupItem(exercises, 'x9');
  assert(missing.status === 'not-found' && missing.id === 'x9', 'lookupItem: неіснуючий id');
  const absent = lookupItem(exercises, null);
  assert(absent.status === 'not-found' && absent.id === null, 'lookupItem: null');
  assert(lookupItem(exercises, '999').status === 'not-found', 'lookupItem: число, якого немає в даних');
}

function checkFormat(): void {
  assert(pluralize(1, LIFT_FORMS) === 'підйом', 'pluralize 1');
  assert(pluralize(2, LIFT_FORMS) === 'підйоми', 'pluralize 2');
  assert(pluralize(5, LIFT_FORMS) === 'підйомів', 'pluralize 5');
  assert(pluralize(11, LIFT_FORMS) === 'підйомів', 'pluralize 11');
  assert(pluralize(21, LIFT_FORMS) === 'підйом', 'pluralize 21');
  assert(pluralize(1.5, LIFT_FORMS) === 'підйому', 'pluralize 1,5 - форма other');

  const categoryLabels = MUSCLE_GROUPS.map(categoryLabel);
  assert(categoryLabels.join('|') === "Ноги та сідниці|Грудні м'язи|М'язи спини|Плечовий пояс|Кор та стабілізатори|Руки (біцепс і трицепс)",
    'підпис кожної групи м\'язів');
  assert(LEVELS.map(levelLabel).join('|') === 'Початковий|Середній|Високий', 'підпис кожного рівня');

  assert(buildDetailsUrl(7, 'https://example.com/catalog/index.html') === 'https://example.com/catalog/details.html?id=7',
    'адреса сторінки деталей');
}

function checkValidators(): void {
  const editing = context({ currentId: 2 });
  assert(validateTitleUnique('  жим штанги ЛЕЖАЧИ на горизонтальній лаві (bench press) ', context()) !== '',
    'унікальність: дублікат з іншим регістром і пробілами');
  assert(validateTitleUnique('Жим штанги лежачи на горизонтальній лаві (Bench Press)', editing) === '',
    'унікальність: вправа, що редагується, не дублікат сама себе');
  assert(validateNotInFuture('2026-12-12', context()) !== '', 'дата після today з контексту - помилка');
  assert(validateNotInFuture('2026-12-11', context()) === '', 'дата, що дорівнює today, допустима');
  assert(validateRepsDivisible('30', context()) !== '' && validateRepsDivisible('32', context()) === '', 'обсяг ділиться на підходи');
  assert(validateAdvancedDescription('Коротко.', context({ values: { sets: '4', difficulty: 'advanced' } })) !== '',
    'короткий опис для рівня «Високий»');
  assert(minTrimmedLength(3)('  ab  ', null) !== '' && minTrimmedLength(3)('', null) === '', 'довжина після trim');
  assert(EXERCISE_RULES.title.length === 2, 'правила назви');
}

function checkDebounce(): Promise<void> {
  const calls: string[] = [];
  const record = debounce((query: string) => calls.push(query), 30);
  record('ж');
  record('жи');
  record('жим');
  return new Promise((resolve) => {
    setTimeout(() => {
      assert(calls.length === 1 && calls[0] === 'жим', 'debounce: один виклик з останнім аргументом');
      resolve();
    }, 80);
  });
}

// ---------- ЛР12: функції-перевірки, FormData, URLSearchParams ----------

// FormData з об'єкта: масив дає кілька значень з одним іменем (група прапорців)
function toFormData(fields: Readonly<Record<string, string | readonly string[]>>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) {
    for (const item of typeof value === 'string' ? [value] : value) {
      data.append(name, item);
    }
  }
  return data;
}

function checkGuards(): void {
  assert(isMuscleGroup('legs'), 'isMuscleGroup: коректне значення');
  assert(!isMuscleGroup('Legs'), 'isMuscleGroup: інший регістр - не група');
  assert(!isMuscleGroup(''), 'isMuscleGroup: порожній рядок');
  assert(isLevel('advanced') && !isLevel('ADVANCED') && !isLevel(''), 'isLevel: коректне, інший регістр, порожнє');
  assert(isCategoryFilter('all') && isCategoryFilter('chest') && !isCategoryFilter('juice'), 'isCategoryFilter: all, група, підробка');
  assert(isSortKey('reps-desc') && !isSortKey('Reps-Desc') && !isSortKey(''), 'isSortKey: коректне, інший регістр, порожнє');
  assert(!isMuscleGroup(null) && !isSortKey(undefined), 'функції-перевірки приймають null і undefined');
  assert(!isCardAction(undefined), 'isCardAction(undefined): у кнопки немає data-action');
  assert(isCardAction('favorite') && !isCardAction('delete'), 'isCardAction: відома й невідома дія');
}

function checkFormValues(): void {
  assert(parseOptionalNumber('') === null, 'parseOptionalNumber: порожній рядок - null, а не 0');
  assert(parseOptionalNumber('   ') === null, 'parseOptionalNumber: рядок з пробілів - null');
  assert(parseOptionalNumber('abc') === null, 'parseOptionalNumber: нечисловий рядок - null, а не NaN');
  assert(parseOptionalNumber(' 12 ') === 12, 'parseOptionalNumber: число з пробілами');
  const data = new FormData();
  data.append('image', new File(['x'], 'squat.jpg'));
  assert(readText(data, 'image') === '' && readText(data, 'missing') === '', 'readText: файл і відсутнє поле - порожній рядок');
}

function checkFilters(): void {
  const fake = readFilterState(toFormData({ query: 'жим', category: 'juice', sort: 'price-asc' }));
  assert(fake.category === DEFAULT_STATE.category && fake.sort === DEFAULT_STATE.sort && fake.query === 'жим',
    'readFilterState: підроблені категорія й сортування замінено значеннями DEFAULT_STATE');
  const empty = readFilterState(new FormData());
  assert(JSON.stringify(empty) === JSON.stringify(DEFAULT_STATE), 'readFilterState: порожній FormData - стан за замовчуванням');
  const valid = readFilterState(toFormData({ query: '', category: 'back', sort: 'reps-asc', baseOnly: 'true' }));
  assert(valid.category === 'back' && valid.sort === 'reps-asc' && valid.baseOnly, 'readFilterState: коректні значення');
  const fromUrl = parseFilterParams(new URLSearchParams('category=chest&sort=bogus&baseOnly=true'));
  assert(fromUrl.category === 'chest' && fromUrl.sort === 'title-asc' && fromUrl.baseOnly, 'parseFilterParams: невідоме сортування');
  assert(buildFilterParams(DEFAULT_STATE).toString() === '', 'buildFilterParams: початковий стан - порожня адреса');
  assert(buildFilterParams({ ...DEFAULT_STATE, category: 'arms' }).toString() === 'category=arms', 'buildFilterParams: лише змінені');
}

const VALID_FORM = {
  title: '  Жим   гантелей   лежачи  ',
  code: ' DB-777 ',
  category: 'chest',
  difficulty: 'intermediate',
  sets: '4',
  reps: '32',
  addedAt: '2026-12-01',
  description: '   ',
} as const;

function checkFormData(): void {
  const result = formDataToItem(toFormData(VALID_FORM));
  assert(result.ok, 'formDataToItem: коректні дані - ok: true');
  if (result.ok) {
    const { item } = result;
    assert(item.title === 'Жим гантелей лежачи' && item.code === 'DB-777', 'formDataToItem: нормалізація пробілів');
    assert(item.description === null, 'formDataToItem: порожній необов\'язковий опис - null');
    assert(item.isBase === false, 'formDataToItem: невідмічений прапорець - false');
    assert(item.sets === 4 && item.reps === 32 && item.image === null, 'formDataToItem: числа й відсутній файл');
  }
  const badCategory = formDataToItem(toFormData({ ...VALID_FORM, category: 'juice' }));
  assert(!badCategory.ok && badCategory.field === 'category', 'formDataToItem: некоректна категорія - варіант помилки');
  const badSets = formDataToItem(toFormData({ ...VALID_FORM, sets: '' }));
  assert(!badSets.ok && badSets.field === 'sets', 'formDataToItem: порожнє обов\'язкове число - варіант помилки');
  const checked = formDataToItem(toFormData({ ...VALID_FORM, isBase: 'true' }));
  assert(checked.ok && checked.item.isBase, 'formDataToItem: відмічений прапорець - true');
}

function checkVariant(): void {
  const feedback = (trainingDate: string): FeedbackContext => ({ today: '2026-12-11', time: '18:10', values: { trainingDate } });
  assert(validateWorkingHours('08:00') === '' && validateWorkingHours('20:30') === '', 'робочі години: межі включно з 08:00');
  assert(validateWorkingHours('07:30') !== '' && validateWorkingHours('21:00') !== '', 'робочі години: до відкриття й після закриття');
  assert(validateTimeNotPassed('18:00', feedback('2026-12-11')) !== '', 'сьогодні 18:00 о 18:10 уже минуло');
  assert(validateTimeNotPassed('18:00', feedback('2026-12-12')) === '', 'завтра 18:00 ще не минуло');
  assert(getRules(FEEDBACK_RULE_MAP, 'trainingTime').length === 2 && getRules(FEEDBACK_RULE_MAP, 'rpe').length === 0,
    'getRules: правила за name з Map, для поля без правил - порожній масив');
  assert(describeDescriptionHint('advanced').startsWith('Обов') && describeDescriptionHint(null).startsWith('Необов'),
    'підказка опису залежить від рівня');
}

async function main(): Promise<void> {
  checkCollection();
  checkFormat();
  checkValidators();
  await checkDebounce();
  const before = total;
  checkGuards();
  checkFormValues();
  checkFilters();
  checkFormData();
  checkVariant();
  console.log(`Перевірок ЛР11: ${before}, нових перевірок ЛР12: ${total - before}`);
  console.log(`Перевірок виконано: ${total}`);
}

await main();
