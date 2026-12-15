import type { CalculatorConfig } from '../types.ts';
import { calculateAge, localCalendarDate, parseCalendarDate, formatCalendarDate } from '../../../lib/age.ts';

export const ageCalculator: CalculatorConfig = {
  id: 'age-calculator',
  category: 'time',
  group: 'Ages & Dates',
  glyph: 'yrs',
  updatedAt: '2026-12-03',
  aliases: ['how old am i calculator', 'date of birth calculator', 'age in days calculator', 'birthday calculator', 'chronological age calculator', 'date duration calculator', 'duration between dates', 'time between dates calculator'],
  related: ['date-difference-calculator', 'pregnancy-due-date-calculator', 'visa-stay-days-calculator', 'sleep-time-calculator'],
  title: 'Age Calculator',
  description: 'Calculate your exact age or the duration between any two dates in years, months and days, plus total months, weeks and days.',
  example: 'March 15, 1990 to June 17, 2026 is 36 years, 3 months and 2 days — 13,243 total days.',
  timeDependent: true,
  breakdown: {
    headline: 'years',
    headlineLabel: 'Age in years',
    outputs: [
      { id: 'years', label: 'Years', format: 'integer' },
      { id: 'months', label: 'Plus months', format: 'integer' },
      { id: 'days', label: 'Plus days', format: 'integer' },
      { id: 'totalDays', label: 'Total days lived', format: 'integer' },
      { id: 'daysToNextBirthday', label: 'Days until next birthday', format: 'integer' }
    ],
    groups: [{ title: 'Date of birth', inputs: ['birthMonth', 'birthDay', 'birthYear'] }],
    // Axis: epoch ms from the last birthday to the next, with today marked between them.
    derive: (values) => {
      const today = new Date(values.todayMs);
      const todayMidMs = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
      let nextBirthdayMs = new Date(today.getFullYear(), values.birthMonth - 1, values.birthDay).getTime();
      if (nextBirthdayMs < todayMidMs) nextBirthdayMs = new Date(today.getFullYear() + 1, values.birthMonth - 1, values.birthDay).getTime();
      const lastBirthdayMs = new Date(new Date(nextBirthdayMs).getFullYear() - 1, values.birthMonth - 1, values.birthDay).getTime();
      return { lastBirthdayMs, nextBirthdayMs, todayMidMs };
    },
    visual: {
      type: 'timeline',
      start: 'lastBirthdayMs',
      end: 'nextBirthdayMs',
      today: 'todayMidMs',
      startLabel: 'last birthday',
      endLabel: 'next birthday',
      title: 'Countdown to your next birthday'
    }
  },
  content: {
    lastReviewed: '2026-12-03',
    concept: {
      title: 'How age and date durations are calculated',
      paragraphs: [
        'The from date is the start of the range and the to date is its end. For an age calculation, enter a birth date as the from date. For any other duration — a project, subscription, course or historical period — choose any valid start and end dates.',
        'The calculator counts complete calendar years from the from date, then complete months and the remaining days. This gives a familiar result such as "36 years, 3 months and 2 days" instead of a decimal year. Total months combines the completed years and months; total weeks is the number of complete seven-day periods.',
        'Total days is calculated by converting both calendar dates to UTC day numbers and subtracting them. This avoids daylight-saving offsets. Selecting the same from and to date gives zero elapsed days; the calculator does not add an extra day for inclusive counting.',
        'The to date starts as today, read from your device after the page loads. Change it to calculate a duration ending on any past or future date, as long as it is not before the from date.'
      ]
    },
    howTo: {
      intro: 'Choose a from date and a to date. Use a birth date as the from date when calculating age, or any two dates when measuring another duration.',
      steps: [
        { name: 'Choose the from date', text: 'Select the first day of the range. For an age calculation, this is the date of birth.' },
        { name: 'Choose the to date', text: 'Select the end of the range. It starts as today, but you can choose any valid past or future end date.' },
        { name: 'Read the exact duration', text: 'The result shows full years, months and days between the selected dates.' },
        { name: 'Compare the totals', text: 'Total months, complete weeks and exact days show the same range in different units.' }
      ],
      outro: 'Everything is calculated in your browser. Nothing you type is sent or stored.'
    },
    formula: {
      intro: 'Years, months and days are counted as a running calendar total, not a single division.',
      expression:
        'years = complete calendar-year intervals from the from date\nmonths, days = complete months and remaining days after those years\ntotalMonths = years × 12 + months\ntotalWeeks = floor(totalDays ÷ 7)\ntotalDays = to-date day number − from-date day number',
      terms: [
        { symbol: 'years', meaning: 'The number of complete calendar-year intervals between the selected dates.' },
        { symbol: 'months, days', meaning: 'The complete months and remaining calendar days left after counting the full years.' },
        { symbol: 'totalMonths', meaning: 'The completed years and remainder months combined into one running month count.' },
        { symbol: 'totalWeeks', meaning: 'The number of complete seven-day periods in the range, rounded down.' },
        { symbol: 'totalDays', meaning: 'Both calendar dates converted to UTC day numbers and subtracted, avoiding daylight-saving offsets.' }
      ],
      note: 'The range measures elapsed calendar time. Identical from and to dates produce zero days; one additional day is not added for inclusive counting.'
    },
    workedExample: {
      intro: 'What is the duration from March 15, 1990 to June 17, 2026? This can represent an age or any other date range.',
      rows: [
        { label: 'Full years (March 15, 1990 to March 15, 2026)', value: '36 years' },
        { label: 'Complete months after those years (March 15 to June 15)', value: '3 months' },
        { label: 'Remaining days (June 15 to June 17)', value: '2 days' },
        { label: 'Total months (36 × 12 + 3)', value: '435 months' },
        { label: 'Total days (March 15, 1990 to June 17, 2026)', value: '13,243 days' }
      ],
      result: '36 years, 3 months, 2 days · 435 total months · 13,243 total days',
      explanation:
        'The calendar breakdown and total-day count describe the same selected range in different ways. The calendar result counts complete years and months before the remaining days; the total-day result directly subtracts the two date numbers.'
    },
    watchOut: [
      { title: 'The from date must not be after the to date', body: 'Choose a valid forward date range. Selecting the same date twice is allowed and produces a duration of zero years, zero months and zero days.' },
      { title: 'February 29 anniversaries roll forward', body: 'In a year without a leap day, a February 29 start-date anniversary is read as March 1 rather than February 28, because the date simply does not exist that year.' },
      { title: 'Total days is exact; years/months/days is calendar-based', body: 'The day count does not round or average. The years/months/days breakdown depends on how long the specific months in your span are, so ranges with the same number of days can have different months-and-days figures.' },
      { title: 'This is not a legal age determination', body: 'School enrollment cutoffs, drinking age and other eligibility rules sometimes use a different reference date or inclusive-counting rule. Check the specific rule rather than relying on this figure alone.' },
      { title: 'Today comes from your device', body: 'The to-date field starts with the calendar date on your device. If that clock or time zone is wrong, choose the intended end date manually. Once selected, both dates are calculated as exact calendar days.' }
    ],
    references: [
      { label: 'The Open Group, IEEE Std 1003.1-2017 (POSIX.1), Base Definitions §4.16, Seconds Since the Epoch', url: 'https://pubs.opengroup.org/onlinepubs/9699919799/basedefs/V1_chap04.html' },
      { label: 'Royal Museums Greenwich, Which years are leap years, and can you have leap seconds?', url: 'https://www.rmg.co.uk/stories/time/which-years-are-leap-years-can-you-have-leap-seconds' }
    ]
  },
  inputs: [
    { id: 'birthMonth', label: 'Birth month (1–12)', type: 'number', placeholder: '3', defaultValue: 3, step: 1, min: 1 },
    { id: 'birthDay', label: 'Birth day (1–31)', type: 'number', placeholder: '15', defaultValue: 15, step: 1, min: 1 },
    { id: 'birthYear', label: 'Birth year', type: 'number', placeholder: '1990', defaultValue: 1990, step: 1, min: 1900 }
  ],
  seo: {
    title: 'Age & Date Duration Calculator – Years, Months and Days',
    description: 'Calculate exact age or the duration between any two dates in years, months and days, plus total months, complete weeks and exact days.',
    faq: [
      { question: 'How do I calculate a duration between two dates?', answer: 'Choose the start of the range as the from date and its end as the to date. The calculator shows complete years, months and remaining days, plus total months, complete weeks and exact days.' },
      { question: 'Can I calculate a duration that is not an age?', answer: 'Yes. The two date pickers work for any forward calendar range, including projects, subscriptions, courses and historical periods. For age, simply use the birth date as the from date.' },
      { question: 'How do I calculate my exact age?', answer: 'Enter your birth date as the from date and the date you want to measure against as the to date. The result counts complete years, then the leftover months and days.' },
      { question: 'How many days are between the selected dates?', answer: 'Both dates are converted to UTC calendar-day numbers and subtracted. March 15, 1990 to June 17, 2026 is 13,243 elapsed days. Selecting the same date twice gives zero days.' },
      { question: 'Why is the months remainder different from total months?', answer: 'The months beside the years is only the remainder after complete years. Total months combines both: 36 years and 3 months equals 435 total months (36 × 12 + 3).' },
      { question: 'What happens to a February 29 start date in other years?', answer: 'Since February 29 only exists in leap years, its anniversary rolls forward to March 1 in a year without a leap day when the calendar breakdown is calculated.' },
      { question: 'Does the calculator use my time zone?', answer: 'It reads the initial to date from your device. After both dates are selected, their difference uses calendar-day numbers, so daylight-saving changes do not distort the total.' },
      { question: 'Can the to date be in the past or future?', answer: 'Yes. Choose any valid past or future to date, as long as it is on or after the from date. The calculator works for historical ranges and future end dates alike.' }
    ]
  },
  compute(values) {
    const now = values.todayMs !== undefined ? new Date(values.todayMs) : new Date();
    const birth = Number.isInteger(values.birthYear) && Number.isInteger(values.birthMonth) && Number.isInteger(values.birthDay)
      ? parseCalendarDate(formatCalendarDate({ year: values.birthYear, month: values.birthMonth, day: values.birthDay }))
      : null;
    if (!birth) {
      return { years: NaN, months: NaN, days: NaN, totalDays: NaN, daysToNextBirthday: NaN };
    }
    try {
      const result = calculateAge(birth, localCalendarDate(now));
      return {
        years: result.years,
        months: result.months,
        days: result.days,
        totalDays: result.totalDays,
        daysToNextBirthday: result.daysToNextBirthday
      };
    } catch {
      return { years: NaN, months: NaN, days: NaN, totalDays: NaN, daysToNextBirthday: NaN };
    }
  }
}
