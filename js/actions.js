// Дії користувача в картках. Стан зберігається в атрибутах ARIA,
// які розуміють і CSS, і програми екранного доступу.
export function toggleFavorite(button) {
    const pressed = button.getAttribute('aria-pressed') === 'true';
    button.setAttribute('aria-pressed', String(!pressed));
}
export function toggleDescription(button, card) {
    const description = card.querySelector('.card__desc');
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    description.hidden = expanded;
    button.querySelector('.card__action-label').textContent = expanded ? 'Показати опис' : 'Сховати опис';
}
// Один делегований обробник на списку: дія визначається атрибутом data-action
// найближчої кнопки, тож він працює і з картками, створеними після реєстрації.
// Повертає назву виконаної дії або null.
export function handleCatalogClick(event) {
    const button = event.target.closest('[data-action]');
    if (button === null || !event.currentTarget.contains(button)) {
        return null;
    }
    const card = button.closest('.card');
    const action = button.dataset.action;
    if (action === 'favorite') {
        toggleFavorite(button);
    }
    else if (action === 'toggle-description') {
        toggleDescription(button, card);
    }
    else {
        return null;
    }
    return action;
}
//# sourceMappingURL=actions.js.map