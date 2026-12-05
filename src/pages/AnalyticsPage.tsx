import React, { useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EmptyState } from '../components/EmptyState';
import { useFitness } from '../context/FitnessContext';
import { formatShortDate, getLastNDates, getStartOfWeekDateString, parseLocalDate } from '../utils/dateUtils';
import {
  convertDistanceFromKm,
  formatDistance,
  formatDuration,
  formatNumber,
} from '../utils/formatters';

type RangeFilter = '7d' | '30d' | 'all';

const CHART_COLORS = [
  '#059669',
  '#0284c7',
  '#d97706',
  '#4f46e5',
  '#db2777',
  '#0d9488',
  '#64748b',
];

export function AnalyticsPage() {
  const { activities, workouts, preferences, setCurrentPage, clearEditingActivity } = useFitness();
  const [range, setRange] = useState<RangeFilter>('30d');

  const isDark = preferences.theme === 'dark';

  const { filteredActivities, filteredWorkouts, timelineDates } = useMemo(() => {
    const allDates = [
      ...activities.map((a) => a.date),
      ...workouts.map((w) => w.date),
    ].sort();

    if (range === '7d') {
      const dates = getLastNDates(7);
      const start = dates[0];
      return {
        filteredActivities: activities.filter((a) => a.date >= start),
        filteredWorkouts: workouts.filter((w) => w.date >= start),
        timelineDates: dates,
      };
    }

    if (range === '30d') {
      const dates = getLastNDates(30);
      const start = dates[0];
      return {
        filteredActivities: activities.filter((a) => a.date >= start),
        filteredWorkouts: workouts.filter((w) => w.date >= start),
        timelineDates: dates,
      };
    }

    // All time: build unique sorted dates from records
    const uniqueDates = Array.from(new Set(allDates)).sort();
    return {
      filteredActivities: activities,
      filteredWorkouts: workouts,
      timelineDates: uniqueDates,
    };
  }, [activities, workouts, range]);

  const dailySeries = useMemo(() => {
    return timelineDates.map((dateStr) => {
      const acts = filteredActivities.filter((a) => a.date === dateStr);
      const wks = filteredWorkouts.filter((w) => w.date === dateStr);
      const steps = acts.reduce((s, a) => s + (a.steps || 0), 0);
      const calories =
        acts.reduce((s, a) => s + a.caloriesBurned, 0) +
        wks.reduce((s, w) => s + w.caloriesBurned, 0);
      const distanceKm = acts.reduce((s, a) => s + a.distanceKm, 0);
      const duration =
        acts.reduce((s, a) => s + a.durationMinutes, 0) +
        wks.reduce((s, w) => s + w.durationMinutes, 0);

      return {
        date: dateStr,
        label: formatShortDate(dateStr),
        steps,
        calories,
        duration,
        distance: Number(convertDistanceFromKm(distanceKm, preferences.distanceUnit).toFixed(2)),
      };
    });
  }, [timelineDates, filteredActivities, filteredWorkouts, preferences.distanceUnit]);

  const weeklyWorkoutDurationSeries = useMemo(() => {
    const weekMap = new Map<string, { weekLabel: string; workoutMinutes: number; activityMinutes: number }>();

    filteredWorkouts.forEach((wk) => {
      const startOfWeek = getStartOfWeekDateString(parseLocalDate(wk.date));
      const existing = weekMap.get(startOfWeek) || {
        weekLabel: `Wk ${formatShortDate(startOfWeek)}`,
        workoutMinutes: 0,
        activityMinutes: 0,
      };
      existing.workoutMinutes += wk.durationMinutes;
      weekMap.set(startOfWeek, existing);
    });

    filteredActivities.forEach((act) => {
      const startOfWeek = getStartOfWeekDateString(parseLocalDate(act.date));
      const existing = weekMap.get(startOfWeek) || {
        weekLabel: `Wk ${formatShortDate(startOfWeek)}`,
        workoutMinutes: 0,
        activityMinutes: 0,
      };
      existing.activityMinutes += act.durationMinutes;
      weekMap.set(startOfWeek, existing);
    });

    return Array.from(weekMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, val]) => val);
  }, [filteredActivities, filteredWorkouts]);

  const activityFrequencyData = useMemo(() => {
    const counts = new Map<string, number>();
    filteredActivities.forEach((act) => {
      const label = act.type === 'Other' && act.customTypeLabel ? act.customTypeLabel : act.type;
      counts.set(label, (counts.get(label) || 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [filteredActivities]);

  const workoutDistributionData = useMemo(() => {
    const counts = new Map<string, number>();
    filteredWorkouts.forEach((wk) => {
      counts.set(wk.workoutType, (counts.get(wk.workoutType) || 0) + 1);
    });
    if (counts.size === 0) {
      // Fallback to activity type distribution if no workout sessions exist
      filteredActivities.forEach((act) => {
        counts.set(act.type, (counts.get(act.type) || 0) + 1);
      });
    }
    return Array.from(counts.entries()).map(([name, value]) => ({ name, value }));
  }, [filteredWorkouts, filteredActivities]);

  const summaryTotals = useMemo(() => {
    const totalSteps = dailySeries.reduce((s, d) => s + d.steps, 0);
    const totalCalories = dailySeries.reduce((s, d) => s + d.calories, 0);
    const totalDuration = dailySeries.reduce((s, d) => s + d.duration, 0);
    const totalDistanceKm = filteredActivities.reduce((s, a) => s + a.distanceKm, 0);
    return {
      totalSteps,
      totalCalories,
      totalDuration,
      totalDistanceKm,
      sessions: filteredActivities.length + filteredWorkouts.length,
    };
  }, [dailySeries, filteredActivities, filteredWorkouts]);

  const hasAnyData = filteredActivities.length > 0 || filteredWorkouts.length > 0;

  const tooltipStyle = {
    backgroundColor: isDark ? '#0f172a' : '#ffffff',
    borderColor: isDark ? '#334155' : '#e2e8f0',
    borderRadius: '0.5rem',
    fontSize: '12px',
    color: isDark ? '#f8fafc' : '#0f172a',
  };

  return (
    <div className="space-y-6">
      {/* Header & Range Filter */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            Progress &amp; Analytics
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Interactive visualizations built exclusively from your saved activity and workout history.
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900 self-start"
          role="group"
          aria-label="Analytics timeframe"
        >
          {(
            [
              { id: '7d', label: '7 Days' },
              { id: '30d', label: '30 Days' },
              { id: 'all', label: 'All Time' },
            ] as const
          ).map((item) => {
            const active = range === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setRange(item.id)}
                className={`min-h-[34px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-emerald-600'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Period Summary Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Steps</p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {formatNumber(summaryTotals.totalSteps)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Calories</p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {formatNumber(summaryTotals.totalCalories)} kcal
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Active Duration</p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {formatDuration(summaryTotals.totalDuration)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Distance Covered</p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {formatDistance(summaryTotals.totalDistanceKm, preferences.distanceUnit)}
          </p>
        </div>
      </section>

      {!hasAnyData ? (
        <EmptyState
          icon={BarChart3}
          title="No analytics data in this timeframe"
          description="Record activities or workout sessions in this date range to generate charts and trends."
          actionLabel="Add Activity"
          onAction={() => {
            clearEditingActivity();
            setCurrentPage('add-activity');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* 1. Daily Steps History */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Daily Steps History
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Logged steps per day
            </p>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailySeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={isDark ? '#1e293b' : '#e2e8f0'}
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    minTickGap={20}
                    tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 11 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(v) => [formatNumber(Number(v ?? 0)), 'Steps']}
                  />
                  <Bar dataKey="steps" fill="#059669" radius={[4, 4, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* 2. Calories Burned Over Time */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Calories Burned Over Time
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Combined calories from activities and workouts (kcal)
            </p>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailySeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="calorieFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#d97706" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#d97706" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={isDark ? '#1e293b' : '#e2e8f0'}
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    minTickGap={20}
                    tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 11 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(v) => [`${formatNumber(Number(v ?? 0))} kcal`, 'Calories']}
                  />
                  <Area
                    type="monotone"
                    dataKey="calories"
                    stroke="#d97706"
                    strokeWidth={2}
                    fill="url(#calorieFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* 3. Weekly Workout & Activity Duration */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Weekly Workout Duration
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Minutes per week split by activities and workout sessions
            </p>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={weeklyWorkoutDurationSeries}
                  margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={isDark ? '#1e293b' : '#e2e8f0'}
                  />
                  <XAxis
                    dataKey="weekLabel"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 11 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    unit="m"
                    tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 11 }}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    dataKey="activityMinutes"
                    name="Activities (min)"
                    stackId="a"
                    fill="#0284c7"
                    radius={[0, 0, 0, 0]}
                    maxBarSize={40}
                  />
                  <Bar
                    dataKey="workoutMinutes"
                    name="Workouts (min)"
                    stackId="a"
                    fill="#4f46e5"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* 4. Distance Covered */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Distance Covered ({preferences.distanceUnit})
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Daily logged distance in {preferences.distanceUnit}
            </p>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailySeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="distanceFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0284c7" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={isDark ? '#1e293b' : '#e2e8f0'}
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    minTickGap={20}
                    tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 11 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(v) => [`${Number(v ?? 0)} ${preferences.distanceUnit}`, 'Distance']}
                  />
                  <Area
                    type="monotone"
                    dataKey="distance"
                    stroke="#0284c7"
                    strokeWidth={2}
                    fill="url(#distanceFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* 5. Activity Frequency */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Activity Frequency
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Number of recorded sessions by activity category
            </p>
            <div className="mt-4 h-64 w-full">
              {activityFrequencyData.length === 0 ? (
                <div className="flex h-full items-center justify-center text-xs text-slate-500">
                  No activity entries in this timeframe.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={activityFrequencyData}
                    layout="vertical"
                    margin={{ top: 8, right: 16, left: 12, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                      stroke={isDark ? '#1e293b' : '#e2e8f0'}
                    />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 11 }}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={92}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: isDark ? '#cbd5e1' : '#334155', fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(v) => [`${Number(v ?? 0)} sessions`, 'Count']}
                    />
                    <Bar dataKey="count" fill="#0d9488" radius={[0, 4, 4, 0]} maxBarSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </section>

          {/* 6. Workout Distribution */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Workout Distribution
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {filteredWorkouts.length > 0
                ? 'Share of workout sessions by training focus'
                : 'Share of recorded activities by category'}
            </p>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={workoutDistributionData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={3}
                  >
                    {workoutDistributionData.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={CHART_COLORS[idx % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(v) => [`${Number(v ?? 0)} sessions`, 'Count']}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
