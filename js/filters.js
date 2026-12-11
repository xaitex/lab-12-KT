// Стан фільтрів каталогу. Ключі об'єкта збігаються з атрибутами name полів форми.
// Тип FilterState і початковий стан DEFAULT_STATE - у модулі types/filter-state.ts
import { DEFAULT_STATE } from './types/filter-state.js';
export function readFilterState(form) {
    const data = new FormData(form);
    return {
        query: String(data.get('query') ?? DEFAULT_STATE.query),
        category: String(data.get('category') ?? DEFAULT_STATE.category),
        sort: String(data.get('sort') ?? DEFAULT_STATE.sort),
        // невідмічений прапорець у FormData не потрапляє
        baseOnly: data.get('baseOnly') === 'true',
    };
}
// ---------- Стан в адресному рядку (додаткове завдання) ----------
// Збігається з maxlength поля пошуку
const MAX_QUERY_LENGTH = 100;
// Параметри адреси - дані від користувача: кожне значення перевіряється на допустимість,
// недопустиме замінюється значенням за замовчуванням. allowed.categories і allowed.sortKeys -
// переліки допустимих значень (функція не читає глобального стану)
export function parseFilterParams(params, allowed) {
    const query = params.get('query') ?? DEFAULT_STATE.query;
    const category = params.get('category');
    const sort = params.get('sort');
    return {
        query: query.length <= MAX_QUERY_LENGTH ? query : DEFAULT_STATE.query,
        category: allowed.categories.includes(category) ? category : DEFAULT_STATE.category,
        sort: allowed.sortKeys.includes(sort) ? sort : DEFAULT_STATE.sort,
        baseOnly: params.get('baseOnly') === 'true',
    };
}
// У адресу потрапляють лише значення, що відрізняються від початкових: index.html без параметрів
// і є початковим станом
export function buildFilterParams(state) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(state)) {
        if (value !== DEFAULT_STATE[key]) {
            params.set(key, String(value));
        }
    }
    return params;
}
// Значення полів форми зі стану (під час завантаження сторінки за посиланням)
export function writeFilterState(form, state) {
    form.elements.query.value = state.query;
    form.elements.category.value = state.category;
    form.elements.sort.value = state.sort;
    form.elements.baseOnly.checked = state.baseOnly;
}
//# sourceMappingURL=filters.js.map