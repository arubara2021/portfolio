import { twMerge } from "tailwind-merge";

type ClassValue = string | false | null | undefined;

/** Join conditional class names and resolve conflicting Tailwind utilities. */
export function cn(...values: ClassValue[]): string {
  return twMerge(values.filter(Boolean).join(" "));
}
