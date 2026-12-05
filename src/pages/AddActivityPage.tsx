import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Sparkles } from 'lucide-react';
import { useFitness } from '../context/FitnessContext';
import { ACTIVITY_TYPES, ActivityType } from '../types/fitness';
import { getTodayDateString } from '../utils/dateUtils';
import { convertDistanceFromKm, convertDistanceToKm } from '../utils/formatters';

interface FormErrors {
  name?: string;
  customTypeLabel?: string;
  date?: string;
  durationMinutes?: string;
  distance?: string;
  caloriesBurned?: string;
  steps?: string;
}

const DISTANCE_APPLICABLE: ActivityType[] = ['Walking', 'Running', 'Cycling', 'Swimming', 'Other'];
const STEPS_APPLICABLE: ActivityType[] = ['Walking', 'Running', 'Gym workout', 'Other'];

export function AddActivityPage() {
  const {
    activities,
    editingActivityId,
    clearEditingActivity,
    addActivity,
    updateActivity,
    preferences,
    setCurrentPage,
  } = useFitness();

  const existingActivity = editingActivityId
    ? activities.find((a) => a.id === editingActivityId)
    : undefined;

  const [name, setName] = useState('');
  const [type, setType] = useState<ActivityType>('Walking');
  const [customTypeLabel, setCustomTypeLabel] = useState('');
  const [date, setDate] = useState(getTodayDateString());
  const [durationMinutes, setDurationMinutes] = useState('30');
  const [distanceInput, setDistanceInput] = useState('0');
  const [caloriesBurned, setCaloriesBurned] = useState('180');
  const [steps, setSteps] = useState('3500');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  useEffect(() => {
    if (existingActivity) {
      setName(existingActivity.name);
      setType(existingActivity.type);
      setCustomTypeLabel(existingActivity.customTypeLabel || '');
      setDate(existingActivity.date);
      setDurationMinutes(String(existingActivity.durationMinutes));
      const convertedDist = convertDistanceFromKm(
        existingActivity.distanceKm,
        preferences.distanceUnit
      );
      setDistanceInput(convertedDist > 0 ? convertedDist.toFixed(1) : '0');
      setCaloriesBurned(String(existingActivity.caloriesBurned));
      setSteps(String(existingActivity.steps || 0));
      setNotes(existingActivity.notes || '');
      setErrors({});
    } else {
      setName('');
      setType('Walking');
      setCustomTypeLabel('');
      setDate(getTodayDateString());
      setDurationMinutes('30');
      setDistanceInput('2.5');
      setCaloriesBurned('160');
      setSteps('3200');
      setNotes('');
      setErrors({});
    }
  }, [existingActivity, preferences.distanceUnit]);

  const handleTypeChange = (nextType: ActivityType) => {
    setType(nextType);
    if (!DISTANCE_APPLICABLE.includes(nextType)) {
      setDistanceInput('0');
    }
    if (!STEPS_APPLICABLE.includes(nextType)) {
      setSteps('0');
    }
  };

  const handleEstimateSteps = () => {
    const mins = Number(durationMinutes) || 0;
    const distKm = convertDistanceToKm(Number(distanceInput) || 0, preferences.distanceUnit);
    if (distKm > 0) {
      const stepsPerKm = type === 'Running' ? 1250 : 1320;
      setSteps(String(Math.round(distKm * stepsPerKm)));
    } else if (mins > 0) {
      const stepsPerMin = type === 'Running' ? 160 : 105;
      setSteps(String(Math.round(mins * stepsPerMin)));
    }
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    if (!name.trim()) {
      nextErrors.name = 'Please enter an activity name.';
    } else if (name.trim().length > 80) {
      nextErrors.name = 'Activity name must be 80 characters or fewer.';
    }

    if (type === 'Other' && !customTypeLabel.trim()) {
      nextErrors.customTypeLabel = 'Specify the custom activity category.';
    }

    if (!date) {
      nextErrors.date = 'Please select a valid date.';
    }

    const dur = Number(durationMinutes);
    if (!durationMinutes.trim() || Number.isNaN(dur) || dur <= 0 || dur > 1440) {
      nextErrors.durationMinutes = 'Enter a duration between 1 and 1,440 minutes.';
    }

    const dist = Number(distanceInput || '0');
    if (Number.isNaN(dist) || dist < 0 || dist > 1000) {
      nextErrors.distance = 'Distance must be 0 or greater.';
    }

    const cals = Number(caloriesBurned || '0');
    if (caloriesBurned.trim() === '' || Number.isNaN(cals) || cals < 0 || cals > 15000) {
      nextErrors.caloriesBurned = 'Calories burned must be between 0 and 15,000.';
    }

    const stp = Number(steps || '0');
    if (Number.isNaN(stp) || stp < 0 || stp > 200000) {
      nextErrors.steps = 'Steps must be between 0 and 200,000.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      name: name.trim(),
      type,
      customTypeLabel: type === 'Other' ? customTypeLabel.trim() : undefined,
      date,
      durationMinutes: Math.round(Number(durationMinutes)),
      distanceKm: DISTANCE_APPLICABLE.includes(type)
        ? Number(convertDistanceToKm(Number(distanceInput || '0'), preferences.distanceUnit).toFixed(2))
        : 0,
      caloriesBurned: Math.round(Number(caloriesBurned || '0')),
      steps: STEPS_APPLICABLE.includes(type) ? Math.round(Number(steps || '0')) : 0,
      notes: notes.trim(),
    };

    if (existingActivity) {
      updateActivity(existingActivity.id, payload);
      clearEditingActivity();
      setCurrentPage('activities');
    } else {
      addActivity(payload);
      setSavedBanner(`Saved "${payload.name}" to your activity log.`);
      setName('');
      setNotes('');
      setTimeout(() => setSavedBanner(null), 4000);
    }
  };

  const handleCancel = () => {
    clearEditingActivity();
    setCurrentPage('activities');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            {existingActivity ? 'Edit Activity Record' : 'Record New Activity'}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {existingActivity
              ? 'Update details for this activity entry. All totals and charts recalculate automatically.'
              : 'Manually log daily movement, cardio, or custom training sessions.'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleCancel}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Activities</span>
        </button>
      </div>

      {savedBanner && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200"
        >
          <span className="flex items-center gap-2 font-medium">
            <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            {savedBanner}
          </span>
          <button
            type="button"
            onClick={() => setCurrentPage('activities')}
            className="text-xs font-semibold underline underline-offset-4 hover:text-emerald-950 dark:hover:text-white whitespace-nowrap"
          >
            View Activity Log
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="space-y-5">
          {/* Activity Type Selector */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Activity Type
            </label>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ACTIVITY_TYPES.map((actType) => {
                const selected = type === actType;
                return (
                  <button
                    key={actType}
                    type="button"
                    onClick={() => handleTypeChange(actType)}
                    className={`min-h-[40px] rounded-lg border px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                      selected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700/70'
                    }`}
                  >
                    {actType}
                  </button>
                );
              })}
            </div>
          </div>

          {type === 'Other' && (
            <div>
              <label
                htmlFor="custom-type-label"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Custom Activity Category
              </label>
              <input
                id="custom-type-label"
                type="text"
                value={customTypeLabel}
                onChange={(e) => setCustomTypeLabel(e.target.value)}
                placeholder="e.g., Rowing, Hiking, Pickleball"
                className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              {errors.customTypeLabel && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.customTypeLabel}</p>
              )}
            </div>
          )}

          {/* Activity Name & Date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="activity-name"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Activity Name
              </label>
              <input
                id="activity-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={`e.g., Morning ${type}`}
                className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.name}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="activity-date"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Date
              </label>
              <input
                id="activity-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              {errors.date && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.date}</p>
              )}
            </div>
          </div>

          {/* Numeric Metrics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="activity-duration"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Duration (min)
              </label>
              <input
                id="activity-duration"
                type="number"
                min={1}
                max={1440}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              {errors.durationMinutes && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.durationMinutes}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="activity-calories"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Calories (kcal)
              </label>
              <input
                id="activity-calories"
                type="number"
                min={0}
                max={15000}
                value={caloriesBurned}
                onChange={(e) => setCaloriesBurned(e.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              {errors.caloriesBurned && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.caloriesBurned}
                </p>
              )}
            </div>

            {DISTANCE_APPLICABLE.includes(type) && (
              <div>
                <label
                  htmlFor="activity-distance"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Distance ({preferences.distanceUnit})
                </label>
                <input
                  id="activity-distance"
                  type="number"
                  min={0}
                  step="0.1"
                  value={distanceInput}
                  onChange={(e) => setDistanceInput(e.target.value)}
                  className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                {errors.distance && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.distance}</p>
                )}
              </div>
            )}

            {STEPS_APPLICABLE.includes(type) && (
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="activity-steps"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    Steps
                  </label>
                  <button
                    type="button"
                    onClick={handleEstimateSteps}
                    className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800 dark:text-emerald-400"
                    title="Estimate steps from duration or distance"
                  >
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    Estimate
                  </button>
                </div>
                <input
                  id="activity-steps"
                  type="number"
                  min={0}
                  max={200000}
                  value={steps}
                  onChange={(e) => setSteps(e.target.value)}
                  className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                {errors.steps && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.steps}</p>
                )}
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label
              htmlFor="activity-notes"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Notes (optional)
            </label>
            <textarea
              id="activity-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Pace, route conditions, perceived effort, or personal reminders..."
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
            <button
              type="button"
              onClick={handleCancel}
              className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap shrink-0"
            >
              {existingActivity ? 'Save Changes' : 'Save Activity'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
