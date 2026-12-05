import React, { useMemo, useState } from 'react';
import { Activity, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { ActivityTypeIcon } from '../components/ActivityTypeIcon';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { useFitness } from '../context/FitnessContext';
import { ACTIVITY_TYPES, ActivityType } from '../types/fitness';
import { formatReadableDate } from '../utils/dateUtils';
import { formatDistance, formatDuration, formatNumber } from '../utils/formatters';

export function ActivitiesPage() {
  const {
    activities,
    preferences,
    startEditActivity,
    deleteActivity,
    clearEditingActivity,
    setCurrentPage,
  } = useFitness();

  const [selectedType, setSelectedType] = useState<'All' | ActivityType>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const filteredActivities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...activities]
      .filter((act) => {
        if (selectedType !== 'All' && act.type !== selectedType) return false;
        if (!q) return true;
        return (
          act.name.toLowerCase().includes(q) ||
          act.type.toLowerCase().includes(q) ||
          (act.customTypeLabel || '').toLowerCase().includes(q) ||
          act.notes.toLowerCase().includes(q) ||
          act.date.includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [activities, selectedType, searchQuery]);

  const totals = useMemo(() => {
    return filteredActivities.reduce(
      (acc, act) => {
        acc.duration += act.durationMinutes;
        acc.calories += act.caloriesBurned;
        acc.distanceKm += act.distanceKm;
        acc.steps += act.steps || 0;
        return acc;
      },
      { duration: 0, calories: 0, distanceKm: 0, steps: 0 }
    );
  }, [filteredActivities]);

  const targetActivity = deleteTargetId
    ? activities.find((a) => a.id === deleteTargetId)
    : undefined;

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            Daily Activity Log
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Search, filter, edit, and manage every recorded movement session.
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

      {/* Filter & Search Toolbar */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by activity name, notes, or date..."
              aria-label="Search activities"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-800"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            <span>
              <strong className="font-semibold text-slate-900 dark:text-slate-100">
                {filteredActivities.length}
              </strong>{' '}
              records
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatDuration(totals.duration)}</span>
            <span aria-hidden="true">·</span>
            <span>{formatDistance(totals.distanceKm, preferences.distanceUnit)}</span>
            <span aria-hidden="true">·</span>
            <span>{formatNumber(totals.calories)} kcal</span>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1" role="tablist" aria-label="Filter by activity type">
          {(['All', ...ACTIVITY_TYPES] as const).map((typeOption) => {
            const active = selectedType === typeOption;
            return (
              <button
                key={typeOption}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedType(typeOption)}
                className={`min-h-[34px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-emerald-600 dark:text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {typeOption}
              </button>
            );
          })}
        </div>
      </div>

      {/* Activity List */}
      {activities.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No activity records yet"
          description="Start building your personal activity log by adding your first walk, run, ride, or training session."
          actionLabel="Add First Activity"
          onAction={() => {
            clearEditingActivity();
            setCurrentPage('add-activity');
          }}
        />
      ) : filteredActivities.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching activities found"
          description="Try clearing your search term or switching the activity type filter."
          actionLabel="Reset Filters"
          onAction={() => {
            setSelectedType('All');
            setSearchQuery('');
          }}
        />
      ) : (
        <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {filteredActivities.map((act) => (
            <div
              key={act.id}
              className="flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40 sm:flex-row sm:items-center sm:px-5"
            >
              <div className="flex min-w-0 items-start gap-3.5">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  <ActivityTypeIcon type={act.type} className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {act.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {act.type === 'Other' && act.customTypeLabel
                        ? act.customTypeLabel
                        : act.type}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span className="tabular-nums">{formatReadableDate(act.date)}</span>
                    {act.isSample && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="font-medium text-amber-700 dark:text-amber-400">
                          Sample
                        </span>
                      </>
                    )}
                  </p>
                  {act.notes && (
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {act.notes}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                <div className="flex items-center gap-5 text-right">
                  <div>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500">Duration</p>
                    <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                      {act.durationMinutes} min
                    </p>
                  </div>
                  {act.distanceKm > 0 && (
                    <div>
                      <p className="text-[11px] text-slate-400 dark:text-slate-500">Distance</p>
                      <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                        {formatDistance(act.distanceKm, preferences.distanceUnit)}
                      </p>
                    </div>
                  )}
                  <div>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500">Calories</p>
                    <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                      {formatNumber(act.caloriesBurned)} kcal
                    </p>
                  </div>
                  {act.steps > 0 && (
                    <div>
                      <p className="text-[11px] text-slate-400 dark:text-slate-500">Steps</p>
                      <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                        {formatNumber(act.steps)}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEditActivity(act.id)}
                    aria-label={`Edit ${act.name}`}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTargetId(act.id)}
                    aria-label={`Delete ${act.name}`}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-red-900 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTargetId)}
        title="Delete Activity Record?"
        description={
          targetActivity
            ? `Are you sure you want to remove "${targetActivity.name}" from ${formatReadableDate(targetActivity.date)}? This action cannot be undone.`
            : 'Are you sure you want to delete this record?'
        }
        confirmLabel="Delete"
        onConfirm={() => {
          if (deleteTargetId) deleteActivity(deleteTargetId);
          setDeleteTargetId(null);
        }}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
