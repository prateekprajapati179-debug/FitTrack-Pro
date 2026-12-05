import React, { useEffect, useMemo, useState } from 'react';
import { Award, Check, CheckCircle2, Flame, Footprints, RotateCcw, Target, Timer } from 'lucide-react';
import { useFitness } from '../context/FitnessContext';
import { FitnessGoals } from '../types/fitness';
import { getLastNDates } from '../utils/dateUtils';
import { formatDuration, formatNumber } from '../utils/formatters';

export function GoalsPage() {
  const {
    activities,
    workouts,
    goals,
    updateGoals,
    resetGoals,
    todaySummary,
    weeklySummary,
  } = useFitness();

  const [formState, setFormState] = useState({
    dailyStepGoal: String(goals.dailyStepGoal),
    weeklyWorkoutGoal: String(goals.weeklyWorkoutGoal),
    dailyDurationGoalMinutes: String(goals.dailyDurationGoalMinutes),
    dailyCalorieGoal: String(goals.dailyCalorieGoal),
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setFormState({
      dailyStepGoal: String(goals.dailyStepGoal),
      weeklyWorkoutGoal: String(goals.weeklyWorkoutGoal),
      dailyDurationGoalMinutes: String(goals.dailyDurationGoalMinutes),
      dailyCalorieGoal: String(goals.dailyCalorieGoal),
    });
  }, [goals]);

  const goalItems = [
    {
      id: 'steps',
      label: 'Daily Step Target',
      cadence: 'Today',
      current: todaySummary.steps,
      target: goals.dailyStepGoal,
      unit: 'steps',
      icon: Footprints,
      barColor: 'bg-emerald-600 dark:bg-emerald-500',
    },
    {
      id: 'duration',
      label: 'Daily Activity Duration',
      cadence: 'Today',
      current: todaySummary.durationMinutes,
      target: goals.dailyDurationGoalMinutes,
      unit: 'min',
      icon: Timer,
      barColor: 'bg-sky-600 dark:bg-sky-500',
    },
    {
      id: 'calories',
      label: 'Daily Calorie Target',
      cadence: 'Today',
      current: todaySummary.calories,
      target: goals.dailyCalorieGoal,
      unit: 'kcal',
      icon: Flame,
      barColor: 'bg-amber-500',
    },
    {
      id: 'weekly-workouts',
      label: 'Weekly Workout Sessions',
      cadence: 'This Week',
      current: weeklySummary.workoutCount,
      target: goals.weeklyWorkoutGoal,
      unit: 'sessions',
      icon: Target,
      barColor: 'bg-indigo-600 dark:bg-indigo-500',
    },
  ];

  const completedGoals = goalItems.filter((item) => item.current >= item.target);

  // Personal consistency challenges calculated from real logged data
  const challengeStats = useMemo(() => {
    const last7Dates = getLastNDates(7);
    const activeDaysLast7 = last7Dates.filter((d) =>
      activities.some((a) => a.date === d) || workouts.some((w) => w.date === d)
    ).length;

    const last30Dates = getLastNDates(30);
    const stepGoalDays30 = last30Dates.filter((d) => {
      const stepsForDay = activities
        .filter((a) => a.date === d)
        .reduce((sum, a) => sum + (a.steps || 0), 0);
      return stepsForDay >= goals.dailyStepGoal;
    }).length;

    return {
      activeDaysLast7,
      stepGoalDays30,
      weeklyMinutes: weeklySummary.totalDurationMinutes,
    };
  }, [activities, workouts, goals.dailyStepGoal, weeklySummary.totalDurationMinutes]);

  const handleSaveGoals = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsed: FitnessGoals = {
      dailyStepGoal: Number(formState.dailyStepGoal),
      weeklyWorkoutGoal: Number(formState.weeklyWorkoutGoal),
      dailyDurationGoalMinutes: Number(formState.dailyDurationGoalMinutes),
      dailyCalorieGoal: Number(formState.dailyCalorieGoal),
    };

    if (
      Number.isNaN(parsed.dailyStepGoal) ||
      parsed.dailyStepGoal < 500 ||
      parsed.dailyStepGoal > 100000
    ) {
      setFormError('Daily step target must be between 500 and 100,000 steps.');
      return;
    }
    if (
      Number.isNaN(parsed.weeklyWorkoutGoal) ||
      parsed.weeklyWorkoutGoal < 1 ||
      parsed.weeklyWorkoutGoal > 21
    ) {
      setFormError('Weekly workout target must be between 1 and 21 sessions.');
      return;
    }
    if (
      Number.isNaN(parsed.dailyDurationGoalMinutes) ||
      parsed.dailyDurationGoalMinutes < 5 ||
      parsed.dailyDurationGoalMinutes > 600
    ) {
      setFormError('Daily duration target must be between 5 and 600 minutes.');
      return;
    }
    if (
      Number.isNaN(parsed.dailyCalorieGoal) ||
      parsed.dailyCalorieGoal < 50 ||
      parsed.dailyCalorieGoal > 10000
    ) {
      setFormError('Daily calorie target must be between 50 and 10,000 kcal.');
      return;
    }

    updateGoals({
      dailyStepGoal: Math.round(parsed.dailyStepGoal),
      weeklyWorkoutGoal: Math.round(parsed.weeklyWorkoutGoal),
      dailyDurationGoalMinutes: Math.round(parsed.dailyDurationGoalMinutes),
      dailyCalorieGoal: Math.round(parsed.dailyCalorieGoal),
    });

    setSavedNotice('Personal goals updated and saved.');
    setTimeout(() => setSavedNotice(null), 3500);
  };

  const handleReset = () => {
    resetGoals();
    setFormError(null);
    setSavedNotice('Goals restored to starter defaults.');
    setTimeout(() => setSavedNotice(null), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
          Personal Goals &amp; Challenges
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Configure self-selected movement benchmarks to track your daily and weekly consistency. Targets are personal tracking preferences and not medical recommendations.
        </p>
      </div>

      {/* Goal Completion Notification Banner */}
      {completedGoals.length > 0 && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-100"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div>
            <p className="text-sm font-semibold">
              Goal Milestone Reached ({completedGoals.length} of {goalItems.length} active targets met)
            </p>
            <p className="mt-0.5 text-xs text-emerald-800 dark:text-emerald-300">
              Completed: {completedGoals.map((g) => g.label).join(', ')}.
            </p>
          </div>
        </div>
      )}

      {/* Goal Progress Bars Grid */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {goalItems.map((item) => {
          const Icon = item.icon;
          const pct = Math.min(100, Math.round((item.current / Math.max(1, item.target)) * 100));
          const achieved = item.current >= item.target;

          return (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.label}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{item.cadence}</p>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${
                    achieved
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {achieved && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                  {achieved ? 'Completed' : `${pct}%`}
                </span>
              </div>

              <div className="mt-4 flex items-baseline justify-between text-xs">
                <span className="font-mono text-base font-bold text-slate-900 tabular-nums dark:text-slate-100">
                  {formatNumber(item.current)}{' '}
                  <span className="font-sans text-xs font-normal text-slate-500">{item.unit}</span>
                </span>
                <span className="font-mono text-slate-500 tabular-nums dark:text-slate-400">
                  Target: {formatNumber(item.target)} {item.unit}
                </span>
              </div>

              <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${item.barColor}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Edit Goals Form */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Edit Personal Targets
            </h3>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Defaults
            </button>
          </div>

          {savedNotice && (
            <div
              role="status"
              className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
            >
              <Check className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{savedNotice}</span>
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSaveGoals} noValidate className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="goal-steps"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Daily Step Target
                </label>
                <input
                  id="goal-steps"
                  type="number"
                  min={500}
                  max={100000}
                  value={formState.dailyStepGoal}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, dailyStepGoal: e.target.value }))
                  }
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="goal-workouts"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Weekly Workout Target
                </label>
                <input
                  id="goal-workouts"
                  type="number"
                  min={1}
                  max={21}
                  value={formState.weeklyWorkoutGoal}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, weeklyWorkoutGoal: e.target.value }))
                  }
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="goal-duration"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Daily Duration Target (min)
                </label>
                <input
                  id="goal-duration"
                  type="number"
                  min={5}
                  max={600}
                  value={formState.dailyDurationGoalMinutes}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, dailyDurationGoalMinutes: e.target.value }))
                  }
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="goal-calories"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Daily Calorie Target (kcal)
                </label>
                <input
                  id="goal-calories"
                  type="number"
                  min={50}
                  max={10000}
                  value={formState.dailyCalorieGoal}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, dailyCalorieGoal: e.target.value }))
                  }
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <button
              type="submit"
              className="min-h-[40px] w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
            >
              Save Goals
            </button>
          </form>
        </section>

        {/* Personal Consistency Challenges */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Personal Consistency Challenges
            </h3>
            <Award className="h-4 w-4 text-amber-500" aria-hidden="true" />
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Progress calculated directly from your logged activities and workouts.
          </p>

          <div className="mt-5 space-y-5">
            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  5-Day Active Week Challenge
                </span>
                <span className="font-mono text-xs text-slate-600 tabular-nums dark:text-slate-400">
                  {challengeStats.activeDaysLast7} / 5 days (last 7d)
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${Math.min(100, (challengeStats.activeDaysLast7 / 5) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  300-Minute Weekly Movement
                </span>
                <span className="font-mono text-xs text-slate-600 tabular-nums dark:text-slate-400">
                  {formatDuration(challengeStats.weeklyMinutes)} / 5h
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-sky-600 transition-all duration-300"
                  style={{ width: `${Math.min(100, (challengeStats.weeklyMinutes / 300) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  10 Step-Goal Days (30-Day Window)
                </span>
                <span className="font-mono text-xs text-slate-600 tabular-nums dark:text-slate-400">
                  {challengeStats.stepGoalDays30} / 10 days
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-amber-500 transition-all duration-300"
                  style={{ width: `${Math.min(100, (challengeStats.stepGoalDays30 / 10) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
