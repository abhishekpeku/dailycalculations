'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { WidgetCard, widgetAccent } from '@/components/CalculatorWidget';
import {
  calculateAge,
  compareDates,
  formatCalendarDate,
  localCalendarDate,
  parseCalendarDate,
  type AgeResult
} from '@/lib/age';

const DEFAULT_FROM_DATE = '1990-03-15';

function todayString() {
  return formatCalendarDate(localCalendarDate(new Date()));
}

function displayDate(value: string) {
  const date = parseCalendarDate(value);
  if (!date) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(new Date(Date.UTC(date.year, date.month - 1, date.day)));
}

function resultText(result: AgeResult) {
  return `${result.years} years, ${result.months} months and ${result.days} days; ${result.totalDays.toLocaleString('en-US')} total days.`;
}

export default function AgeCalculator({ compact = false }: { compact?: boolean }) {
  const id = useId();
  const fromId = `${id}-from`;
  const toId = `${id}-to`;
  const [fromDate, setFromDate] = useState(DEFAULT_FROM_DATE);
  const [toDate, setToDate] = useState('');
  const [copyLabel, setCopyLabel] = useState('Copy result');
  const accent = widgetAccent('time');

  useEffect(() => {
    setToDate(todayString());
  }, []);

  const calculation = useMemo(() => {
    if (!fromDate || !toDate) return { result: null, error: '' };
    const from = parseCalendarDate(fromDate);
    const to = parseCalendarDate(toDate);
    if (!from || !to) return { result: null, error: 'Enter a valid calendar date.' };
    if (compareDates(from, to) > 0) {
      return { result: null, error: 'From date must be on or before the to date.' };
    }
    return { result: calculateAge(from, to), error: '' };
  }, [fromDate, toDate]);

  const { result, error } = calculation;

  const reset = () => {
    setFromDate(DEFAULT_FROM_DATE);
    setToDate(todayString());
    setCopyLabel('Copy result');
  };

  const copyResult = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(
        `${resultText(result)} Calculated from ${displayDate(fromDate)} to ${displayDate(toDate)} on Daily Calculations.`
      );
      setCopyLabel('Copied');
    } catch {
      setCopyLabel('Copy failed');
    }
  };

  return (
    <section aria-label="Age and duration calculator">
      <WidgetCard compact={compact}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
              {compact ? 'Featured tool' : 'Your date range'}
            </p>
            <h2 className={`mt-1 font-semibold tracking-tight text-slate-950 dark:text-white ${compact ? 'text-lg' : 'text-xl'}`}>
              {compact ? 'Age & duration calculator' : 'Calculate age or a date duration'}
            </h2>
          </div>
          {compact ? (
            <Link
              href="/calculators/age-calculator"
              className="min-h-11 shrink-0 content-center text-sm font-medium text-[#0066CC] transition hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0066CC] dark:text-brand-300"
            >
              Full tool <span aria-hidden="true">↗</span>
            </Link>
          ) : null}
        </div>
        <p className={`-mt-3 text-slate-500 dark:text-slate-400 ${compact ? 'text-xs leading-5' : 'text-sm leading-6'}`}>
          Use a birth date for age, or choose any two dates to find the duration between them.
        </p>

        <div className={`grid sm:grid-cols-2 ${compact ? 'gap-3' : 'gap-4'}`}>
          <label htmlFor={fromId} className="text-sm font-medium text-slate-700 dark:text-slate-300">
            From date
            <input
              id={fromId}
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onChange={(event) => {
                setFromDate(event.target.value);
                setCopyLabel('Copy result');
              }}
              className={`mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-400/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-slate-500 ${compact ? 'h-11' : 'h-12'}`}
            />
          </label>
          <label htmlFor={toId} className="text-sm font-medium text-slate-700 dark:text-slate-300">
            To date
            <input
              id={toId}
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(event) => {
                setToDate(event.target.value);
                setCopyLabel('Copy result');
              }}
              className={`mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-400/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-slate-500 ${compact ? 'h-11' : 'h-12'}`}
            />
          </label>
        </div>

        <div className={`bg-white dark:bg-slate-950 ${compact ? 'rounded-xl p-3' : 'rounded-2xl p-5'}`} aria-live="polite">
          {error ? <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">{error}</p> : null}
          {!error && result ? (
            <>
              <p className="text-sm text-slate-500 dark:text-slate-400">Exact duration</p>
              <p className="mt-1 tracking-tight" data-testid="age-result">
                <span className={`${compact ? 'text-4xl' : 'text-5xl'} font-bold`} style={{ color: accent }}>{result.years}</span>
                <span className={`ml-2 font-medium text-slate-900 dark:text-white ${compact ? 'text-lg' : 'text-xl'}`}>years</span>
              </p>
              <p className={`mt-1 font-medium text-slate-900 dark:text-white ${compact ? 'text-base' : 'text-lg'}`}>{result.months} months · {result.days} days</p>

              <dl className={`grid grid-cols-3 divide-x divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800 ${compact ? 'mt-3 py-2' : 'mt-5 py-4'}`}>
                <div className="pr-2">
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Total months</dt>
                  <dd className={`mt-1 font-semibold tabular-nums text-slate-900 dark:text-white ${compact ? 'text-base' : 'text-lg'}`}>{result.totalMonths.toLocaleString('en-US')}</dd>
                </div>
                <div className="px-3">
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Total weeks</dt>
                  <dd className={`mt-1 font-semibold tabular-nums text-slate-900 dark:text-white ${compact ? 'text-base' : 'text-lg'}`}>{result.totalWeeks.toLocaleString('en-US')}</dd>
                </div>
                <div className="pl-3">
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Total days</dt>
                  <dd className={`mt-1 font-semibold tabular-nums text-slate-900 dark:text-white ${compact ? 'text-base' : 'text-lg'}`}>{result.totalDays.toLocaleString('en-US')}</dd>
                </div>
              </dl>

              {!compact ? (
                <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  <span className="text-slate-500 dark:text-slate-400">Selected range </span>
                  <strong>{displayDate(fromDate)} → {displayDate(toDate)}</strong>
                </p>
              ) : null}
            </>
          ) : null}
          {!error && !result ? (
            <p className="py-5 text-sm text-slate-500 dark:text-slate-400">Choose two dates to see the exact duration.</p>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={copyResult}
            disabled={!result}
            style={{ backgroundColor: accent }}
            className="min-h-11 rounded-2xl px-5 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-40"
          >
            {copyLabel}
          </button>
          <button
            type="button"
            onClick={reset}
            className="min-h-11 rounded-2xl border border-slate-300 px-5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 active:translate-y-px dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Reset
          </button>
        </div>
        {!compact ? (
          <p className="-mt-3 text-xs leading-5 text-slate-400 dark:text-slate-500">Calculated privately in your browser. Nothing is stored or sent.</p>
        ) : null}
      </WidgetCard>
    </section>
  );
}
