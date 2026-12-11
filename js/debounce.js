// Відкладений виклик: callback виконується, лише коли між викликами минуло delayMs.
// Ідентифікатор таймера зберігається в замиканні, тож кожен новий виклик скасовує попередній.
// Args - кортеж типів параметрів callback: результат має ті самі параметри, що й передана функція.
// ReturnType<typeof setTimeout> - число в браузері й об'єкт Timeout у Node.js
export function debounce(callback, delayMs) {
    let timerId;
    return (...args) => {
        clearTimeout(timerId);
        timerId = setTimeout(() => callback(...args), delayMs);
    };
}
//# sourceMappingURL=debounce.js.map