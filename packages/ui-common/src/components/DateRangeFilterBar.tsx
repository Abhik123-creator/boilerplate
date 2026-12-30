import React, { useEffect, useRef, useState, type ReactNode } from 'react';
import { Input } from './FormControls';

export interface DateRangeValue {
  from?: string;
  to?: string;
}

export interface DateRangeFilterBarProps {
  /** Called once a complete, ordered range is in the fields; there is no button to press. */
  onChange: (range: DateRangeValue) => void;
  fromLabel?: string;
  toLabel?: string;
  /** Shown under the "to" date when it is before the "from" date. */
  orderError?: string;
  initialFrom?: string;
  initialTo?: string;
  /** Filters before the dates. */
  children?: ReactNode;
  /** Controls after the dates. */
  after?: ReactNode;
  className?: string;
}

/** Lets someone finish typing a date before the report reloads. */
const TYPING_PAUSE_MS = 400;

const isBackwards = (from: string, to: string) => Boolean(from && to && from > to);
/** While a year is typed the browser reports 0002, 0020, 0202: not yet the date that is meant. */
const isHalfTyped = (date: string) => date.startsWith('0');

export const DateRangeFilterBar: React.FC<DateRangeFilterBarProps> = ({
  onChange,
  fromLabel = 'From',
  toLabel = 'To',
  orderError = 'Must not be before the start date',
  initialFrom = '',
  initialTo = '',
  children,
  after,
  className = '',
}) => {
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const change = (nextFrom: string, nextTo: string, field: HTMLInputElement) => {
    setFrom(nextFrom);
    setTo(nextTo);
    clearTimeout(timer.current);
    // An unfinished date reads as empty; only a really emptied field lifts the limit.
    if (field.validity.badInput) return;
    if (isHalfTyped(nextFrom) || isHalfTyped(nextTo) || isBackwards(nextFrom, nextTo)) return;
    timer.current = setTimeout(
      () => onChange({ from: nextFrom || undefined, to: nextTo || undefined }),
      TYPING_PAUSE_MS,
    );
  };

  return (
    <div className={`ui-form ui-form--inline ui-filter-bar ${className}`.trim()}>
      {children}
      <Input
        type="date"
        label={fromLabel}
        value={from}
        onChange={(e) => change(e.target.value, to, e.target)}
      />
      <Input
        type="date"
        label={toLabel}
        value={to}
        error={!isHalfTyped(to) && isBackwards(from, to) ? orderError : undefined}
        onChange={(e) => change(from, e.target.value, e.target)}
      />
      {after}
    </div>
  );
};
