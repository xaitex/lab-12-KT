// Варіант 8: обов'язковість опису техніки залежить від рівня складності.
// Для рівня «Високий» текстова область отримує властивість required, і порожній опис
// дає вбудовану помилку valueMissing; підказка під полем змінюється разом із нею
import { isLevel } from './guards.js';
import type { Level } from './types/exercise.js';

const OPTIONAL_HINT = 'Необов\'язкове. Якщо заповнюєте, від 20 до 1000 символів. Для рівня «Високий» обов\'язкове і довше за 50 символів.';
const REQUIRED_HINT = 'Обов\'язкове для рівня «Високий»: опишіть техніку довше за 50 символів (не більше 1000).';

// Рівень, вибраний у групі перемикачів difficulty, або null (нічого не вибрано
// чи значення змінено в DevTools). namedItem повертає RadioNodeList | Element | null
export function readSelectedLevel(form: HTMLFormElement): Level | null {
  const group = form.elements.namedItem('difficulty');
  const value = group instanceof RadioNodeList ? group.value : '';
  return isLevel(value) ? value : null;
}

export function describeDescriptionHint(level: Level | null): string {
  return level === 'advanced' ? REQUIRED_HINT : OPTIONAL_HINT;
}

// required - властивість HTMLTextAreaElement: на змінній типу Element її немає,
// тому функція приймає текстову область точного типу
export function updateDescriptionRequirement(level: Level | null, description: HTMLTextAreaElement, hint: HTMLElement): void {
  description.required = level === 'advanced';
  hint.textContent = describeDescriptionHint(level);
}

// Ціль події change - перемикач рівня складності
export function isDifficultyRadio(target: EventTarget | null): boolean {
  return target instanceof HTMLInputElement && target.type === 'radio' && target.name === 'difficulty';
}
