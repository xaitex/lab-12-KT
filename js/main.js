// Точка входу каталогу: знаходить елементи, зберігає стан, реєструє обробники
// й викликає функцію оновлення. Обчислення - у collection.ts, відображення - у catalog.ts і stats.ts
import { exercises } from './data.js';
import { requireElement } from './dom.js';
import { describeEmptyResult, renderCatalog } from './catalog.js';
import { handleCatalogClick } from './actions.js';
import { formatFavorites, formatFound } from './format.js';
import { applyFilters, calculateStats, countByCategory, countByDifficulty } from './collection.js';
import { renderStats } from './stats.js';
import { buildFilterParams, parseFilterParams, readFilterState, writeFilterState } from './filters.js';
import { debounce } from './debounce.js';
import { DEFAULT_STATE } from './types/filter-state.js';
const SEARCH_DELAY_MS = 250;
const list = requireElement('#catalog-list', HTMLUListElement);
const template = requireElement('#card-template', HTMLTemplateElement);
const counter = requireElement('#favorites-counter', HTMLParagraphElement);
const statsPanel = requireElement('#stats-section', HTMLElement);
const form = requireElement('#catalog-filter-form', HTMLFormElement);
const status = requireElement('#catalog-status', HTMLParagraphElement);
const searchInput = requireElement('#search-input', HTMLInputElement, form);
// Початковий стан відновлюється з адреси, тож відфільтрований каталог можна відкрити за посиланням
let state = parseFilterParams(new URLSearchParams(window.location.search));
// Вибране зберігається поза DOM: картки перебудовуються після кожної зміни стану
const favorites = new Set();
// Єдина функція оновлення сторінки: відображення = render(обробка(дані, стан))
function update() {
    const visible = applyFilters(exercises, state);
    renderCatalog(list, visible, template, exercises.length === 0 ? {} : {
        query: state.query,
        emptyMessage: describeEmptyResult(state),
        resetFormId: form.id,
    });
    for (const id of favorites) {
        list.querySelector(`#exercise-${id} [data-action="favorite"]`)?.setAttribute('aria-pressed', 'true');
    }
    renderStats(statsPanel, calculateStats(visible), countByCategory(visible), countByDifficulty(visible));
    status.textContent = formatFound(visible.length, exercises.length);
    // replaceState не додає запис в історію: кнопка «Назад» не проходитиме кожну літеру пошуку
    const url = new URL(window.location.href);
    url.search = buildFilterParams(state).toString();
    window.history.replaceState(null, '', url);
}
function updateFromForm() {
    state = readFilterState(new FormData(form));
    update();
}
const updateFromSearch = debounce(updateFromForm, SEARCH_DELAY_MS);
// Поле пошуку: ціль події звужується до HTMLInputElement перед зверненням до name
function isSearchField(target) {
    return target instanceof HTMLInputElement && target.name === 'query';
}
// Усі події форми спливають, тож обробники стоять на самій формі
form.addEventListener('input', (event) => {
    if (isSearchField(event.target)) {
        updateFromSearch();
    }
});
// change поля пошуку (після втрати фокуса) не обробляється: його вже обробив input
form.addEventListener('change', (event) => {
    if (!isSearchField(event.target)) {
        updateFromForm();
    }
});
// Enter у полі пошуку надсилає форму: без preventDefault сторінка перезавантажилася б
form.addEventListener('submit', (event) => {
    event.preventDefault();
    updateFromForm();
});
// reset спрацьовує до того, як поля повернуться до початкових значень,
// тому стан береться з DEFAULT_STATE, а не зчитується з форми
form.addEventListener('reset', () => {
    // кнопка «Скинути фільтри» в порожньому стані зникне під час рендеру:
    // фокус переходить у поле пошуку, а не губиться на body
    const focusWasInList = list.contains(document.activeElement);
    state = { ...DEFAULT_STATE };
    update();
    if (focusWasInList) {
        searchInput.focus();
    }
});
list.addEventListener('click', (event) => {
    const result = handleCatalogClick(event, list);
    const id = result?.card.dataset.id;
    if (result?.action !== 'favorite' || id === undefined) {
        return;
    }
    if (result.button.getAttribute('aria-pressed') === 'true') {
        favorites.add(id);
    }
    else {
        favorites.delete(id);
    }
    counter.textContent = formatFavorites(favorites.size);
});
writeFilterState(form, state);
update();
//# sourceMappingURL=main.js.map