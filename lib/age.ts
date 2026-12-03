export type CalendarDate = {
  year: number;
  month: number;
  day: number;
};

export type AgeResult = {
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  totalWeeks: number;
  totalDays: number;
  daysToNextBirthday: number;
  lastBirthday: CalendarDate;
  nextBirthday: CalendarDate;
};

const DAY_MS = 86_400_000;

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function compareDates(a: CalendarDate, b: CalendarDate): number {
  return a.year - b.year || a.month - b.month || a.day - b.day;
}

export function parseCalendarDate(value: string): CalendarDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

export function formatCalendarDate(date: CalendarDate): string {
  return `${String(date.year).padStart(4, '0')}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')}`;
}

export function localCalendarDate(date: Date): CalendarDate {
  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
}

export function dayNumber(date: CalendarDate): number {
  return Date.UTC(date.year, date.month - 1, date.day) / DAY_MS;
}

function addMonthsClamped(date: CalendarDate, amount: number): CalendarDate {
  const monthIndex = date.year * 12 + date.month - 1 + amount;
  const year = Math.floor(monthIndex / 12);
  const month = ((monthIndex % 12) + 12) % 12 + 1;
  return { year, month, day: Math.min(date.day, daysInMonth(year, month)) };
}

// Keep the site's existing convention: a February 29 birthday is observed on March 1
// in non-leap years. Other dates always occur on the same month and day each year.
function birthdayInYear(year: number, birth: CalendarDate): CalendarDate {
  if (birth.month === 2 && birth.day === 29 && daysInMonth(year, 2) === 28) {
    return { year, month: 3, day: 1 };
  }
  return { year, month: birth.month, day: birth.day };
}

export function calculateAge(birth: CalendarDate, asOf: CalendarDate): AgeResult {
  if (compareDates(birth, asOf) > 0) throw new Error('The from date must be on or before the to date.');

  let lastBirthday = birthdayInYear(asOf.year, birth);
  if (compareDates(lastBirthday, asOf) > 0) lastBirthday = birthdayInYear(asOf.year - 1, birth);

  const years = lastBirthday.year - birth.year;
  let months = (asOf.year - lastBirthday.year) * 12 + asOf.month - lastBirthday.month;
  let monthAnchor = addMonthsClamped(lastBirthday, months);
  if (compareDates(monthAnchor, asOf) > 0) {
    months -= 1;
    monthAnchor = addMonthsClamped(lastBirthday, months);
  }

  const days = dayNumber(asOf) - dayNumber(monthAnchor);
  const totalDays = dayNumber(asOf) - dayNumber(birth);
  let nextBirthday = birthdayInYear(asOf.year, birth);
  if (compareDates(nextBirthday, asOf) < 0) nextBirthday = birthdayInYear(asOf.year + 1, birth);

  return {
    years,
    months,
    days,
    totalMonths: years * 12 + months,
    totalWeeks: Math.floor(totalDays / 7),
    totalDays,
    daysToNextBirthday: dayNumber(nextBirthday) - dayNumber(asOf),
    lastBirthday,
    nextBirthday
  };
}
