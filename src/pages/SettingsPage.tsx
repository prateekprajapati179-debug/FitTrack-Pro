import React, { useEffect, useState } from 'react';
import { Check, Download, Moon, RotateCcw, Sun, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useFitness } from '../context/FitnessContext';
import { FitnessGoals } from '../types/fitness';

export function SettingsPage() {
  const {
    activities,
    workouts,
    goals,
    preferences,
    hasSampleData,
    updateGoals,
    updatePreferences,
    exportAllDataJson,
    exportActivitiesCsv,
    clearSampleData,
    restoreSampleData,
    resetAllData,
  } = useFitness();

  const [displayName, setDisplayName] = useState(preferences.displayName);
  const [dailyStepGoal, setDailyStepGoal] = useState(String(goals.dailyStepGoal));
  const [weeklyWorkoutGoal, setWeeklyWorkoutGoal] = useState(String(goals.weeklyWorkoutGoal));
  const [dailyDurationGoalMinutes, setDailyDurationGoalMinutes] = useState(
    String(goals.dailyDurationGoalMinutes)
  );
  const [dailyCalorieGoal, setDailyCalorieGoal] = useState(String(goals.dailyCalorieGoal));

  const [formError, setFormError] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useEffect(() => {
    setDisplayName(preferences.displayName);
  }, [preferences.displayName]);

  useEffect(() => {
    setDailyStepGoal(String(goals.dailyStepGoal));
    setWeeklyWorkoutGoal(String(goals.weeklyWorkoutGoal));
    setDailyDurationGoalMinutes(String(goals.dailyDurationGoalMinutes));
    setDailyCalorieGoal(String(goals.dailyCalorieGoal));
  }, [goals]);

  const triggerDownload = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!displayName.trim()) {
      setFormError('Display name cannot be empty.');
      return;
    }

    const parsedGoals: FitnessGoals = {
      dailyStepGoal: Number(dailyStepGoal),
      weeklyWorkoutGoal: Number(weeklyWorkoutGoal),
      dailyDurationGoalMinutes: Number(dailyDurationGoalMinutes),
      dailyCalorieGoal: Number(dailyCalorieGoal),
    };

    if (
      Number.isNaN(parsedGoals.dailyStepGoal) ||
      parsedGoals.dailyStepGoal < 500 ||
      parsedGoals.dailyStepGoal > 100000
    ) {
      setFormError('Daily step goal must be between 500 and 100,000.');
      return;
    }
    if (
      Number.isNaN(parsedGoals.weeklyWorkoutGoal) ||
      parsedGoals.weeklyWorkoutGoal < 1 ||
      parsedGoals.weeklyWorkoutGoal > 21
    ) {
      setFormError('Weekly workout goal must be between 1 and 21.');
      return;
    }
    if (
      Number.isNaN(parsedGoals.dailyDurationGoalMinutes) ||
      parsedGoals.dailyDurationGoalMinutes < 5 ||
      parsedGoals.dailyDurationGoalMinutes > 600
    ) {
      setFormError('Daily duration goal must be between 5 and 600 minutes.');
      return;
    }
    if (
      Number.isNaN(parsedGoals.dailyCalorieGoal) ||
      parsedGoals.dailyCalorieGoal < 50 ||
      parsedGoals.dailyCalorieGoal > 10000
    ) {
      setFormError('Daily calorie goal must be between 50 and 10,000 kcal.');
      return;
    }

    updatePreferences({ displayName: displayName.trim() });
    updateGoals({
      dailyStepGoal: Math.round(parsedGoals.dailyStepGoal),
      weeklyWorkoutGoal: Math.round(parsedGoals.weeklyWorkoutGoal),
      dailyDurationGoalMinutes: Math.round(parsedGoals.dailyDurationGoalMinutes),
      dailyCalorieGoal: Math.round(parsedGoals.dailyCalorieGoal),
    });

    setSavedBanner('Settings and goals saved to LocalStorage.');
    setTimeout(() => setSavedBanner(null), 3500);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
          Personal Settings
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your display profile, measurement units, theme preference, goals, and local data backups.
        </p>
      </div>

      {savedBanner && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
        >
          <Check className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{savedBanner}</span>
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
        >
          {formError}
        </div>
      )}

      {/* Profile & Goals Form */}
      <form
        onSubmit={handleSavePreferences}
        noValidate
        className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          Profile &amp; Fitness Targets
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="pref-name"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Display Name
            </label>
            <input
              id="pref-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="mt-1.5 block w-full max-w-md rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="set-step-goal"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Daily Step Goal
            </label>
            <input
              id="set-step-goal"
              type="number"
              min={500}
              max={100000}
              value={dailyStepGoal}
              onChange={(e) => setDailyStepGoal(e.target.value)}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="set-workout-goal"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Weekly Workout Goal (sessions)
            </label>
            <input
              id="set-workout-goal"
              type="number"
              min={1}
              max={21}
              value={weeklyWorkoutGoal}
              onChange={(e) => setWeeklyWorkoutGoal(e.target.value)}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="set-duration-goal"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Daily Duration Goal (min)
            </label>
            <input
              id="set-duration-goal"
              type="number"
              min={5}
              max={600}
              value={dailyDurationGoalMinutes}
              onChange={(e) => setDailyDurationGoalMinutes(e.target.value)}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="set-calorie-goal"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Daily Calorie Goal (kcal)
            </label>
            <input
              id="set-calorie-goal"
              type="number"
              min={50}
              max={10000}
              value={dailyCalorieGoal}
              onChange={(e) => setDailyCalorieGoal(e.target.value)}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            type="submit"
            className="min-h-[40px] rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 whitespace-nowrap"
          >
            Save Changes
          </button>
        </div>
      </form>

      {/* Appearance & Measurement Units */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          Theme &amp; Measurement Units
        </h3>

        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {/* Theme */}
          <div className="flex flex-col justify-between gap-3 py-4 first:pt-0 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Color Theme</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose between crisp light mode or low-glare dark mode.
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800 self-start">
              <button
                type="button"
                onClick={() => updatePreferences({ theme: 'light' })}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  preferences.theme === 'light'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                Light
              </button>
              <button
                type="button"
                onClick={() => updatePreferences({ theme: 'dark' })}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  preferences.theme === 'dark'
                    ? 'bg-slate-900 text-white shadow-sm dark:bg-emerald-600'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                Dark
              </button>
            </div>
          </div>

          {/* Distance Units */}
          <div className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Distance Unit
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                All recorded distances convert automatically when switching units.
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800 self-start">
              {(['km', 'mi'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => updatePreferences({ distanceUnit: u })}
                  className={`min-h-[34px] rounded-md px-3.5 py-1 text-xs font-medium transition-colors ${
                    preferences.distanceUnit === u
                      ? 'bg-slate-900 text-white dark:bg-emerald-600'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {u === 'km' ? 'Kilometers (km)' : 'Miles (mi)'}
                </button>
              ))}
            </div>
          </div>

          {/* Weight Units */}
          <div className="flex flex-col justify-between gap-3 py-4 last:pb-0 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Weight Unit (Workouts)
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Used for strength training exercise loads.
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800 self-start">
              {(['kg', 'lbs'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => updatePreferences({ weightUnit: u })}
                  className={`min-h-[34px] rounded-md px-3.5 py-1 text-xs font-medium transition-colors ${
                    preferences.weightUnit === u
                      ? 'bg-slate-900 text-white dark:bg-emerald-600'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {u === 'kg' ? 'Kilograms (kg)' : 'Pounds (lbs)'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Export & Data Management */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          Data Export &amp; Storage
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Currently storing {activities.length} activity records and {workouts.length} workout sessions locally in your browser.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() =>
              triggerDownload(
                exportActivitiesCsv(),
                `fittrack-pro-activities-${new Date().toISOString().slice(0, 10)}.csv`,
                'text/csv;charset=utf-8'
              )
            }
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export Activities (CSV)
          </button>

          <button
            type="button"
            onClick={() =>
              triggerDownload(
                exportAllDataJson(),
                `fittrack-pro-backup-${new Date().toISOString().slice(0, 10)}.json`,
                'application/json'
              )
            }
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export Full Backup (JSON)
          </button>

          {hasSampleData ? (
            <button
              type="button"
              onClick={clearSampleData}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-800 transition-colors hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300 whitespace-nowrap"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Clear Sample Data
            </button>
          ) : (
            <button
              type="button"
              onClick={restoreSampleData}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Load Sample Dataset
            </button>
          )}
        </div>

        <div className="mt-6 flex flex-col justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-red-700 dark:text-red-400">
              Reset Application Data
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Permanently erase all activities, workouts, and custom settings from LocalStorage.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 whitespace-nowrap shrink-0 self-start"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Reset All Data
          </button>
        </div>
      </section>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset All FitTrack Pro Data?"
        description="This will permanently delete every saved activity, workout session, custom goal, and preference from your browser's LocalStorage. Consider exporting a JSON backup first."
        confirmLabel="Reset Everything"
        onConfirm={() => {
          resetAllData();
          setConfirmResetOpen(false);
          setSavedBanner('All application data has been reset.');
          setTimeout(() => setSavedBanner(null), 4000);
        }}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
}
