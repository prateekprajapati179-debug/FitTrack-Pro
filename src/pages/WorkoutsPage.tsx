import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Dumbbell,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { useFitness } from '../context/FitnessContext';
import { WORKOUT_TYPES, WorkoutExercise } from '../types/fitness';
import { formatReadableDate, getTodayDateString, isDateInCurrentMonth, isDateInCurrentWeek } from '../utils/dateUtils';
import {
  convertWeightToKg,
  formatDuration,
  formatNumber,
  formatTimerClock,
  formatWeight,
} from '../utils/formatters';

interface ExerciseDraft {
  id: string;
  name: string;
  sets: string;
  reps: string;
  weight: string;
}

export function WorkoutsPage() {
  const { workouts, addWorkout, deleteWorkout, preferences } = useFitness();

  // Workout Timer state
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setTimerSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  // Workout Builder state
  const [title, setTitle] = useState('');
  const [workoutType, setWorkoutType] = useState(WORKOUT_TYPES[0]);
  const [customWorkoutType, setCustomWorkoutType] = useState('');
  const [date, setDate] = useState(getTodayDateString());
  const [durationMinutes, setDurationMinutes] = useState('45');
  const [caloriesBurned, setCaloriesBurned] = useState('280');
  const [notes, setNotes] = useState('');
  const [exercises, setExercises] = useState<ExerciseDraft[]>([
    { id: 'draft-1', name: '', sets: '3', reps: '10', weight: '0' },
  ]);
  const [formError, setFormError] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const frequencyStats = useMemo(() => {
    const thisWeek = workouts.filter((w) => isDateInCurrentWeek(w.date)).length;
    const thisMonth = workouts.filter((w) => isDateInCurrentMonth(w.date)).length;
    const totalMinutes = workouts.reduce((sum, w) => sum + w.durationMinutes, 0);
    return {
      total: workouts.length,
      thisWeek,
      thisMonth,
      totalMinutes,
    };
  }, [workouts]);

  const sortedWorkouts = useMemo(() => {
    return [...workouts].sort(
      (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
    );
  }, [workouts]);

  const handleAddExerciseRow = () => {
    setExercises((prev) => [
      ...prev,
      {
        id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: '',
        sets: '3',
        reps: '10',
        weight: '0',
      },
    ]);
  };

  const handleRemoveExerciseRow = (id: string) => {
    if (exercises.length <= 1) return;
    setExercises((prev) => prev.filter((ex) => ex.id !== id));
  };

  const handleExerciseChange = (
    id: string,
    field: keyof ExerciseDraft,
    value: string
  ) => {
    setExercises((prev) =>
      prev.map((ex) => (ex.id === id ? { ...ex, [field]: value } : ex))
    );
  };

  const handleApplyTimerDuration = () => {
    const mins = Math.max(1, Math.round(timerSeconds / 60));
    setDurationMinutes(String(mins));
  };

  const handleSaveWorkout = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!title.trim()) {
      setFormError('Please enter a workout session title.');
      return;
    }

    const resolvedType = workoutType === 'Custom' ? customWorkoutType.trim() : workoutType;
    if (!resolvedType) {
      setFormError('Please enter a custom workout type.');
      return;
    }

    const dur = Number(durationMinutes);
    if (!durationMinutes.trim() || Number.isNaN(dur) || dur <= 0 || dur > 600) {
      setFormError('Duration must be between 1 and 600 minutes.');
      return;
    }

    const cals = Number(caloriesBurned || '0');
    if (Number.isNaN(cals) || cals < 0 || cals > 10000) {
      setFormError('Calories burned must be between 0 and 10,000.');
      return;
    }

    const parsedExercises: WorkoutExercise[] = [];
    for (const ex of exercises) {
      if (!ex.name.trim()) {
        setFormError('Each exercise row must have an exercise name.');
        return;
      }
      const sets = Number(ex.sets);
      const reps = Number(ex.reps);
      const weightVal = Number(ex.weight || '0');
      if (Number.isNaN(sets) || sets <= 0 || sets > 100) {
        setFormError(`Invalid sets count for "${ex.name.trim()}".`);
        return;
      }
      if (Number.isNaN(reps) || reps <= 0 || reps > 500) {
        setFormError(`Invalid repetitions count for "${ex.name.trim()}".`);
        return;
      }
      if (Number.isNaN(weightVal) || weightVal < 0 || weightVal > 2000) {
        setFormError(`Invalid weight value for "${ex.name.trim()}".`);
        return;
      }

      parsedExercises.push({
        id: `ex-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: ex.name.trim(),
        sets: Math.round(sets),
        reps: Math.round(reps),
        weightKg: Number(convertWeightToKg(weightVal, preferences.weightUnit).toFixed(2)),
      });
    }

    const session = addWorkout({
      title: title.trim(),
      workoutType: resolvedType,
      date: date || getTodayDateString(),
      durationMinutes: Math.round(dur),
      caloriesBurned: Math.round(cals),
      exercises: parsedExercises,
      notes: notes.trim(),
    });

    setSavedBanner(`Saved workout "${session.title}" with ${session.exercises.length} exercises.`);
    setTitle('');
    setNotes('');
    setExercises([{ id: `draft-${Date.now()}`, name: '', sets: '3', reps: '10', weight: '0' }]);
    setTimeout(() => setSavedBanner(null), 4000);
  };

  const deleteTarget = deleteTargetId
    ? workouts.find((w) => w.id === deleteTargetId)
    : undefined;

  return (
    <div className="space-y-6">
      {/* Workout Frequency Metrics */}
      <section aria-label="Workout Frequency Summary" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">This Week</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {frequencyStats.thisWeek}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Workout sessions</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">This Month</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {frequencyStats.thisMonth}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Workout sessions</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Logged</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {frequencyStats.total}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">All-time sessions</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Time</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {formatDuration(frequencyStats.totalMinutes)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Cumulative training</p>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Workout Timer + Create Session Form */}
        <div className="space-y-6 lg:col-span-1">
          {/* Workout Timer */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Workout Timer
              </h2>
              <Clock className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </div>
            <div className="mt-4 rounded-lg bg-slate-900 px-4 py-5 text-center dark:bg-slate-950">
              <p
                className="font-mono text-3xl font-bold tracking-wider text-white tabular-nums sm:text-4xl"
                aria-live="off"
              >
                {formatTimerClock(timerSeconds)}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {timerRunning ? 'Timer running' : timerSeconds > 0 ? 'Paused' : 'Ready to start'}
              </p>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {!timerRunning ? (
                <button
                  type="button"
                  onClick={() => setTimerRunning(true)}
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 whitespace-nowrap"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>{timerSeconds > 0 ? 'Resume' : 'Start'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setTimerRunning(false)}
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-amber-700 whitespace-nowrap"
                >
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>Pause</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setTimerSeconds(0);
                }}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
            {timerSeconds > 0 && (
              <button
                type="button"
                onClick={handleApplyTimerDuration}
                className="mt-2.5 w-full rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
              >
                Use {Math.max(1, Math.round(timerSeconds / 60))} min in Workout Form
              </button>
            )}
          </section>

          {/* Workout Session Builder */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Create Workout Session
            </h2>

            {savedBanner && (
              <div
                role="status"
                className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
              >
                <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{savedBanner}</span>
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

            <form onSubmit={handleSaveWorkout} noValidate className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="wk-title"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Session Title
                </label>
                <input
                  id="wk-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Upper Body Strength"
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="wk-type"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Workout Type
                  </label>
                  <select
                    id="wk-type"
                    value={workoutType}
                    onChange={(e) => setWorkoutType(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {WORKOUT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="wk-date"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Date
                  </label>
                  <input
                    id="wk-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              {workoutType === 'Custom' && (
                <div>
                  <label
                    htmlFor="wk-custom-type"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Custom Workout Type
                  </label>
                  <input
                    id="wk-custom-type"
                    type="text"
                    value={customWorkoutType}
                    onChange={(e) => setCustomWorkoutType(e.target.value)}
                    placeholder="e.g., Kettlebell Conditioning"
                    className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="wk-duration"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Duration (min)
                  </label>
                  <input
                    id="wk-duration"
                    type="number"
                    min={1}
                    max={600}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label
                    htmlFor="wk-calories"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Calories (kcal)
                  </label>
                  <input
                    id="wk-calories"
                    type="number"
                    min={0}
                    max={10000}
                    value={caloriesBurned}
                    onChange={(e) => setCaloriesBurned(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              {/* Exercises List */}
              <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Exercises ({exercises.length})
                  </span>
                  <button
                    type="button"
                    onClick={handleAddExerciseRow}
                    className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800 dark:text-emerald-400"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add Exercise
                  </button>
                </div>

                <div className="mt-2.5 space-y-3">
                  {exercises.map((ex, idx) => (
                    <div
                      key={ex.id}
                      className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={ex.name}
                          onChange={(e) =>
                            handleExerciseChange(ex.id, 'name', e.target.value)
                          }
                          placeholder={`Exercise #${idx + 1} (e.g., Squat)`}
                          aria-label={`Exercise ${idx + 1} name`}
                          className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        />
                        {exercises.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveExerciseRow(ex.id)}
                            aria-label={`Remove exercise ${idx + 1}`}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-200 hover:text-red-600 dark:hover:bg-slate-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <div className="mt-2 grid grid-cols-3 gap-2">
                        <div>
                          <label className="block text-[11px] text-slate-500 dark:text-slate-400">
                            Sets
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={100}
                            value={ex.sets}
                            onChange={(e) =>
                              handleExerciseChange(ex.id, 'sets', e.target.value)
                            }
                            className="mt-0.5 w-full rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 dark:text-slate-400">
                            Reps
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={500}
                            value={ex.reps}
                            onChange={(e) =>
                              handleExerciseChange(ex.id, 'reps', e.target.value)
                            }
                            className="mt-0.5 w-full rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 dark:text-slate-400">
                            Weight ({preferences.weightUnit})
                          </label>
                          <input
                            type="number"
                            min={0}
                            step="0.5"
                            value={ex.weight}
                            onChange={(e) =>
                              handleExerciseChange(ex.id, 'weight', e.target.value)
                            }
                            className="mt-0.5 w-full rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="wk-notes"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Session Notes (optional)
                </label>
                <textarea
                  id="wk-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Form cues, rest intervals, or progression notes..."
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <button
                type="submit"
                className="min-h-[42px] w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
              >
                Save Workout Session
              </button>
            </form>
          </section>
        </div>

        {/* Right Column: Saved Workout History */}
        <section className="space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Workout History
            </h2>
            <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {sortedWorkouts.length} saved {sortedWorkouts.length === 1 ? 'session' : 'sessions'}
            </span>
          </div>

          {sortedWorkouts.length === 0 ? (
            <EmptyState
              icon={Dumbbell}
              title="No workout sessions recorded"
              description="Use the session builder and timer on the left to record your strength, HIIT, or mobility workouts."
            />
          ) : (
            <div className="space-y-4">
              {sortedWorkouts.map((wk) => (
                <article
                  key={wk.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                        {wk.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        <span>{wk.workoutType}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="tabular-nums">{formatReadableDate(wk.date)}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono tabular-nums">{wk.durationMinutes} min</span>
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono tabular-nums">
                          {formatNumber(wk.caloriesBurned)} kcal
                        </span>
                        {wk.isSample && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className="font-medium text-amber-700 dark:text-amber-400">
                              Sample
                            </span>
                          </>
                        )}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setDeleteTargetId(wk.id)}
                      aria-label={`Delete ${wk.title}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:text-slate-400 dark:hover:border-red-900 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Exercises Table */}
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 dark:border-slate-800 dark:text-slate-500">
                          <th className="pb-2 font-medium">Exercise</th>
                          <th className="pb-2 text-right font-medium">Sets</th>
                          <th className="pb-2 text-right font-medium">Reps</th>
                          <th className="pb-2 text-right font-medium">Weight</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                        {wk.exercises.map((ex) => (
                          <tr key={ex.id}>
                            <td className="py-2 pr-3 font-medium text-slate-800 dark:text-slate-200">
                              {ex.name}
                            </td>
                            <td className="py-2 text-right font-mono text-slate-600 tabular-nums dark:text-slate-300">
                              {ex.sets}
                            </td>
                            <td className="py-2 text-right font-mono text-slate-600 tabular-nums dark:text-slate-300">
                              {ex.reps}
                            </td>
                            <td className="py-2 text-right font-mono text-slate-600 tabular-nums dark:text-slate-300">
                              {ex.weightKg > 0
                                ? formatWeight(ex.weightKg, preferences.weightUnit)
                                : 'Bodyweight'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {wk.notes && (
                    <p className="mt-3 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400">
                      {wk.notes}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTargetId)}
        title="Delete Workout Session?"
        description={
          deleteTarget
            ? `Remove "${deleteTarget.title}" from ${formatReadableDate(deleteTarget.date)}? This action cannot be undone.`
            : 'Are you sure you want to delete this workout?'
        }
        confirmLabel="Delete"
        onConfirm={() => {
          if (deleteTargetId) deleteWorkout(deleteTargetId);
          setDeleteTargetId(null);
        }}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
