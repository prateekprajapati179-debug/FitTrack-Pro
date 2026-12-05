import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Dumbbell, Edit2, History, Trash2 } from 'lucide-react';
import { ActivityTypeIcon } from '../components/ActivityTypeIcon';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { useFitness } from '../context/FitnessContext';
import { ACTIVITY_TYPES, ActivityRecord, ActivityType, WorkoutSession } from '../types/fitness';
import {
  formatReadableDate,
  isDateInCurrentMonth,
  isDateInCurrentWeek,
} from '../utils/dateUtils';
import { formatDistance, formatDuration, formatNumber } from '../utils/formatters';

type HistoryFilter = 'All' | 'Workouts' | ActivityType;
type SortOption = 'date-desc' | 'date-asc' | 'duration-desc' | 'calories-desc';

type UnifiedHistoryItem =
  | { kind: 'activity'; data: ActivityRecord }
  | { kind: 'workout'; data: WorkoutSession };

export function HistoryPage() {
  const {
    activities,
    workouts,
    preferences,
    startEditActivity,
    deleteActivity,
    deleteWorkout,
    clearEditingActivity,
    setCurrentPage,
  } = useFitness();

  const [filter, setFilter] = useState<HistoryFilter>('All');
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');
  const [deleteTarget, setDeleteTarget] = useState<{
    kind: 'activity' | 'workout';
    id: string;
    label: string;
  } | null>(null);

  const weeklyTotals = useMemo(() => {
    const acts = activities.filter((a) => isDateInCurrentWeek(a.date));
    const wks = workouts.filter((w) => isDateInCurrentWeek(w.date));
    return {
      sessions: acts.length + wks.length,
      durationMinutes:
        acts.reduce((s, a) => s + a.durationMinutes, 0) +
        wks.reduce((s, w) => s + w.durationMinutes, 0),
      calories:
        acts.reduce((s, a) => s + a.caloriesBurned, 0) +
        wks.reduce((s, w) => s + w.caloriesBurned, 0),
      distanceKm: acts.reduce((s, a) => s + a.distanceKm, 0),
      steps: acts.reduce((s, a) => s + (a.steps || 0), 0),
    };
  }, [activities, workouts]);

  const monthlyTotals = useMemo(() => {
    const acts = activities.filter((a) => isDateInCurrentMonth(a.date));
    const wks = workouts.filter((w) => isDateInCurrentMonth(w.date));
    return {
      sessions: acts.length + wks.length,
      durationMinutes:
        acts.reduce((s, a) => s + a.durationMinutes, 0) +
        wks.reduce((s, w) => s + w.durationMinutes, 0),
      calories:
        acts.reduce((s, a) => s + a.caloriesBurned, 0) +
        wks.reduce((s, w) => s + w.caloriesBurned, 0),
      distanceKm: acts.reduce((s, a) => s + a.distanceKm, 0),
      steps: acts.reduce((s, a) => s + (a.steps || 0), 0),
    };
  }, [activities, workouts]);

  const records = useMemo(() => {
    const items: UnifiedHistoryItem[] = [];

    if (filter === 'All' || filter !== 'Workouts') {
      activities.forEach((a) => {
        if (filter === 'All' || a.type === filter) {
          items.push({ kind: 'activity', data: a });
        }
      });
    }

    if (filter === 'All' || filter === 'Workouts') {
      workouts.forEach((w) => {
        items.push({ kind: 'workout', data: w });
      });
    }

    items.sort((a, b) => {
      if (sortBy === 'date-desc') {
        return (
          b.data.date.localeCompare(a.data.date) ||
          b.data.createdAt.localeCompare(a.data.createdAt)
        );
      }
      if (sortBy === 'date-asc') {
        return (
          a.data.date.localeCompare(b.data.date) ||
          a.data.createdAt.localeCompare(b.data.createdAt)
        );
      }
      if (sortBy === 'duration-desc') {
        return b.data.durationMinutes - a.data.durationMinutes;
      }
      return b.data.caloriesBurned - a.data.caloriesBurned;
    });

    return items;
  }, [activities, workouts, filter, sortBy]);

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
          Fitness History
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Complete ledger of all recorded activities and workout sessions with weekly and monthly summaries.
        </p>
      </div>

      {/* Weekly & Monthly Summaries */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            This Week Summary
          </h3>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Sessions</p>
              <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-slate-100">
                {weeklyTotals.sessions}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Duration</p>
              <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-slate-100">
                {formatDuration(weeklyTotals.durationMinutes)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Calories</p>
              <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-slate-100">
                {formatNumber(weeklyTotals.calories)} kcal
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Distance</p>
              <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-slate-100">
                {formatDistance(weeklyTotals.distanceKm, preferences.distanceUnit)}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            This Month Summary
          </h3>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Sessions</p>
              <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-slate-100">
                {monthlyTotals.sessions}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Duration</p>
              <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-slate-100">
                {formatDuration(monthlyTotals.durationMinutes)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Calories</p>
              <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-slate-100">
                {formatNumber(monthlyTotals.calories)} kcal
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Distance</p>
              <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-slate-100">
                {formatDistance(monthlyTotals.distanceKm, preferences.distanceUnit)}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Filter & Sort Controls */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="history-filter"
            className="text-xs font-medium text-slate-500 dark:text-slate-400"
          >
            Filter:
          </label>
          <select
            id="history-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value as HistoryFilter)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="All">All Records</option>
            <option value="Workouts">Workout Sessions Only</option>
            {ACTIVITY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <ArrowUpDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
          <label
            htmlFor="history-sort"
            className="text-xs font-medium text-slate-500 dark:text-slate-400"
          >
            Sort by:
          </label>
          <select
            id="history-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="date-desc">Date (Newest First)</option>
            <option value="date-asc">Date (Oldest First)</option>
            <option value="duration-desc">Duration (Longest)</option>
            <option value="calories-desc">Calories (Highest)</option>
          </select>
        </div>
      </div>

      {/* History Table */}
      {records.length === 0 ? (
        <EmptyState
          icon={History}
          title="No history records match this view"
          description="Add a daily activity or workout session to start building your fitness history."
          actionLabel="Add Activity"
          onAction={() => {
            clearEditingActivity();
            setCurrentPage('add-activity');
          }}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400">
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Entry</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Duration</th>
                  <th className="px-4 py-3 text-right">Distance / Exercises</th>
                  <th className="px-4 py-3 text-right">Calories</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {records.map((item) => {
                  if (item.kind === 'activity') {
                    const act = item.data;
                    return (
                      <tr
                        key={act.id}
                        className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-4 py-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap dark:text-slate-400">
                          {formatReadableDate(act.date)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <ActivityTypeIcon
                              type={act.type}
                              className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400"
                            />
                            <div className="min-w-0">
                              <p className="font-medium text-slate-900 dark:text-slate-100">
                                {act.name}
                              </p>
                              {act.isSample && (
                                <p className="text-[11px] text-amber-700 dark:text-amber-400">
                                  Sample data
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap dark:text-slate-300">
                          {act.type === 'Other' && act.customTypeLabel
                            ? act.customTypeLabel
                            : act.type}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs font-medium text-slate-900 tabular-nums whitespace-nowrap dark:text-slate-100">
                          {act.durationMinutes} min
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap dark:text-slate-300">
                          {act.distanceKm > 0
                            ? formatDistance(act.distanceKm, preferences.distanceUnit)
                            : act.steps > 0
                              ? `${formatNumber(act.steps)} steps`
                              : '—'}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs font-medium text-slate-900 tabular-nums whitespace-nowrap dark:text-slate-100">
                          {formatNumber(act.caloriesBurned)} kcal
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => startEditActivity(act.id)}
                              aria-label={`Edit ${act.name}`}
                              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteTarget({
                                  kind: 'activity',
                                  id: act.id,
                                  label: act.name,
                                })
                              }
                              aria-label={`Delete ${act.name}`}
                              className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  const wk = item.data;
                  return (
                    <tr
                      key={wk.id}
                      className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap dark:text-slate-400">
                        {formatReadableDate(wk.date)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <Dumbbell
                            className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="font-medium text-slate-900 dark:text-slate-100">
                              {wk.title}
                            </p>
                            {wk.isSample && (
                              <p className="text-[11px] text-amber-700 dark:text-amber-400">
                                Sample data
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap dark:text-slate-300">
                        Workout · {wk.workoutType}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs font-medium text-slate-900 tabular-nums whitespace-nowrap dark:text-slate-100">
                        {wk.durationMinutes} min
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap dark:text-slate-300">
                        {wk.exercises.length} exercises
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs font-medium text-slate-900 tabular-nums whitespace-nowrap dark:text-slate-100">
                        {formatNumber(wk.caloriesBurned)} kcal
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setCurrentPage('workouts')}
                            className="rounded-md px-2 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/40"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({
                                kind: 'workout',
                                id: wk.id,
                                label: wk.title,
                              })
                            }
                            aria-label={`Delete ${wk.title}`}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete History Record?"
        description={
          deleteTarget
            ? `Permanently delete "${deleteTarget.label}" from your fitness history?`
            : 'Delete this record?'
        }
        confirmLabel="Delete"
        onConfirm={() => {
          if (deleteTarget) {
            if (deleteTarget.kind === 'activity') {
              deleteActivity(deleteTarget.id);
            } else {
              deleteWorkout(deleteTarget.id);
            }
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
