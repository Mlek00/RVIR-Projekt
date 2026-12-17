const pad = (n: number) => String(n).padStart(2, "0");

// Date -> "17.12.2026"
export const formatDate = (d: Date) => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;

// Date -> "14:30"
export const formatTime = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

// "17.12.2026" + "14:30" -> Date, ali null
export function parseDateTime(date: string, time: string): Date | null {
  const d = date.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  const t = time.match(/^(\d{1,2}):(\d{2})$/);
  if (!d || !t) return null;
  return new Date(+d[3], +d[2] - 1, +d[1], +t[1], +t[2]);
}

// "" -> undefined, "12,5" -> 12.5
export const parseNumber = (text: string) =>
  text.trim() ? Number(text.replace(",", ".")) : undefined;
