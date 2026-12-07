import { useMemo, useState } from 'react';
import { getFirstDayOfMonth, getLastMonthRange, getOneYearAgo, getToday } from '../utils/date';

// Two layers of date state:
//  - draftStart/draftEnd: bound directly to the date <input>s, update as
//    the user picks dates.
//  - startDate/endDate: the "applied" range that filteredEntries is
//    actually computed from. Only changes when fetchReports() runs.
// This means typing/selecting a date doesn't immediately re-filter the
// (possibly large) entries list on every change — filtering only happens
// once, when the Fetch button is clicked.
export function useDateRangeFilter(entries) {
  const defaultStart = getFirstDayOfMonth();
  const defaultEnd = getToday();

  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [draftStart, setDraftStart] = useState(defaultStart);
  const [draftEnd, setDraftEnd] = useState(defaultEnd);

  const filteredEntries = useMemo(
    () => entries.filter(e => e.date >= startDate && e.date <= endDate),
    [entries, startDate, endDate]
  );

  const fetchReports = () => {
    setStartDate(draftStart);
    setEndDate(draftEnd);
  };

  // Quick-select: jumps straight to last month's full range and applies
  // it immediately. Sets the draft AND applied state together (rather than
  // setting the drafts and calling fetchReports, which would read the
  // not-yet-updated draft values) so the pickers and the data stay in sync.
  const applyLastMonth = () => {
    const { start, end } = getLastMonthRange();
    setDraftStart(start);
    setDraftEnd(end);
    setStartDate(start);
    setEndDate(end);
  };

  return {
    startDate, endDate,
    draftStart, draftEnd, setDraftStart, setDraftEnd,
    filteredEntries, fetchReports, applyLastMonth,
    minDate: getOneYearAgo(),
    // Reports can't be pulled for a date that hasn't happened yet.
    maxDate: getToday(),
  };
}
