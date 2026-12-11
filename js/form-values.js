// Читання значень FormData. get() повертає string | File | null: String(null) дав би 'null',
// а файл - '[object File]', тому всі варіанти обробляються явно
export function readText(data, name) {
    const value = data.get(name);
    return typeof value === 'string' ? value : '';
}
// Необов'язкове число: порожній рядок, рядок з пробілів і нечислове значення - null, а не 0 чи NaN
// (Number('') === 0, Number('  ') === 0, Number('abc') - NaN)
export function parseOptionalNumber(text) {
    const trimmed = text.trim();
    if (trimmed === '') {
        return null;
    }
    const value = Number(trimmed);
    return Number.isFinite(value) ? value : null;
}
//# sourceMappingURL=form-values.js.map