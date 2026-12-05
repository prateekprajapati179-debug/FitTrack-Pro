import React, { useMemo } from 'react';
import {
  Activity,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Dumbbell,
  Flame,
  Footprints,
  MapPin,
  Plus,
  Timer,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ActivityTypeIcon } from '../components/ActivityTypeIcon';
import { EmptyState } from '../components/EmptyState';
import { useFitness } from '../context/FitnessContext';
import {
  formatReadableDate,
  formatWeekdayShort,
  getLastNDates,
} from '../utils/dateUtils';
import {
  convertDistanceFromKm,
  formatDistance,
  formatDuration,
  formatNumber,
} from '../utils/formatters';

export function DashboardPage() {
  const {
    activities,
    workouts,
    goals,
    preferences,
    todaySummary,
    weeklySummary,
    setCurrentPage,
    clearEditingActivity,
    startEditActivity,
  } = useFitness();

  const last7DaysData = useMemo(() => {
    const dates = getLastNDates(7);
    return dates.map((dateStr) => {
      const dayActs = activities.filter((a) => a.date === dateStr);
      const dayWks = workouts.filter((w) => w.date === dateStr);
      const duration =
        dayActs.reduce((s, a) => s + a.durationMinutes, 0) +
        dayWks.reduce((s, w) => s + w.durationMinutes, 0);
      const calories =
        dayActs.reduce((s, a) => s + a.caloriesBurned, 0) +
        dayWks.reduce((s, w) => s + w.caloriesBurned, 0);
      const steps = dayActs.reduce((s, a) => s + (a.steps || 0), 0);
      const distanceKm = dayActs.reduce((s, a) => s + (a.distanceKm || 0), 0);

      return {
        date: dateStr,
        label: formatWeekdayShort(dateStr),
        duration,
        calories,
        steps,
        distance: Number(convertDistanceFromKm(distanceKm, preferences.distanceUnit).toFixed(1)),
      };
    });
  }, [activities, workouts, preferences.distanceUnit]);

  const recentWorkouts = useMemo(() => {
    return [...workouts]
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
      .slice(0, 4);
  }, [workouts]);

  const recentActivities = useMemo(() => {
    return [...activities]
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5);
  }, [activities]);

  const stepPct = Math.min(100, Math.round((todaySummary.steps / Math.max(1, goals.dailyStepGoal)) * 100));
  const caloriePct = Math.min(
    100,
    Math.round((todaySummary.calories / Math.max(1, goals.dailyCalorieGoal)) * 100)
  );
  const durationPct = Math.min(
    100,
    Math.round((todaySummary.durationMinutes / Math.max(1, goals.dailyDurationGoalMinutes)) * 100)
  );
  const weeklyWorkoutPct = Math.min(
    100,
    Math.round((weeklySummary.workoutCount / Math.max(1, goals.weeklyWorkoutGoal)) * 100)
  );

  const completedTodayGoals = [
    todaySummary.steps >= goals.dailyStepGoal,
    todaySummary.calories >= goals.dailyCalorieGoal,
    todaySummary.durationMinutes >= goals.dailyDurationGoalMinutes,
  ].filter(Boolean).length;

  const isDark = preferences.theme === 'dark';

  const handleQuickAdd = () => {
    clearEditingActivity();
    setCurrentPage('add-activity');
  };

  return (
    <div className="space-y-6">
      {/* Top Welcome & Primary Summary Row */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            Daily Overview · Calculated from logged records
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-slate-100 sm:text-2xl">
            Welcome back, {preferences.displayName}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            You have logged{' '}
            <span className="font-medium text-slate-900 tabular-nums dark:text-slate-100">
              {todaySummary.activityCount}
            </span>{' '}
            {todaySummary.activityCount === 1 ? 'activity' : 'activities'} and{' '}
            <span className="font-medium text-slate-900 tabular-nums dark:text-slate-100">
              {todaySummary.workoutCount}
            </span>{' '}
            {todaySummary.workoutCount === 1 ? 'workout' : 'workouts'} today.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setCurrentPage('workouts')}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <Dumbbell className="h-4 w-4" aria-hidden="true" />
            <span>Log Workout</span>
          </button>
          <button
            type="button"
            onClick={handleQuickAdd}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Activity</span>
          </button>
        </div>
      </section>

      {/* 4 Primary Today KPIs */}
      <section aria-label="Today's Fitness Metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Today's Steps */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Today&apos;s Steps
            </span>
            <Footprints className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
              {formatNumber(todaySummary.steps)}
            </p>
            <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
              Goal {formatNumber(goals.dailyStepGoal)}
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-500"
              style={{ width: `${stepPct}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {stepPct}% of daily target
          </p>
        </div>

        {/* Calories Burned */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Calories Burned
            </span>
            <Flame className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
              {formatNumber(todaySummary.calories)} <span className="text-sm font-normal text-slate-500">kcal</span>
            </p>
            <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
              Goal {formatNumber(goals.dailyCalorieGoal)}
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-amber-500 transition-all duration-300"
              style={{ width: `${caloriePct}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {caloriePct}% of daily target
          </p>
        </div>

        {/* Workout & Activity Duration */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Active Duration
            </span>
            <Timer className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
              {formatDuration(todaySummary.durationMinutes)}
            </p>
            <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
              Goal {goals.dailyDurationGoalMinutes} min
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-sky-600 transition-all duration-300 dark:bg-sky-500"
              style={{ width: `${durationPct}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {durationPct}% of daily target
          </p>
        </div>

        {/* Distance Covered */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Distance Covered
            </span>
            <MapPin className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
              {formatDistance(todaySummary.distanceKm, preferences.distanceUnit)}
            </p>
            <span className="text-xs text-slate-500 dark:text-slate-400">Today</span>
          </div>
          <div className="mt-3 border-t border-slate-100 pt-2.5 dark:border-slate-800">
            <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
              This week: {formatDistance(weeklySummary.totalDistanceKm, preferences.distanceUnit)}
            </p>
          </div>
        </div>
      </section>

      {/* Daily Progress Indicators + Weekly Activity Summary Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Weekly Activity Summary Chart */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Weekly Activity Summary
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Active minutes per day over the last 7 days
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCurrentPage('analytics')}
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300 whitespace-nowrap"
            >
              <span>Full Analytics</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 border-y border-slate-100 py-3 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">This Week Duration</p>
              <p className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                {formatDuration(weeklySummary.totalDurationMinutes)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">This Week Calories</p>
              <p className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                {formatNumber(weeklySummary.totalCalories)} kcal
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Weekly Workouts</p>
              <p className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                {weeklySummary.workoutCount} / {goals.weeklyWorkoutGoal}
              </p>
            </div>
          </div>

          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last7DaysData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={isDark ? '#1e293b' : '#e2e8f0'}
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }}
                  unit="m"
                />
                <Tooltip
                  cursor={{ fill: isDark ? 'rgba(30,41,59,0.6)' : 'rgba(241,245,249,0.8)' }}
                  contentStyle={{
                    backgroundColor: isDark ? '#0f172a' : '#ffffff',
                    borderColor: isDark ? '#334155' : '#e2e8f0',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                    color: isDark ? '#f8fafc' : '#0f172a',
                  }}
                  formatter={(value) => [`${Number(value ?? 0)} min`, 'Active Duration']}
                />
                <Bar dataKey="duration" fill="#059669" radius={[6, 6, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Daily Progress Indicators */}
        <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Daily Activity Goals
              </h3>
              <button
                type="button"
                onClick={() => setCurrentPage('goals')}
                className="text-xs font-medium text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 whitespace-nowrap"
              >
                Edit Goals
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {completedTodayGoals} of 3 daily targets completed today
            </p>

            <div className="mt-5 space-y-5">
              <div>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Daily Steps</span>
                  <span className="font-mono text-xs text-slate-600 tabular-nums dark:text-slate-400">
                    {formatNumber(todaySummary.steps)} / {formatNumber(goals.dailyStepGoal)}
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                    style={{ width: `${stepPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Active Minutes</span>
                  <span className="font-mono text-xs text-slate-600 tabular-nums dark:text-slate-400">
                    {todaySummary.durationMinutes} / {goals.dailyDurationGoalMinutes} min
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-sky-600 transition-all duration-300"
                    style={{ width: `${durationPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Calories Burned</span>
                  <span className="font-mono text-xs text-slate-600 tabular-nums dark:text-slate-400">
                    {formatNumber(todaySummary.calories)} / {formatNumber(goals.dailyCalorieGoal)} kcal
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-amber-500 transition-all duration-300"
                    style={{ width: `${caloriePct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Weekly Workouts</span>
                  <span className="font-mono text-xs text-slate-600 tabular-nums dark:text-slate-400">
                    {weeklySummary.workoutCount} / {goals.weeklyWorkoutGoal} sessions
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                    style={{ width: `${weeklyWorkoutPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-lg bg-slate-50 p-3.5 dark:bg-slate-800/60">
            <div className="flex items-start gap-2.5">
              <CheckCircle2
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  completedTodayGoals > 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {completedTodayGoals === 3
                  ? 'All daily personal targets reached today. Great consistency!'
                  : completedTodayGoals > 0
                    ? `${completedTodayGoals} daily target${completedTodayGoals > 1 ? 's' : ''} achieved today. Keep logging your activities.`
                    : 'Log an activity or workout to advance your daily personal goals.'}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Recent Activities & Recent Workouts Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Activities */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Recent Activities
            </h3>
            <button
              type="button"
              onClick={() => setCurrentPage('activities')}
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 whitespace-nowrap"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {recentActivities.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                icon={Activity}
                title="No activities recorded yet"
                description="Log walks, runs, cycling rides, yoga, or custom fitness sessions to populate your dashboard."
                actionLabel="Add First Activity"
                onAction={handleQuickAdd}
              />
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {recentActivities.map((act) => (
                <li key={act.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      <ActivityTypeIcon type={act.type} />
                    </div>
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => startEditActivity(act.id)}
                        className="truncate text-left text-sm font-medium text-slate-900 hover:text-emerald-700 dark:text-slate-100 dark:hover:text-emerald-400"
                      >
                        {act.name}
                      </button>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {act.type === 'Other' && act.customTypeLabel ? act.customTypeLabel : act.type}
                        {' · '}
                        {formatReadableDate(act.date)}
                        {act.isSample ? ' · Sample' : ''}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-sm font-medium text-slate-900 tabular-nums dark:text-slate-100">
                      {act.durationMinutes} min
                    </p>
                    <p className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      {formatNumber(act.caloriesBurned)} kcal
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent Workouts */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Recent Workouts
            </h3>
            <button
              type="button"
              onClick={() => setCurrentPage('workouts')}
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 whitespace-nowrap"
            >
              <span>Workout Tracker</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {recentWorkouts.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                icon={Dumbbell}
                title="No workout sessions logged"
                description="Create structured workout sessions with exercises, sets, reps, weights, and a built-in timer."
                actionLabel="Open Workout Tracker"
                onAction={() => setCurrentPage('workouts')}
              />
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {recentWorkouts.map((wk) => (
                <li key={wk.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
                      <Dumbbell className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {wk.title}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {wk.workoutType} · {wk.exercises.length}{' '}
                        {wk.exercises.length === 1 ? 'exercise' : 'exercises'} ·{' '}
                        {formatReadableDate(wk.date)}
                        {wk.isSample ? ' · Sample' : ''}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-sm font-medium text-slate-900 tabular-nums dark:text-slate-100">
                      {wk.durationMinutes} min
                    </p>
                    <p className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      {formatNumber(wk.caloriesBurned)} kcal
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              View workout frequency by date
            </span>
            <button
              type="button"
              onClick={() => setCurrentPage('calendar')}
              className="font-medium text-slate-700 hover:text-emerald-700 dark:text-slate-300 dark:hover:text-emerald-400"
            >
              Open Calendar
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
