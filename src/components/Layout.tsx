import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  CalendarDays,
  Dumbbell,
  History,
  LayoutDashboard,
  Menu,
  Moon,
  Plus,
  PlusCircle,
  Settings,
  Sun,
  Target,
  X,
} from 'lucide-react';
import { useFitness } from '../context/FitnessContext';
import { PageId } from '../types/fitness';
import { formatReadableDate, getTodayDateString } from '../utils/dateUtils';

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  group: 'Overview' | 'Tracking' | 'Insights' | 'System';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Overview' },
  { id: 'activities', label: 'Activity Tracking', icon: Activity, group: 'Tracking' },
  { id: 'add-activity', label: 'Add Activity', icon: PlusCircle, group: 'Tracking' },
  { id: 'workouts', label: 'Workout Tracker', icon: Dumbbell, group: 'Tracking' },
  { id: 'goals', label: 'Goals & Challenges', icon: Target, group: 'Insights' },
  { id: 'analytics', label: 'Progress & Analytics', icon: BarChart3, group: 'Insights' },
  { id: 'calendar', label: 'Activity Calendar', icon: CalendarDays, group: 'Insights' },
  { id: 'history', label: 'Fitness History', icon: History, group: 'Insights' },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'System' },
];

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: 'Dashboard',
  activities: 'Activity Tracking',
  'add-activity': 'Add Activity',
  workouts: 'Workout Tracker',
  goals: 'Goals & Challenges',
  analytics: 'Progress & Analytics',
  calendar: 'Activity Calendar',
  history: 'Fitness History',
  settings: 'Settings',
};

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    currentPage,
    setCurrentPage,
    clearEditingActivity,
    editingActivityId,
    preferences,
    updatePreferences,
    hasSampleData,
    clearSampleData,
  } = useFitness();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavigate = (page: PageId) => {
    if (page !== 'add-activity') {
      clearEditingActivity();
    }
    setCurrentPage(page);
    setMobileMenuOpen(false);
  };

  const handleQuickAdd = () => {
    clearEditingActivity();
    setCurrentPage('add-activity');
    setMobileMenuOpen(false);
  };

  const toggleTheme = () => {
    updatePreferences({ theme: preferences.theme === 'dark' ? 'light' : 'dark' });
  };

  const groups: NavItem['group'][] = ['Overview', 'Tracking', 'Insights', 'System'];
  const activeTitle =
    currentPage === 'add-activity' && editingActivityId
      ? 'Edit Activity'
      : PAGE_TITLES[currentPage];

  const initials = preferences.displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'FT';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 ease-out dark:border-slate-800 dark:bg-slate-900 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Primary Sidebar Navigation"
      >
        {/* Brand Wordmark */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <Activity className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0">
              FitTrack Pro
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <div className="space-y-6">
            {groups.map((group) => {
              const items = NAV_ITEMS.filter((item) => item.group === group);
              return (
                <div key={group}>
                  <p className="mb-1.5 px-3 text-xs font-medium text-slate-400 dark:text-slate-500">
                    {group}
                  </p>
                  <ul className="space-y-1">
                    {items.map((item) => {
                      const Icon = item.icon;
                      const isActive = currentPage === item.id;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => handleNavigate(item.id)}
                            aria-current={isActive ? 'page' : undefined}
                            className={`flex min-h-[40px] w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                              isActive
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                            }`}
                          >
                            <Icon
                              className={`h-4 w-4 shrink-0 ${
                                isActive
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-slate-400 dark:text-slate-500'
                              }`}
                            />
                            <span className="truncate">{item.label}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </nav>

        {/* User Profile Footer */}
        <div className="border-t border-slate-200 p-4 dark:border-slate-800">
          <button
            type="button"
            onClick={() => handleNavigate('settings')}
            className="flex w-full items-center gap-3 rounded-lg p-1.5 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/80"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-xs font-semibold text-white dark:bg-slate-700">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                {preferences.displayName || 'Personal Profile'}
              </p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {preferences.distanceUnit} · {preferences.weightUnit}
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Top Bar (3-zone contract, single row, <= 64px height) */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-semibold text-slate-900 dark:text-slate-100 sm:text-xl">
                {activeTitle}
              </h1>
            </div>
          </div>

          <div className="hidden items-center gap-2 text-xs text-slate-500 dark:text-slate-400 md:flex">
            <span>Today</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatReadableDate(getTodayDateString())}</span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                preferences.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
              }
              title={preferences.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
            >
              {preferences.theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={handleQuickAdd}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Quick Add Activity</span>
            </button>
          </div>
        </header>

        {/* Sample Data Banner */}
        {hasSampleData && (
          <div className="border-b border-amber-200 bg-amber-50/80 px-4 py-2.5 dark:border-amber-900/60 dark:bg-amber-950/30 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <p className="text-amber-900 dark:text-amber-200">
                <span className="font-semibold">Sample Dataset Active:</span> Starter records are loaded so you can explore charts, calendar, and summaries. Entries marked <span className="font-medium">Sample</span> can be edited or removed anytime.
              </p>
              <button
                type="button"
                onClick={clearSampleData}
                className="font-medium text-amber-800 underline underline-offset-4 hover:text-amber-950 dark:text-amber-300 dark:hover:text-amber-100 whitespace-nowrap shrink-0"
              >
                Clear Sample Data
              </button>
            </div>
          </div>
        )}

        {/* Main Viewport */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
