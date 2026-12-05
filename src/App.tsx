import React from 'react';
import { Layout } from './components/Layout';
import { FitnessProvider, useFitness } from './context/FitnessContext';
import { ActivitiesPage } from './pages/ActivitiesPage';
import { AddActivityPage } from './pages/AddActivityPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { CalendarPage } from './pages/CalendarPage';
import { DashboardPage } from './pages/DashboardPage';
import { GoalsPage } from './pages/GoalsPage';
import { HistoryPage } from './pages/HistoryPage';
import { SettingsPage } from './pages/SettingsPage';
import { WorkoutsPage } from './pages/WorkoutsPage';

function PageRouter() {
  const { currentPage } = useFitness();

  switch (currentPage) {
    case 'dashboard':
      return <DashboardPage />;
    case 'activities':
      return <ActivitiesPage />;
    case 'add-activity':
      return <AddActivityPage />;
    case 'workouts':
      return <WorkoutsPage />;
    case 'goals':
      return <GoalsPage />;
    case 'analytics':
      return <AnalyticsPage />;
    case 'calendar':
      return <CalendarPage />;
    case 'history':
      return <HistoryPage />;
    case 'settings':
      return <SettingsPage />;
    default:
      return <DashboardPage />;
  }
}

export default function App() {
  return (
    <FitnessProvider>
      <Layout>
        <PageRouter />
      </Layout>
    </FitnessProvider>
  );
}
