// Перевірка полів форми: Constraint Validation API + власні правила, показ помилок
// біля полів і зведення перед формою.
import { requireElement } from './dom.js';
import { getField, getFields, isFormField, isRadio } from './form-fields.js';
import { getNativeMessage } from './messages.js';
// Правила поля за атрибутом name; для поля без власних правил - порожній масив
export function getRules(rules, name) {
    return rules.get(name) ?? [];
}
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
    for (const rule of rules) {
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
    return isRadio(field) ? field.closest('fieldset') : field;
}
function getErrorElement(field) {
    const ids = describedOwner(field)?.getAttribute('aria-describedby')?.split(/\s+/) ?? [];
    for (const id of ids) {
        const element = field.ownerDocument.getElementById(id);
        if (element?.classList.contains('form__error') === true) {
            return element;
        }
    }
    return null;
}
// Усі перемикачі групи отримують однаковий стан aria-invalid.
// namedItem повертає RadioNodeList | Element | null, тож результат звужується
function groupOf(field) {
    if (isRadio(field) && field.form !== null) {
        const group = field.form.elements.namedItem(field.name);
        if (group instanceof RadioNodeList) {
            return Array.from(group).filter((node) => node instanceof HTMLInputElement);
        }
    }
    return [field];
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
// Назва поля для зведення: текст <label> або <legend> групи без позначки «(обов'язкове)».
// labels у полі введення може бути null, а [0] має тип HTMLLabelElement | undefined
export function getFieldLabel(field) {
    const source = isRadio(field) ? field.closest('fieldset')?.querySelector('legend') : field.labels?.[0];
    return (source?.textContent ?? field.name).replace(/\s*\(обов'язкове\)\s*$/, '').trim();
}
// Поля, які перевіряються: willValidate відкидає кнопки, приховані й вимкнені поля;
// з групи перемикачів береться один елемент
export function getValidatableFields(form) {
    const seen = new Set();
    return getFields(form).filter((field) => {
        if (!field.willValidate || field.name === '' || seen.has(field.name)) {
            return false;
        }
        seen.add(field.name);
        return true;
    });
}
// Перевіряє й показує стан одного поля, повертає текст помилки
export function checkField(field, rules, context) {
    const message = validateField(field, getRules(rules, field.name), context);
    if (message === '') {
        clearFieldError(field);
    }
    else {
        showFieldError(field, message);
    }
    return message;
}
// Повна перевірка під час надсилання: поля з помилками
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
    requireElement('.error-summary__title', HTMLHeadingElement, summary).textContent = `У формі є помилки: ${errors.length}`;
    requireElement('.error-summary__list', HTMLUListElement, summary).replaceChildren(...items);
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
// Обробники для подій форми. Реєструє їх точка входу на самій формі (делегування).
// Поле визначається через event.target, звужений до FormField цієї форми.
// getContext викликається під час кожної перевірки, тож правила отримують актуальні значення
// інших полів і поточну дату
export function createFormValidation({ form, rules, getContext, summary, dependents = new Map() }) {
    const check = (field) => checkField(field, rules, getContext());
    const ownField = (target) => (target instanceof Element && isFormField(target) && target.form === form && target.name !== '' && target.willValidate ? target : null);
    // Залежне поле перевіряється повторно, лише якщо на ньому вже показано помилку
    const recheckDependents = (field) => {
        for (const name of dependents.get(field.name) ?? []) {
            const dependent = getField(form, name);
            if (dependent !== null && isErrorShown(dependent)) {
                check(dependent);
            }
        }
    };
    return {
        // Під час введення помилка не з'являється, але вже показана зникає одразу після виправлення
        onInput(event) {
            const field = ownField(event.target);
            if (field === null || isChoice(field)) {
                return;
            }
            if (isErrorShown(field)) {
                check(field);
            }
            recheckDependents(field);
        },
        onChange(event) {
            const field = ownField(event.target);
            if (field === null || !isChoice(field)) {
                return;
            }
            check(field);
            recheckDependents(field);
        },
        // focusout, а не blur: blur не спливає до форми
        onFocusOut(event) {
            const field = ownField(event.target);
            if (field === null || isChoice(field)) {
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
            if (!(event.target instanceof Element)) {
                return;
            }
            const link = event.target.closest('a[href^="#"]');
            if (!(link instanceof HTMLAnchorElement)) {
                return;
            }
            event.preventDefault();
            const target = form.ownerDocument.getElementById(link.hash.slice(1));
            target?.scrollIntoView({ block: 'center' });
            target?.focus({ preventScroll: true });
        },
        // Помилка, знайдена не правилами, а під час перетворення даних (ParseResult з ok: false):
        // повідомлення біля поля і зведення з одним пунктом
        showError(name, message) {
            const field = getField(form, name);
            if (field === null) {
                return;
            }
            showFieldError(field, message);
            renderErrorSummary(summary, [{ field, message }]);
            summary.focus();
        },
    };
}
//# sourceMappingURL=form-validation.js.map