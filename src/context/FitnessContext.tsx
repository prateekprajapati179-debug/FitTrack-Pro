import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  createSampleActivities,
  createSampleWorkouts,
  DEFAULT_GOALS,
  DEFAULT_PREFERENCES,
} from '../data/sampleData';
import {
  ActivityRecord,
  FitnessGoals,
  PageId,
  UserPreferences,
  WorkoutSession,
} from '../types/fitness';
import { getTodayDateString, isDateInCurrentWeek } from '../utils/dateUtils';

const STORAGE_KEYS = {
  activities: 'fittrack_pro_activities_v1',
  workouts: 'fittrack_pro_workouts_v1',
  goals: 'fittrack_pro_goals_v1',
  preferences: 'fittrack_pro_preferences_v1',
  initialized: 'fittrack_pro_initialized_v1',
};

function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface FitnessContextValue {
  activities: ActivityRecord[];
  workouts: WorkoutSession[];
  goals: FitnessGoals;
  preferences: UserPreferences;
  currentPage: PageId;
  editingActivityId: string | null;
  hasSampleData: boolean;
  setCurrentPage: (page: PageId) => void;
  startEditActivity: (id: string) => void;
  clearEditingActivity: () => void;
  addActivity: (input: Omit<ActivityRecord, 'id' | 'createdAt' | 'updatedAt'>) => ActivityRecord;
  updateActivity: (id: string, input: Omit<ActivityRecord, 'id' | 'createdAt' | 'updatedAt'>) => void;
  deleteActivity: (id: string) => void;
  addWorkout: (input: Omit<WorkoutSession, 'id' | 'createdAt'>) => WorkoutSession;
  deleteWorkout: (id: string) => void;
  updateGoals: (nextGoals: FitnessGoals) => void;
  resetGoals: () => void;
  updatePreferences: (partial: Partial<UserPreferences>) => void;
  clearSampleData: () => void;
  restoreSampleData: () => void;
  resetAllData: () => void;
  exportAllDataJson: () => string;
  exportActivitiesCsv: () => string;
  todaySummary: {
    steps: number;
    calories: number;
    durationMinutes: number;
    distanceKm: number;
    activityCount: number;
    workoutCount: number;
  };
  weeklySummary: {
    workoutCount: number;
    activityCount: number;
    totalDurationMinutes: number;
    totalCalories: number;
    totalDistanceKm: number;
    totalSteps: number;
  };
}

const FitnessContext = createContext<FitnessContextValue | null>(null);

export function FitnessProvider({ children }: { children: React.ReactNode }) {
  const [activities, setActivities] = useState<ActivityRecord[]>(() => {
    const isInit = localStorage.getItem(STORAGE_KEYS.initialized);
    if (!isInit) {
      return createSampleActivities();
    }
    return safeReadStorage<ActivityRecord[]>(STORAGE_KEYS.activities, []);
  });

  const [workouts, setWorkouts] = useState<WorkoutSession[]>(() => {
    const isInit = localStorage.getItem(STORAGE_KEYS.initialized);
    if (!isInit) {
      return createSampleWorkouts();
    }
    return safeReadStorage<WorkoutSession[]>(STORAGE_KEYS.workouts, []);
  });

  const [goals, setGoals] = useState<FitnessGoals>(() =>
    safeReadStorage<FitnessGoals>(STORAGE_KEYS.goals, DEFAULT_GOALS)
  );

  const [preferences, setPreferences] = useState<UserPreferences>(() =>
    safeReadStorage<UserPreferences>(STORAGE_KEYS.preferences, DEFAULT_PREFERENCES)
  );

  const [currentPage, setCurrentPage] = useState<PageId>('dashboard');
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);

  // Mark initialized once loaded
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.initialized, 'true');
    } catch {
      // Ignore storage quota issues
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(activities));
    } catch {
      // Ignore storage errors
    }
  }, [activities]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.workouts, JSON.stringify(workouts));
    } catch {
      // Ignore storage errors
    }
  }, [workouts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.goals, JSON.stringify(goals));
    } catch {
      // Ignore storage errors
    }
  }, [goals]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.preferences, JSON.stringify(preferences));
    } catch {
      // Ignore storage errors
    }
    const root = document.documentElement;
    if (preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [preferences]);

  const hasSampleData = useMemo(
    () => activities.some((a) => a.isSample) || workouts.some((w) => w.isSample),
    [activities, workouts]
  );

  const todaySummary = useMemo(() => {
    const today = getTodayDateString();
    const todayActs = activities.filter((a) => a.date === today);
    const todayWks = workouts.filter((w) => w.date === today);

    const steps = todayActs.reduce((sum, a) => sum + (a.steps || 0), 0);
    const calories =
      todayActs.reduce((sum, a) => sum + (a.caloriesBurned || 0), 0) +
      todayWks.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0);
    const durationMinutes =
      todayActs.reduce((sum, a) => sum + (a.durationMinutes || 0), 0) +
      todayWks.reduce((sum, w) => sum + (w.durationMinutes || 0), 0);
    const distanceKm = todayActs.reduce((sum, a) => sum + (a.distanceKm || 0), 0);

    return {
      steps,
      calories,
      durationMinutes,
      distanceKm,
      activityCount: todayActs.length,
      workoutCount: todayWks.length,
    };
  }, [activities, workouts]);

  const weeklySummary = useMemo(() => {
    const weekActs = activities.filter((a) => isDateInCurrentWeek(a.date));
    const weekWks = workouts.filter((w) => isDateInCurrentWeek(w.date));

    const totalDurationMinutes =
      weekActs.reduce((sum, a) => sum + (a.durationMinutes || 0), 0) +
      weekWks.reduce((sum, w) => sum + (w.durationMinutes || 0), 0);
    const totalCalories =
      weekActs.reduce((sum, a) => sum + (a.caloriesBurned || 0), 0) +
      weekWks.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0);
    const totalDistanceKm = weekActs.reduce((sum, a) => sum + (a.distanceKm || 0), 0);
    const totalSteps = weekActs.reduce((sum, a) => sum + (a.steps || 0), 0);

    return {
      workoutCount: weekWks.length,
      activityCount: weekActs.length,
      totalDurationMinutes,
      totalCalories,
      totalDistanceKm,
      totalSteps,
    };
  }, [activities, workouts]);

  const addActivity = (input: Omit<ActivityRecord, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const record: ActivityRecord = {
      ...input,
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      isSample: false,
      createdAt: now,
      updatedAt: now,
    };
    setActivities((prev) => [record, ...prev]);
    return record;
  };

  const updateActivity = (
    id: string,
    input: Omit<ActivityRecord, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    const now = new Date().toISOString();
    setActivities((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              ...input,
              isSample: false,
              updatedAt: now,
            }
          : a
      )
    );
  };

  const deleteActivity = (id: string) => {
    setActivities((prev) => prev.filter((a) => a.id !== id));
    if (editingActivityId === id) {
      setEditingActivityId(null);
    }
  };

  const startEditActivity = (id: string) => {
    setEditingActivityId(id);
    setCurrentPage('add-activity');
  };

  const clearEditingActivity = () => {
    setEditingActivityId(null);
  };

  const addWorkout = (input: Omit<WorkoutSession, 'id' | 'createdAt'>) => {
    const now = new Date().toISOString();
    const session: WorkoutSession = {
      ...input,
      id: `wk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      isSample: false,
      createdAt: now,
    };
    setWorkouts((prev) => [session, ...prev]);
    return session;
  };

  const deleteWorkout = (id: string) => {
    setWorkouts((prev) => prev.filter((w) => w.id !== id));
  };

  const updateGoals = (nextGoals: FitnessGoals) => {
    setGoals(nextGoals);
  };

  const resetGoals = () => {
    setGoals(DEFAULT_GOALS);
  };

  const updatePreferences = (partial: Partial<UserPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...partial }));
  };

  const clearSampleData = () => {
    setActivities((prev) => prev.filter((a) => !a.isSample));
    setWorkouts((prev) => prev.filter((w) => !w.isSample));
  };

  const restoreSampleData = () => {
    const sampleActs = createSampleActivities();
    const sampleWks = createSampleWorkouts();
    setActivities((prev) => {
      const userOnly = prev.filter((a) => !a.isSample);
      return [...userOnly, ...sampleActs];
    });
    setWorkouts((prev) => {
      const userOnly = prev.filter((w) => !w.isSample);
      return [...userOnly, ...sampleWks];
    });
  };

  const resetAllData = () => {
    setActivities([]);
    setWorkouts([]);
    setGoals(DEFAULT_GOALS);
    setPreferences(DEFAULT_PREFERENCES);
    setEditingActivityId(null);
    try {
      localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEYS.workouts, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEYS.goals, JSON.stringify(DEFAULT_GOALS));
      localStorage.setItem(STORAGE_KEYS.preferences, JSON.stringify(DEFAULT_PREFERENCES));
      localStorage.setItem(STORAGE_KEYS.initialized, 'true');
    } catch {
      // Ignore storage errors
    }
  };

  const exportAllDataJson = () => {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: 'FitTrack Pro',
        preferences,
        goals,
        activities,
        workouts,
      },
      null,
      2
    );
  };

  const exportActivitiesCsv = () => {
    const headers = [
      'ID',
      'Date',
      'Name',
      'Type',
      'Duration (min)',
      'Distance (km)',
      'Calories (kcal)',
      'Steps',
      'Notes',
      'Sample Data',
    ];
    const escapeCsv = (val: string | number | boolean | undefined) => {
      const str = String(val ?? '');
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };
    const rows = activities.map((a) =>
      [
        a.id,
        a.date,
        a.name,
        a.type === 'Other' && a.customTypeLabel ? `Other (${a.customTypeLabel})` : a.type,
        a.durationMinutes,
        a.distanceKm,
        a.caloriesBurned,
        a.steps,
        a.notes,
        Boolean(a.isSample),
      ]
        .map(escapeCsv)
        .join(',')
    );
    return [headers.join(','), ...rows].join('\n');
  };

  return (
    <FitnessContext.Provider
      value={{
        activities,
        workouts,
        goals,
        preferences,
        currentPage,
        editingActivityId,
        hasSampleData,
        setCurrentPage,
        startEditActivity,
        clearEditingActivity,
        addActivity,
        updateActivity,
        deleteActivity,
        addWorkout,
        deleteWorkout,
        updateGoals,
        resetGoals,
        updatePreferences,
        clearSampleData,
        restoreSampleData,
        resetAllData,
        exportAllDataJson,
        exportActivitiesCsv,
        todaySummary,
        weeklySummary,
      }}
    >
      {children}
    </FitnessContext.Provider>
  );
}

export function useFitness() {
  const ctx = useContext(FitnessContext);
  if (!ctx) {
    throw new Error('useFitness must be used within a FitnessProvider');
  }
  return ctx;
}
