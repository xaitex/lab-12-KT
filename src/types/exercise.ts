// Модель вправи: словник моделі (docs/model.md), записаний типами.
// Назви полів збігаються з атрибутами name полів форми, ключами в data.ts і ключами JSON для API.

// Перелік значень потрібен і компілятору (тип), і коду під час виконання (перевірка значення
// з форми чи адреси), тому тип виводиться з масиву: набір значень записано один раз
export const MUSCLE_GROUPS = ['legs', 'chest', 'back', 'shoulders', 'core', 'arms'] as const;
export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

// Порядок елементів - порядок зростання складності (на ньому побудовано сортування)
export const LEVELS = ['beginner', 'intermediate', 'advanced'] as const;
export type Level = (typeof LEVELS)[number];

// Елемент вкладеного масиву programLevels: рядок таблиці програми на сторінці деталей
export interface ProgramLevel {
  level: string;          // рівень підготовки зі стажем: «Початковий (до 6 місяців)»
  sets: number;
  repsFrom: number;
  repsTo: number;
  intensityFrom: number;  // % від 1RM, 0 - вага власного тіла
  intensityTo: number;
  restMinutes: number;
}

export interface Exercise {
  readonly id: number;
  title: string;
  code: string;                    // AA-000
  category: MuscleGroup;
  difficulty: Level;
  reps: number;                    // обсяг повторень за тренування, ділиться на sets
  sets: number;
  addedAt: string;                 // РРРР-ММ-ДД
  image: string;                   // адреса без параметрів, ширину додає buildImageUrl
  imageAlt: string;
  imageCaption: string;
  description: string | null;      // опис техніки; null - опису немає (необов'язкове поле форми)
  biomechanics: readonly string[];
  muscles: string;
  equipment: string;
  isBase: boolean;
  available: boolean;
  programLevels: readonly ProgramLevel[];
}

// Нова вправа ще не має ідентифікатора: його призначить сервер (ЛР15)
export type NewExercise = Omit<Exercise, 'id'>;

// Дані форми адміністратора: поля моделі, які вводить користувач (решту полів картки
// форма не має). Зображення - ім'я вибраного файлу або null
export type ExerciseDraft = Pick<NewExercise, 'title' | 'code' | 'category' | 'difficulty' | 'sets' | 'reps' | 'addedAt' | 'description' | 'isBase'>
  & { image: string | null };
