import { useSyncExternalStore } from 'react';

let items: string[] = [];
const listeners = new Set<() => void>();

function update(next: string[]) {
  items = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function addToCart(id: string) {
  if (!items.includes(id)) update([...items, id]);
}

export function removeFromCart(id: string) {
  update(items.filter((item) => item !== id));
}

export function useCart() {
  return useSyncExternalStore(subscribe, () => items);
}
