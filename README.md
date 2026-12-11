# Силовий Атлет - каталог силових вправ

Навчальний проєкт з дисципліни «Клієнтські технології вебпрограмування» (СумДУ, група ІН-42).
Варіант 8 «Тренування та вправи». Лабораторна робота № 12 «Типізація роботи з DOM і подіями: завершення переведення проєкту на TypeScript».

## Збирання

Вихідний код - у каталозі `src/` (лише `.ts`), сторінки підключають скомпільований `js/`.
Файли в `js/` не редагуються вручну: їх створює компілятор TypeScript.

```
npm install          # TypeScript 7 як залежність розробки
npm run build        # src/ -> js/ (з картами коду .js.map)
npm run watch        # збирання після кожного збереження
npm run typecheck    # лише перевірка типів
```

Каталог `js/` зберігається в репозиторії, бо GitHub Pages публікує сайт без кроку збирання.
Перед кожним комітом виконується `npm run build`, щоб `js/` відповідав `src/`.

Переведення на TypeScript завершено: у ЛР11 - `types/`, `data`, `format`, `collection`, `debounce`, `validators`;
у ЛР12 - модулі роботи з DOM і подіями (`guards`, `form-values`, `dom`, `card`, `catalog`, `stats`, `highlight`,
`actions`, `filters`, `details`, `form-fields`, `messages`, `form-validation`, `form-data`, `preview`,
`description-requirement`) і точки входу (`main`, `details-page`, `admin-page`, `admin-edit-page`, `feedback`).
`tsconfig.json` без `allowJs`/`checkJs`, з `noEmitOnError`: за помилки типу файли в `js/` не створюються.

## Сторінки

| Файл | Призначення |
|---|---|
| `index.html` | Каталог вправ |
| `details.html` | Сторінка деталей вправи + форма відгуку та запису на тренування |
| `about.html` | Про проєкт |
| `admin.html` | Таблиця вправ і форма додавання (навчальна імітація адмінки) |
| `admin-edit.html` | Форма редагування вправи |

## Словник полів моделі вправи

Повний словник разом із полями, доданими в ЛР8, - у файлі [`docs/model.md`](docs/model.md).

## Стан фільтрів каталогу (ЛР9)

Стан зберігається в одному об'єкті (тип `FilterState` і `DEFAULT_STATE` у `src/types/filter-state.ts`). Ключі збігаються з атрибутами `name` полів форми `#catalog-filter-form` і з параметрами адреси (`index.html?query=жим&category=chest`).

| Ключ | Поле форми | Початкове значення (`DEFAULT_STATE`) | Допустимі значення |
|---|---|---|---|
| `query` | `input type="search"` | `''` | рядок до 100 символів |
| `category` | перемикачі-чипи `type="radio"` | `'all'` | `all`, `legs`, `chest`, `back`, `shoulders`, `core`, `arms` |
| `sort` | `select` | `'title-asc'` | `title-asc`, `reps-asc`, `reps-desc`, `difficulty-asc`, `date-desc` |
| `baseOnly` | `input type="checkbox"` | `false` | `true` / `false` |

## Поля форми відгуку та запису на тренування

Вбудовані обмеження й власні правила валідації (ЛР10) для цієї форми і форм адміністратора описано в [`docs/model.md`](docs/model.md#валідація-лр10).

| `name` | Поле | Тип даних | Елемент керування | Обмеження |
|---|---|---|---|---|
| `exerciseId` | Вправа | number | `input type="hidden"` | — |
| `name` | Ім'я | string | `input type="text"` | `required`, `minlength="2"`, `maxlength="60"`, `autocomplete="name"` |
| `email` | Електронна пошта | string | `input type="email"` | `required`, `autocomplete="email"` |
| `phone` | Телефон | string | `input type="tel"` | необов'язкове, `pattern="\+380[0-9]{9}"`, `autocomplete="tel"` |
| `trainingDate` | Дата тренування | date | `input type="date"` | `required`, `min`/`max` |
| `trainingTime` | Час початку | time | `input type="time"` | `required`, `step="1800"` (кожні 30 хв), робочі години 08:00-21:00 |
| `rating` | Оцінка вправи | integer 1–5 | `input type="radio"` | `required` (група) |
| `rpe` | Відчуте навантаження (RPE) | integer 1–10 | `input type="range"` | `min="1"`, `max="10"`, `step="1"` |
| `comment` | Коментар | string | `textarea` | `minlength="10"`, `maxlength="500"` |
| `consent` | Згода з правилами | boolean | `input type="checkbox"` | `required` |
