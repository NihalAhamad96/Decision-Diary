import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getDefaultFollowUpDate(): Date {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d;
}
