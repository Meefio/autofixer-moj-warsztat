import car from '../data/car.json';
import { formatExpenseDate, type Expense } from '../expenses/store';

// Short Polish month names, the same in car.costs ("Gru") and in repair dates ("5 gru 2026").
const SHORT = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];
const FULL = [
  'Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec',
  'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień',
];

export type MonthEntry = { key: string; title: string; caption?: string; amount: number };

export type Month = {
  key: string;
  label: string;
  name: string;
  value: number;
  entries: MonthEntry[];
};

type RepairDate = { month: number; year: number };

function monthIndex(token: string) {
  return SHORT.indexOf(token.trim().toLocaleLowerCase('pl-PL'));
}

function parseRepairDate(date: string): RepairDate | null {
  const [, month, year] = date.split(' ');
  const index = month ? monthIndex(month) : -1;
  return index < 0 || !year ? null : { month: index, year: Number(year) };
}

function parseExpenseDate(date: string): RepairDate | null {
  const [year, month] = date.split('-').map(Number);
  return year && month ? { month: month - 1, year } : null;
}

export function formatZl(value: number) {
  return `${value.toLocaleString('pl-PL', { maximumFractionDigits: 2 })} zł`;
}

const repairYears = car.repairs
  .map((repair) => parseRepairDate(repair.date)?.year)
  .filter((year): year is number => typeof year === 'number');

// car.costs has no year: the last month belongs to the year of the latest repair,
// and the year steps back whenever the months wrap around.
const baseMonths = (() => {
  let year = repairYears.length ? Math.max(...repairYears) : new Date().getFullYear();
  let next = Number.POSITIVE_INFINITY;
  return [...car.costs].reverse().map((cost) => {
    const month = monthIndex(cost.month);
    if (month > next) year -= 1;
    next = month;
    return { label: cost.month, value: cost.value, month, year };
  }).reverse();
})();

export const baseTotal = car.costs.reduce((sum, item) => sum + item.value, 0);

export function expensesTotal(expenses: Expense[]) {
  return expenses.reduce((sum, expense) => sum + expense.total, 0);
}

export function buildMonths(expenses: Expense[]): Month[] {
  return baseMonths.map((cost) => {
    const inMonth = (date: RepairDate | null) =>
      date?.month === cost.month && date.year === cost.year;

    const repairs = car.repairs
      .filter((repair) => inMonth(parseRepairDate(repair.date)))
      .map((repair): MonthEntry => ({
        key: `repair-${repair.date}-${repair.title}`,
        title: repair.title,
        caption: repair.date,
        amount: repair.cost,
      }));
    const repairsSum = repairs.reduce((sum, entry) => sum + entry.amount, 0);
    const rest: MonthEntry[] = cost.value > repairsSum
      ? [{ key: 'rest', title: 'Pozostałe wydatki', amount: cost.value - repairsSum }]
      : [];

    const added = expenses
      .filter((expense) => inMonth(parseExpenseDate(expense.date)))
      .map((expense): MonthEntry => ({
        key: `expense-${expense.id}`,
        title: expense.title,
        caption: formatExpenseDate(expense.date),
        amount: expense.total,
      }));
    const addedSum = added.reduce((sum, entry) => sum + entry.amount, 0);

    return {
      key: `${cost.year}-${cost.month}`,
      label: cost.label,
      name: `${FULL[cost.month] ?? ''} ${cost.year}`,
      value: cost.value + addedSum,
      entries: [...added, ...repairs, ...rest],
    };
  });
}

/** Suma bieżącego miesiąca: słupek z car.costs (jeśli jest) albo same dodane wydatki. */
export function currentMonthTotal(months: Month[], expenses: Expense[], now = new Date()) {
  const key = `${now.getFullYear()}-${now.getMonth()}`;
  const month = months.find((item) => item.key === key);
  if (month) return month.value;
  return expenses
    .filter((expense) => {
      const date = parseExpenseDate(expense.date);
      return date?.year === now.getFullYear() && date.month === now.getMonth();
    })
    .reduce((sum, expense) => sum + expense.total, 0);
}
