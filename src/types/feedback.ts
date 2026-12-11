// Відгук і запис на тренування: дані форми #feedback-form на сторінці деталей
export interface Feedback {
  exerciseId: number;
  name: string;
  email: string;
  phone: string | null;   // необов'язкове поле
  trainingDate: string;   // РРРР-ММ-ДД, поле type="date"
  trainingTime: string;   // ГГ:ХХ, поле type="time"
  rating: number;         // 1-5
  rpe: number;            // 1-10
  comment: string | null; // необов'язкове поле
  consent: boolean;
}
