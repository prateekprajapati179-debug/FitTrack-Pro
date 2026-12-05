export type ActivityType =
  | 'Walking'
  | 'Running'
  | 'Cycling'
  | 'Gym workout'
  | 'Yoga'
  | 'Swimming'
  | 'Other';

export const ACTIVITY_TYPES: ActivityType[] = [
  'Walking',
  'Running',
  'Cycling',
  'Gym workout',
  'Yoga',
  'Swimming',
  'Other',
];

export const WORKOUT_TYPES: string[] = [
  'Strength Training',
  'HIIT',
  'Upper Body',
  'Lower Body',
  'Full Body',
  'Core & Mobility',
  'Cardio Conditioning',
  'Custom',
];

export interface ActivityRecord {
  id: string;
  name: string;
  type: ActivityType;
  customTypeLabel?: string;
  date: string; // YYYY-MM-DD (local date)
  durationMinutes: number;
  distanceKm: number; // Stored canonically in km
  caloriesBurned: number;
  steps: number;
  notes: string;
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  weightKg: number; // Stored canonically in kg
}

export interface WorkoutSession {
  id: string;
  title: string;
  workoutType: string;
  date: string; // YYYY-MM-DD (local date)
  durationMinutes: number;
  caloriesBurned: number;
  exercises: WorkoutExercise[];
  notes: string;
  isSample?: boolean;
  createdAt: string;
}

export interface FitnessGoals {
  dailyStepGoal: number;
  weeklyWorkoutGoal: number;
  dailyDurationGoalMinutes: number;
  dailyCalorieGoal: number;
}

export interface UserPreferences {
  displayName: string;
  distanceUnit: 'km' | 'mi';
  weightUnit: 'kg' | 'lbs';
  theme: 'light' | 'dark';
}

export type PageId =
  | 'dashboard'
  | 'activities'
  | 'add-activity'
  | 'workouts'
  | 'goals'
  | 'analytics'
  | 'calendar'
  | 'history'
  | 'settings';
