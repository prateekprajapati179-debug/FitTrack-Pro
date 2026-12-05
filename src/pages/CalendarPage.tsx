import React, { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Dumbbell, Plus } from 'lucide-react';
import { ActivityTypeIcon } from '../components/ActivityTypeIcon';
import { useFitness } from '../context/FitnessContext';
import { formatReadableDate, getTodayDateString, toLocalDateString } from '../utils/dateUtils';
import { formatDistance, formatDuration, formatNumber } from '../utils/formatters';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function CalendarPage() {
  const {
    activities,
    workouts,
    preferences,
    setCurrentPage,
    clearEditingActivity,
    startEditActivity,
  } = useFitness();

  const todayStr = getTodayDateString();
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth()); // 0-indexed
  const [selectedDate, setSelectedDate] = useState(todayStr);

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Convert Sunday (0) .. Saturday (6) into Monday-start offset (0..6)
    const startOffset = (firstDay.getDay() + 6) % 7;

    const cells: Array<{ dateStr: string | null; dayNumber: number | null }> = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push({ dateStr: null, dayNumber: null });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = toLocalDateString(new Date(viewYear, viewMonth, day));
      cells.push({ dateStr, dayNumber: day });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ dateStr: null, dayNumber: null });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const byDateMap = useMemo(() => {
    const map = new Map<
      string,
      { activityCount: number; workoutCount: number; durationMinutes: number; calories: number }
    >();
    activities.forEach((act) => {
      const cur = map.get(act.date) || {
        activityCount: 0,
        workoutCount: 0,
        durationMinutes: 0,
        calories: 0,
      };
      cur.activityCount += 1;
      cur.durationMinutes += act.durationMinutes;
      cur.calories += act.caloriesBurned;
      map.set(act.date, cur);
    });
    workouts.forEach((wk) => {
      const cur = map.get(wk.date) || {
        activityCount: 0,
        workoutCount: 0,
        durationMinutes: 0,
        calories: 0,
      };
      cur.workoutCount += 1;
      cur.durationMinutes += wk.durationMinutes;
      cur.calories += wk.caloriesBurned;
      map.set(wk.date, cur);
    });
    return map;
  }, [activities, workouts]);

  const monthlyStats = useMemo(() => {
    const monthActs = activities.filter((a) => a.date.startsWith(monthPrefix));
    const monthWks = workouts.filter((w) => w.date.startsWith(monthPrefix));
    const activeDates = new Set([
      ...monthActs.map((a) => a.date),
      ...monthWks.map((w) => w.date),
    ]);
    const totalMinutes =
      monthActs.reduce((s, a) => s + a.durationMinutes, 0) +
      monthWks.reduce((s, w) => s + w.durationMinutes, 0);

    return {
      activeDays: activeDates.size,
      workoutSessions: monthWks.length,
      activityEntries: monthActs.length,
      totalMinutes,
    };
  }, [activities, workouts, monthPrefix]);

  const selectedDayActivities = useMemo(
    () => activities.filter((a) => a.date === selectedDate),
    [activities, selectedDate]
  );

  const selectedDayWorkouts = useMemo(
    () => workouts.filter((w) => w.date === selectedDate),
    [workouts, selectedDate]
  );

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const d = new Date();
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    setSelectedDate(todayStr);
  };

  return (
    <div className="space-y-6">
      {/* Header & Monthly Frequency Stats */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            Activity Calendar
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Select any date to inspect logged activities, workouts, and monthly workout frequency.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            clearEditingActivity();
            setCurrentPage('add-activity');
          }}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Activity</span>
        </button>
      </div>

      {/* Monthly Frequency Summary */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Active Days ({monthLabel})</p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {monthlyStats.activeDays}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Workouts This Month</p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {monthlyStats.workoutSessions}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Activities This Month</p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {monthlyStats.activityEntries}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Monthly Active Time</p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {formatDuration(monthlyStats.totalMinutes)}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Calendar Grid */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              {monthLabel}
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goToday}
                className="min-h-[34px] rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Today
              </button>
              <button
                type="button"
                onClick={goPrevMonth}
                aria-label="Previous month"
                className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNextMonth}
                aria-label="Next month"
                className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-xs font-medium text-slate-400 dark:text-slate-500">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-1.5">
                {day}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1.5">
            {calendarCells.map((cell, idx) => {
              if (!cell.dateStr || !cell.dayNumber) {
                return <div key={`empty-${idx}`} className="min-h-[64px] rounded-lg bg-slate-50/50 dark:bg-slate-950/30" />;
              }

              const summary = byDateMap.get(cell.dateStr);
              const isSelected = cell.dateStr === selectedDate;
              const isToday = cell.dateStr === todayStr;
              const hasWorkout = Boolean(summary && summary.workoutCount > 0);
              const hasActivity = Boolean(summary && summary.activityCount > 0);

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateStr!)}
                  aria-label={`${formatReadableDate(cell.dateStr)}${
                    summary
                      ? `, ${summary.activityCount} activities, ${summary.workoutCount} workouts`
                      : ', no records'
                  }`}
                  className={`flex min-h-[64px] flex-col justify-between rounded-lg border p-2 text-left transition-colors ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/80 dark:border-emerald-500 dark:bg-emerald-950/40'
                      : hasWorkout
                        ? 'border-indigo-200 bg-indigo-50/40 hover:bg-indigo-50 dark:border-indigo-900/60 dark:bg-indigo-950/20 dark:hover:bg-indigo-950/40'
                        : hasActivity
                          ? 'border-emerald-200/80 bg-emerald-50/30 hover:bg-emerald-50/60 dark:border-emerald-900/40 dark:bg-emerald-950/15 dark:hover:bg-emerald-950/30'
                          : 'border-slate-100 bg-white hover:bg-slate-50 dark:border-slate-800/80 dark:bg-slate-900 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        isToday
                          ? 'text-emerald-700 underline underline-offset-2 dark:text-emerald-400'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {cell.dayNumber}
                    </span>
                    {hasWorkout && (
                      <Dumbbell
                        className="h-3 w-3 text-indigo-600 dark:text-indigo-400"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  {summary && (
                    <div className="mt-1 space-y-0.5">
                      <p className="truncate font-mono text-[10px] font-medium text-slate-700 tabular-nums dark:text-slate-300">
                        {summary.durationMinutes}m
                      </p>
                      <p className="truncate text-[10px] text-slate-500 tabular-nums dark:text-slate-400">
                        {summary.activityCount + summary.workoutCount}{' '}
                        {summary.activityCount + summary.workoutCount === 1 ? 'log' : 'logs'}
                      </p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Calendar Legend */}
          <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40" />
              Activity Logged
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Dumbbell className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              Workout Session
            </span>
          </div>
        </section>

        {/* Selected Date Detail Drawer */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Selected Date
              </p>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                {formatReadableDate(selectedDate)}
              </h3>
            </div>
            <CalendarDays className="h-4 w-4 text-slate-400" aria-hidden="true" />
          </div>

          {selectedDayActivities.length === 0 && selectedDayWorkouts.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                No records on this date
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Rest day or unlogged session.
              </p>
              <button
                type="button"
                onClick={() => {
                  clearEditingActivity();
                  setCurrentPage('add-activity');
                }}
                className="mt-4 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Log Activity
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {selectedDayWorkouts.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-400">
                    Workouts ({selectedDayWorkouts.length})
                  </p>
                  <ul className="mt-2 space-y-2.5">
                    {selectedDayWorkouts.map((wk) => (
                      <li
                        key={wk.id}
                        className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60"
                      >
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          {wk.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                          {wk.workoutType} · {wk.durationMinutes} min ·{' '}
                          {formatNumber(wk.caloriesBurned)} kcal · {wk.exercises.length} exercises
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedDayActivities.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    Activities ({selectedDayActivities.length})
                  </p>
                  <ul className="mt-2 space-y-2.5">
                    {selectedDayActivities.map((act) => (
                      <li
                        key={act.id}
                        className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <ActivityTypeIcon
                              type={act.type}
                              className="h-4 w-4 text-slate-600 dark:text-slate-300"
                            />
                            <button
                              type="button"
                              onClick={() => startEditActivity(act.id)}
                              className="text-left text-sm font-medium text-slate-900 hover:text-emerald-700 dark:text-slate-100 dark:hover:text-emerald-400"
                            >
                              {act.name}
                            </button>
                          </div>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                          {act.type} · {act.durationMinutes} min
                          {act.distanceKm > 0 &&
                            ` · ${formatDistance(act.distanceKm, preferences.distanceUnit)}`}
                          {` · ${formatNumber(act.caloriesBurned)} kcal`}
                          {act.steps > 0 && ` · ${formatNumber(act.steps)} steps`}
                        </p>
                        {act.notes && (
                          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                            {act.notes}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
