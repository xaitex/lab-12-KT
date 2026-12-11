# Словник моделі вправи


Ці назви використовуються без змін в атрибутах `name`, у валідації JavaScript, в інтерфейсі TypeScript і в ключах JSON для API.

Стовпець «Тип TypeScript» - поле інтерфейсу `Exercise` з модуля `src/types/exercise.ts` (ЛР11). Типи описують форму даних; межі значень і формати зі стовпця «Обмеження» типами не виражаються і перевіряються атрибутами форми та власними правилами валідації.

| `name` | Поле | Тип даних | Тип TypeScript | Елемент керування | Обмеження |
|---|---|---|---|---|---|
| `id` | Ідентифікатор | number | `readonly id: number` | `input type="hidden"` | лише у формі редагування |
| `title` | Назва вправи | string | `string` | `input type="text"` | `required`, `minlength="3"`, `maxlength="80"` |
| `code` | Код вправи | string | `string` | `input type="text"` | `required`, `pattern="[A-Z]{2}-[0-9]{3}"` (напр. `SQ-001`) |
| `category` | Група м'язів | enum: `legs`, `chest`, `back`, `shoulders`, `core`, `arms` | `MuscleGroup` (з масиву `MUSCLE_GROUPS`) | `select` | `required`, перший пункт порожній |
| `difficulty` | Рівень складності | enum: `beginner`, `intermediate`, `advanced` | `Level` (з масиву `LEVELS`) | `input type="radio"` | `required` (група) |
| `reps` | Обсяг повторень за тренування | integer | `number` | `input type="number"` | `required`, `min="1"`, `max="100"`, `step="1"` (варіант 8: від 1 до 100) |
| `addedAt` | Дата затвердження в програмі | date (ISO 8601) | `string` (РРРР-ММ-ДД) | `input type="date"` | `required`, `min="2024-01-01"`, `max="2027-12-31"` |
| `image` | Зображення | file | `string` (адреса зображення в даних) | `input type="file"` | `accept="image/avif,image/webp,image/jpeg,image/png"` |
| `description` | Опис техніки | string | `string \| null` (`null` - опису немає) | `textarea` | `minlength="20"`, `maxlength="1000"` |
| `isBase` | Базова змагальна вправа | boolean | `boolean` | `input type="checkbox"` | `value="true"`; невідмічений прапорець не надсилається |

### Поля, додані в ЛР8 (дані каталогу в `src/data.ts`)

Ці поля не мають елементів керування у формах адміністратора: їх використовує рендер карток і сторінки деталей.

| Поле | Значення | Тип даних | Тип TypeScript | Де показується | Обмеження |
|---|---|---|---|---|---|
| `sets` | Кількість підходів у рекомендованій схемі | integer | `number` | картка (схема «підходи × повторення»), деталі; з ЛР10 - поле `input type="number"` у формах адміністратора | `required`, `min="1"`, `max="10"`, `step="1"`; `reps` ділиться на `sets` без остачі |
| `imageAlt` | Альтернативний текст зображення | string | `string` | `alt` зображення в картці й на сторінці деталей | описує вміст зображення, а не назву вправи |
| `imageCaption` | Підпис до зображення | string | `string` | `figcaption` на сторінці деталей | - |
| `biomechanics` | Абзаци розділу «Опис та біомеханіка» | string[] | `readonly string[]` | сторінка деталей | щонайменше один абзац, лише текст без розмітки |
| `muscles` | Цільові м'язи | string | `string` | список характеристик | - |
| `equipment` | Необхідне обладнання | string | `string` | список характеристик | - |
| `available` | Вправа доступна в програмі | boolean | `boolean` | позначка стану в картці, атрибут `data-available` | `false` - тимчасово недоступна |
| `programLevels` | Програма за рівнями (варіант 8) | object[] | `readonly ProgramLevel[]` | таблиця на сторінці деталей | рівно три рівні |

Поле `image` у даних зберігає адресу зображення без параметрів; ширину й формат додає функція `buildImageUrl`. Поле `id` у даних - число, у рядку запиту - рядок із цифр (`details.html?id=2`): рядок перетворює на число функція `lookupItem`.

Структура елемента `programLevels` (інтерфейс `ProgramLevel`):

| Поле | Значення | Тип даних | Тип TypeScript | Як виводиться |
|---|---|---|---|---|
| `level` | Рівень підготовки (стаж) | string | `string` | `<th scope="row">` |
| `sets` | Кількість робочих підходів | integer | `number` | `<data>`, «3 підходи» |
| `repsFrom`, `repsTo` | Повторення в підході, діапазон | integer | `number` | `<data value="repsTo">`, «8-10 повторень» |
| `intensityFrom`, `intensityTo` | Інтенсивність, % від 1RM | integer | `number` | `<data>`, «65-70 %»; 0 означає вагу власного тіла |
| `restMinutes` | Відпочинок між підходами, хв | integer | `number` | `<time datetime="PT2M">`, «2 хвилини» |

### Похідні типи (ЛР11)

| Тип | Визначення | Призначення |
|---|---|---|
| `MuscleGroup` | `(typeof MUSCLE_GROUPS)[number]` | об'єднання літералів `'legs' \| 'chest' \| 'back' \| 'shoulders' \| 'core' \| 'arms'` |
| `Level` | `(typeof LEVELS)[number]` | `'beginner' \| 'intermediate' \| 'advanced'`; порядок у масиві - порядок зростання складності |
| `NewExercise` | `Omit<Exercise, 'id'>` | нова вправа без ідентифікатора; ключі `keyof NewExercise` перевіряють об'єкт правил валідації |
| `SortKey`, `FilterState` | `src/types/filter-state.ts` | стан фільтрів каталогу і ключі сортування |
| `ValidationContext`, `Validator` | `src/types/validation.ts` | контекст і сигнатура власних правил валідації |
| `Feedback` | `src/types/feedback.ts` | дані форми відгуку |

### Дані для ЛР9

У `src/data.ts` 15 вправ п'яти категорій. Категорія `arms` («Руки (біцепс і трицепс)») є в переліку чипів фільтра, але не має жодної вправи: на ній перевіряється порожній стан.

- Назви на «Ґ», «Є», «І», «Ї» (а також на «Г», «Д», «Е», «Ж») перевіряють сортування за українською абеткою.
- Однакове значення `reps` мають пари 5 і 11 (36), 7 і 9 (30), 6 і 13 (45), 2 і 14 (32), 3 і 15 (15): на них перевіряється стабільність сортування.
- Однакову дату `addedAt` мають вправи 14 і 15.

## Валідація (ЛР10)

Вбудовані обмеження лишаються в розмітці й працюють без JavaScript. Власні правила - чисті функції в `src/validators.ts` (тип `Validator`) (об'єкти `EXERCISE_RULES` і `FEEDBACK_RULES` за атрибутами `name`). Повідомлення для вбудованих помилок формує `src/messages.js` з атрибутів поля.

### Форма вправи (`admin.html`, `admin-edit.html`)

| `name` | Вбудовані обмеження | Власні правила | Контекст правила |
|---|---|---|---|
| `title` | `required`, `minlength="3"`, `maxlength="80"` | щонайменше 3 символи після нормалізації (`trim`, кілька пробілів -> один); назва унікальна в каталозі без урахування регістру й пробілів | `items`, `currentId` (вправа, що редагується, не дублікат сама себе) |
| `code` | `required`, `pattern="[A-Z]{2}-[0-9]{3}"`, `maxlength="6"`, `data-pattern-message` | код унікальний у каталозі | `items`, `currentId` |
| `category` | `required` (перший пункт порожній) | - | - |
| `difficulty` | `required` у групі перемикачів, `data-required-message` на `<fieldset>` | - (ключ залежності для `description`) | - |
| `sets` | `required`, `min="1"`, `max="10"`, `step="1"` | - (ключ залежності для `reps`) | - |
| `reps` | `required`, `min="1"`, `max="100"`, `step="1"` | ділиться на `sets` без остачі | `values.sets` |
| `addedAt` | `required`, `min="2024-01-01"`, `max="2027-12-31"` | не в майбутньому | `today` (РРРР-ММ-ДД, передає точка входу) |
| `image` | `accept` | - | - |
| `description` | `minlength="20"`, `maxlength="1000"` | якщо заповнено, щонайменше 20 символів після нормалізації; для рівня `advanced` обов'язковий і довший за 50 символів (ЛР12: зміна рівня за подією `change` вмикає властивість `required` текстової області й змінює підказку) | `values.difficulty` |
| `isBase` | - | - | - |

Залежні поля: зміна `sets` повторно перевіряє `reps`, зміна `difficulty` - `description`, якщо на залежному полі вже показано помилку.

Об'єкт моделі з форми (`formDataToItem`): текст нормалізується, `reps` і `sets` - числа, порожній необов'язковий `description` - `null`, `isBase` - `formData.has('isBase')`, `image` - ім'я вибраного файлу або `null`, `addedAt` лишається рядком РРРР-ММ-ДД.

### Форма відгуку (`details.html`)

| `name` | Тип TypeScript (`Feedback`) | Вбудовані обмеження | Власні правила | Контекст |
|---|---|---|---|---|
| `name` | `string` | `required`, `minlength="2"`, `maxlength="60"` | щонайменше 2 символи після нормалізації | - |
| `email` | `string` | `required`, `type="email"`, `maxlength="100"` | - (повідомлення для `valueMissing` і `typeMismatch`) | - |
| `phone` | `string \| null` | `pattern="\+380[0-9]{9}"`, `maxlength="13"`, `data-pattern-message` | - (необов'язкове: порожнє поле не перевіряється) | - |
| `trainingDate` | `string` (РРРР-ММ-ДД), `type="date"` | `required`, `min`, `max` | не раніше сьогодні | `today` (РРРР-ММ-ДД) |
| `trainingTime` | `string` (ГГ:ХХ), `type="time"` (ЛР12, варіант 8) | `required`, `step="1800"` | у робочі години з 08:00 до 21:00; для сьогоднішньої дати - ще не минув | `time` (ГГ:ХХ), `values.trainingDate`; після зміни дати час перевіряється повторно |
| `rating` | `number` | `required` у групі перемикачів, `data-required-message` | - | - |
| `rpe` | `number` | `min="1"`, `max="10"`, `step="1"` | - | - |
| `comment` | `string \| null` | `minlength="10"`, `maxlength="500"` | якщо заповнено, щонайменше 10 символів після нормалізації | - |
| `consent` | `boolean` | `required`, `data-required-message` (пояснює, на що згода) | - | - |

Усі власні правила мають бути повторені на сервері (ЛР15): клієнтська перевірка лише підказує користувачеві.
