// Перевірка полів форми: Constraint Validation API + власні правила, показ помилок
// біля полів і зведення перед формою.
import { getNativeMessage } from './messages.js';
// Перевіряє одне поле і повертає текст помилки або ''. Спершу вбудований стан validity,
// потім власні правила по черзі до першої помилки
export function validateField(field, rules, context) {
    // Власне повідомлення з попередньої перевірки очищується першим: інакше поле
    // лишилося б некоректним (customError) навіть після виправлення значення
    field.setCustomValidity('');
    const nativeMessage = getNativeMessage(field);
    if (nativeMessage !== '') {
        return nativeMessage;
    }
    for (const rule of rules[field.name] ?? []) {
        const message = rule(field.value, context);
        if (message !== '') {
            // стан поля узгоджений з правилом: form.checkValidity() і validity.valid його враховують
            field.setCustomValidity(message);
            return message;
        }
    }
    return '';
}
// Елемент помилки знаходиться за aria-describedby поля (для перемикача - його групи <fieldset>)
function describedOwner(field) {
    return field.type === 'radio' ? field.closest('fieldset') : field;
}
function getErrorElement(field) {
    const ids = describedOwner(field).getAttribute('aria-describedby')?.split(/\s+/) ?? [];
    return ids.map((id) => field.ownerDocument.getElementById(id)).find((element) => element?.classList.contains('form__error')) ?? null;
}
// Усі перемикачі групи отримують однаковий стан aria-invalid
function groupOf(field) {
    return field.type === 'radio' ? [...field.form.elements[field.name]] : [field];
}
// Поля без власних правил і без елемента помилки (прапорець isBase, повзунок RPE)
// завжди коректні, тож елемент помилки для них не потрібен
function setErrorText(field, text) {
    const element = getErrorElement(field);
    if (element !== null) {
        element.textContent = text;
    }
}
export function showFieldError(field, message) {
    setErrorText(field, message);
    for (const element of groupOf(field)) {
        element.setAttribute('aria-invalid', 'true');
    }
}
export function clearFieldError(field) {
    setErrorText(field, '');
    for (const element of groupOf(field)) {
        element.removeAttribute('aria-invalid');
    }
}
export function isErrorShown(field) {
    return field.getAttribute('aria-invalid') === 'true';
}
// Назва поля для зведення: текст <label> або <legend> групи без позначки «(обов'язкове)»
export function getFieldLabel(field) {
    const source = field.type === 'radio' ? field.closest('fieldset').querySelector('legend') : field.labels[0];
    return source.textContent.replace(/\s*\(обов'язкове\)\s*$/, '').trim();
}
// Поля, які перевіряються: willValidate відкидає кнопки, приховані й вимкнені поля;
// з групи перемикачів береться один елемент
export function getValidatableFields(form) {
    const seen = new Set();
    return [...form.elements].filter((element) => {
        if (!element.willValidate || element.name === '' || seen.has(element.name)) {
            return false;
        }
        seen.add(element.name);
        return true;
    });
}
// Перевіряє й показує стан одного поля, повертає текст помилки
export function checkField(field, rules, context) {
    const message = validateField(field, rules, context);
    if (message === '') {
        clearFieldError(field);
    }
    else {
        showFieldError(field, message);
    }
    return message;
}
// Повна перевірка під час надсилання: масив { field, message } для полів з помилками
export function validateForm(form, rules, context) {
    return getValidatableFields(form)
        .map((field) => ({ field, message: checkField(field, rules, context) }))
        .filter(({ message }) => message !== '');
}
// Зведення: заголовок із кількістю і посилання на поля (для групи - на перший перемикач)
export function renderErrorSummary(summary, errors) {
    const items = errors.map(({ field, message }) => {
        const link = document.createElement('a');
        link.href = `#${field.id}`;
        link.textContent = `${getFieldLabel(field)}: ${message}`;
        const item = document.createElement('li');
        item.append(link);
        return item;
    });
    summary.querySelector('.error-summary__title').textContent = `У формі є помилки: ${errors.length}`;
    summary.querySelector('.error-summary__list').replaceChildren(...items);
    summary.hidden = errors.length === 0;
}
export function clearForm(form, summary) {
    for (const field of getValidatableFields(form)) {
        field.setCustomValidity('');
        clearFieldError(field);
    }
    summary.hidden = true;
}
// ---------- Момент перевірки: «пізно повідомити, швидко зняти» ----------
// Для перемикачів, прапорців, списків і файлів немає «закінчив вводити»: їх перевіряє change
const CHOICE_TYPES = new Set(['radio', 'checkbox', 'select-one', 'select-multiple', 'file', 'range']);
const isChoice = (field) => CHOICE_TYPES.has(field.type);
// Обробники для подій форми. Реєструє їх точка входу на самій формі (делегування),
// поле визначається через event.target. getContext викликається під час кожної перевірки,
// тож правила отримують актуальні значення інших полів і поточну дату.
// dependents: { 'sets': ['reps'] } - які поля перевірити повторно після зміни поля-ключа
export function createFormValidation({ form, rules, getContext, summary, dependents = {} }) {
    const check = (field) => checkField(field, rules, getContext());
    const isOwnField = (target) => target.form === form && target.name !== '' && target.willValidate;
    // Залежне поле перевіряється повторно, лише якщо на ньому вже показано помилку
    const recheckDependents = (field) => {
        for (const name of dependents[field.name] ?? []) {
            const dependent = form.elements[name];
            if (isErrorShown(dependent)) {
                check(dependent);
            }
        }
    };
    return {
        // Під час введення помилка не з'являється, але вже показана зникає одразу після виправлення
        onInput(event) {
            const field = event.target;
            if (!isOwnField(field) || isChoice(field)) {
                return;
            }
            if (isErrorShown(field)) {
                check(field);
            }
            recheckDependents(field);
        },
        onChange(event) {
            const field = event.target;
            if (!isOwnField(field) || !isChoice(field)) {
                return;
            }
            check(field);
            recheckDependents(field);
        },
        // focusout, а не blur: blur не спливає до форми
        onFocusOut(event) {
            const field = event.target;
            if (!isOwnField(field) || isChoice(field)) {
                return;
            }
            check(field);
        },
        // Повна перевірка під час надсилання; якщо є помилки, фокус переходить на зведення
        validateAll() {
            const errors = validateForm(form, rules, getContext());
            renderErrorSummary(summary, errors);
            if (errors.length > 0) {
                summary.focus();
            }
            return errors.length === 0;
        },
        reset() {
            clearForm(form, summary);
        },
        // Посилання зведення переводить фокус на поле, а не лише прокручує сторінку до нього
        onSummaryClick(event) {
            const link = event.target.closest('a[href^="#"]');
            if (link === null) {
                return;
            }
            event.preventDefault();
            const target = form.ownerDocument.getElementById(link.hash.slice(1));
            target.scrollIntoView({ block: 'center' });
            target.focus({ preventScroll: true });
        },
    };
}
//# sourceMappingURL=form-validation.js.map