import { useSyncExternalStore } from 'react';

import car from '../data/car.json';

export type Mileage = {
  km: number;
  /** przebieg przed ostatnią aktualizacją, null gdy jeszcze nie aktualizowano */
  previous: number | null;
  /** „DD.MM” ostatniej aktualizacji */
  updatedAt: string | null;
};

let state: Mileage = { km: car.mileage, previous: null, updatedAt: null };
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function pad(value: number) {
  return String(value).padStart(2, '0');
}

export function updateMileage(km: number, now = new Date()) {
  if (!Number.isInteger(km) || km < state.km) return;
  state = {
    km,
    previous: state.km,
    updatedAt: `${pad(now.getDate())}.${pad(now.getMonth() + 1)}`,
  };
  listeners.forEach((listener) => listener());
}

export function useMileage(): Mileage {
  return useSyncExternalStore(subscribe, () => state);
}
