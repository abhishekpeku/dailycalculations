import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateAge, formatCalendarDate, parseCalendarDate } from './age.ts';

const date = (value: string) => {
  const parsed = parseCalendarDate(value);
  assert.ok(parsed, `Expected a valid date: ${value}`);
  return parsed;
};

test('parses calendar dates strictly', () => {
  assert.deepEqual(parseCalendarDate('2000-02-29'), { year: 2000, month: 2, day: 29 });
  assert.equal(parseCalendarDate('2001-02-29'), null);
  assert.equal(parseCalendarDate('2026-04-31'), null);
  assert.equal(parseCalendarDate('03/15/1990'), null);
});

test('matches the worked example on June 17, 2026', () => {
  const result = calculateAge(date('1990-03-15'), date('2026-06-17'));
  assert.equal(result.years, 36);
  assert.equal(result.months, 3);
  assert.equal(result.days, 2);
  assert.equal(result.totalDays, 13243);
  assert.equal(result.totalMonths, 435);
  assert.equal(result.totalWeeks, 1891);
  assert.equal(result.daysToNextBirthday, 271);
  assert.equal(formatCalendarDate(result.nextBirthday), '2027-03-15');
});

test('handles birthdays and same-day births', () => {
  const birthday = calculateAge(date('1990-03-15'), date('2026-03-15'));
  assert.deepEqual([birthday.years, birthday.months, birthday.days, birthday.daysToNextBirthday], [36, 0, 0, 0]);
  const sameDay = calculateAge(date('2026-12-03'), date('2026-12-03'));
  assert.deepEqual([sameDay.years, sameDay.months, sameDay.days, sameDay.totalDays], [0, 0, 0, 0]);
});

test('handles short months without negative or rolled-over remainders', () => {
  assert.deepEqual(
    (({ years, months, days }) => [years, months, days])(calculateAge(date('2026-01-31'), date('2026-02-28'))),
    [0, 1, 0]
  );
  assert.deepEqual(
    (({ years, months, days }) => [years, months, days])(calculateAge(date('2026-01-31'), date('2026-03-01'))),
    [0, 1, 1]
  );
  assert.deepEqual(
    (({ years, months, days }) => [years, months, days])(calculateAge(date('2026-03-31'), date('2026-04-29'))),
    [0, 0, 29]
  );
});

test('observes February 29 birthdays on March 1 in non-leap years', () => {
  const before = calculateAge(date('2000-02-29'), date('2026-02-28'));
  assert.deepEqual([before.years, before.months, before.days], [25, 11, 27]);
  const observed = calculateAge(date('2000-02-29'), date('2026-03-01'));
  assert.deepEqual([observed.years, observed.months, observed.days], [26, 0, 0]);
  assert.equal(formatCalendarDate(observed.nextBirthday), '2026-03-01');
  const leap = calculateAge(date('2000-02-29'), date('2028-02-29'));
  assert.equal(leap.years, 28);
});

test('calculates arbitrary durations unrelated to birthdays', () => {
  const result = calculateAge(date('2024-01-15'), date('2026-03-20'));
  assert.deepEqual(
    [result.years, result.months, result.days, result.totalMonths, result.totalWeeks, result.totalDays],
    [2, 2, 5, 26, 113, 795]
  );
});

test('rejects a to date before the from date', () => {
  assert.throws(() => calculateAge(date('2026-01-01'), date('2025-12-31')), /on or before/);
});
