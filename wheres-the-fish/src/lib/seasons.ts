import type { Season } from "@/types/firestore";

export function seasonFromDate(date: Date): Season {
  if (Number.isNaN(date.getTime())) throw new Error("Neveljaven datum.");

  const month = date.getMonth(); // 0 = januar, 11 = december
  if (month >= 2 && month <= 4) return "spring";
  if (month >= 5 && month <= 7) return "summer";
  if (month >= 8 && month <= 10) return "autumn";
  return "winter";
}