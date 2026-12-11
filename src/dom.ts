// Пошук обов'язкового елемента потрібного типу. instanceof перевіряє тип під час виконання
// і водночас звужує його: результат має тип T, а не Element | null.
// Для null instanceof теж дає false, тож одна перевірка покриває обидва випадки:
// елемента немає або він іншого типу. Помилка з назвою селектора видна одразу під час
// завантаження сторінки, а не тоді, коли хтось натисне кнопку.
// type: new () => T - конструктор, що створює T: передавши HTMLFormElement, отримуємо HTMLFormElement.
// root: пошук у документі, картці чи фрагменті шаблону
export function requireElement<T extends Element>(
  selector: string,
  type: new () => T,
  root: ParentNode = document,
): T {
  const element = root.querySelector(selector);
  if (!(element instanceof type)) {
    throw new Error(`Не знайдено елемент ${selector} потрібного типу (${type.name})`);
  }
  return element;
}
