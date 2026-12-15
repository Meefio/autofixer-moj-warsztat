import { useSyncExternalStore } from 'react';

export type ExpenseItem = { name: string; price: number };

export type Expense = {
  id: string;
  kind: 'service' | 'part' | 'fuel';
  title: string;
  /** YYYY-MM-DD */
  date: string;
  items: ExpenseItem[];
  /** 0 dla części */
  labor: number;
  /** krótki opis robocizny, np. „Wymiana klocków, 1,5 h” */
  laborNote?: string;
  /** litry, tylko dla tankowania */
  liters?: number;
  /** suma items + labor */
  total: number;
};

let expenses: Expense[] = [];
let counter = 0;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function toGrosze(value: number) {
  return Math.round(value * 100) / 100;
}

export function addExpense(input: Omit<Expense, 'id' | 'total'>): Expense {
  counter += 1;
  const items = input.items.map((item) => ({ name: item.name.trim(), price: toGrosze(item.price) }));
  const labor = input.kind === 'service' ? toGrosze(input.labor) : 0;
  const laborNote = input.kind === 'service' ? input.laborNote?.trim() || undefined : undefined;
  const total = toGrosze(items.reduce((sum, item) => sum + item.price, labor));
  const expense: Expense = {
    ...input,
    id: `${Date.now().toString(36)}-${counter}`,
    title: input.title.trim(),
    items,
    labor,
    laborNote,
    total,
  };
  // Najnowsze pierwsze: według daty malejąco, przy tej samej dacie ostatnio dodany na górze.
  expenses = [expense, ...expenses].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  listeners.forEach((listener) => listener());
  return expense;
}

export function useExpenses(): Expense[] {
  return useSyncExternalStore(subscribe, () => expenses);
}

export function formatExpenseDate(date: string): string {
  const [year, month, day] = date.split('-');
  if (!year || !month || !day) return date;
  return `${day.padStart(2, '0')}.${month.padStart(2, '0')}.${year}`;
}
