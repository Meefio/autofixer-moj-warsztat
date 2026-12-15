/** Kwota w zł w formacie pl-PL, np. „1234,5 zł” → „1234,50 zł”. */
export function priceLabel(value: number) {
  const fraction = Number.isInteger(value) ? 0 : 2;
  return `${value.toLocaleString('pl-PL', {
    minimumFractionDigits: fraction,
    maximumFractionDigits: 2,
  })} zł`;
}

/** Czyta kwotę wpisaną przez użytkownika. Przecinek i kropka jako separator, spacje ignorowane. */
export function parsePrice(text: string): number | null {
  const clean = text.replace(/[\s  ]/g, '').replace(/zł$/i, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  return Number(clean);
}

/** Dopuszcza tylko cyfry i jeden separator dziesiętny podczas pisania. */
export function cleanPriceInput(text: string) {
  const normalized = text.replace(/\./g, ',').replace(/[^\d,]/g, '');
  const [whole, ...rest] = normalized.split(',');
  return rest.length ? `${whole},${rest.join('').slice(0, 2)}` : whole;
}

function pad(value: number) {
  return String(value).padStart(2, '0');
}

export function todayLabel(now = new Date()) {
  return `${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear()}`;
}

/** „DD.MM.RRRR” → „YYYY-MM-DD”, albo null dla nieistniejącej daty. */
export function parseDate(text: string): string | null {
  const match = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (year < 1950 || year > 2100) return null;
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  return `${year}-${pad(month)}-${pad(day)}`;
}
