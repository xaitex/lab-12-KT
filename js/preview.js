// Попередній перегляд створеної або зміненої вправи: картка з ЛР8 і об'єкт у форматі JSON.
import { createCard } from './card.js';
// Зображення-замінник: вибраний файл без сервера нікуди не завантажується
const PREVIEW_IMAGE = 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48';
const PREVIEW_ALT = 'Ряди гантелей на стійках у залі для силового тренування';
// Картці потрібні поля, яких немає у формі: їх додає копія об'єкта, сам об'єкт не змінюється
function toCardItem(item) {
    return { ...item, image: PREVIEW_IMAGE, imageAlt: PREVIEW_ALT, available: true, description: item.description ?? '' };
}
export function renderPreview(section, item, template) {
    section.querySelector('.preview__card').replaceChildren(createCard(toCardItem(item), template));
    // textContent: введене користувачем не розбирається як розмітка навіть у перегляді
    section.querySelector('.preview__json').textContent = JSON.stringify(item, null, 2);
    section.hidden = false;
}
//# sourceMappingURL=preview.js.map