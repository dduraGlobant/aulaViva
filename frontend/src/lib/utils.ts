import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const DAYS_ES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export const BERLIN_DISTRICTS = [
  'Mitte', 'Kreuzberg', 'Neukölln', 'Pankow', 'Lichtenberg',
  'Charlottenburg', 'Friedrichshain', 'Schöneberg', 'Tempelhof',
];

export const INSTRUMENTS = ['Violín', 'Piano', 'Guitarra', 'Viola', 'Violonchelo', 'Flauta', 'Saxofón', 'Trompeta', 'Percusión'];

export const CLASS_COLORS = [
  { bg: 'bg-amber-100', border: 'border-amber-400', text: 'text-amber-800' },
  { bg: 'bg-emerald-100', border: 'border-emerald-400', text: 'text-emerald-800' },
  { bg: 'bg-blue-100', border: 'border-blue-400', text: 'text-blue-800' },
  { bg: 'bg-rose-100', border: 'border-rose-400', text: 'text-rose-800' },
  { bg: 'bg-violet-100', border: 'border-violet-400', text: 'text-violet-800' },
];

export function todayDayOfWeek(): number {
  const d = new Date().getDay();
  return d === 0 ? 6 : d - 1; // 0=Mon
}
