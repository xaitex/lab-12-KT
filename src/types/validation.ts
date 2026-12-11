// Контекст і тип власних правил валідації (ЛР10)
import type { Exercise, NewExercise } from './exercise.js';

// Контекст правил форми вправи (admin.html, admin-edit.html). Його будує точка входу
// під час кожної перевірки, тож правила отримують актуальні значення інших полів і дату
export interface ValidationContext {
  items: readonly Exercise[];
  currentId: number | null;   // вправа, що редагується; null - нова вправа
  today: string;              // РРРР-ММ-ДД
  // значення полів-ключів залежностей у тому вигляді, в якому їх дає форма, - рядки
  values: Readonly<Pick<Record<keyof NewExercise, string>, 'sets' | 'difficulty'>>;
}

// Контекст правил форми відгуку: лише поточний час
export interface FeedbackContext {
  now: string;                // РРРР-ММ-ДДTГГ:ХХ
}

// Правило отримує значення поля й контекст, повертає текст помилки або ''
export type Validator<Context = ValidationContext> = (value: string, context: Context) => string;
