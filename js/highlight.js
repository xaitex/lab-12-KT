import { normalize } from './collection.js';
// Повертає масив із рядків і елемента <mark> для replaceChildren: рядки стають текстовими
// вузлами, тож жоден фрагмент назви не розбирається як розмітка (на відміну від innerHTML)
export function createHighlightedText(text, query) {
    const needle = normalize(query);
    const index = text.toLocaleLowerCase('uk-UA').indexOf(needle);
    if (needle === '' || index === -1) {
        return [text];
    }
    const mark = document.createElement('mark');
    mark.textContent = text.slice(index, index + needle.length);
    return [text.slice(0, index), mark, text.slice(index + needle.length)];
}
//# sourceMappingURL=highlight.js.map