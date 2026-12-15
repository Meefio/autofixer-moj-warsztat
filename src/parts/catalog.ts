import car from '../data/car.json';
import parts from '../data/parts.json';

const vehicle = `${car.model.toLowerCase()}-${car.year}`;

export type Part = (typeof parts)[number];

export function findPart(id: string) {
  return parts.find((part) => part.id === id && part.vehicle === vehicle);
}

export function priceLabel(price: number) {
  return `${price.toLocaleString('pl-PL')} zł`;
}
