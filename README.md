# FitTrack Pro — Smart Fitness Tracking Platform

FitTrack Pro is a responsive personal fitness tracking web application built with React, Vite, Tailwind CSS, Recharts, and Lucide React. It runs completely client-side with LocalStorage persistence—no external API keys or paid services required.

## Core Features

- **Dashboard**: Real-time summary of today's steps, calories burned, active duration, distance covered, daily goal progress indicators, a 7-day activity chart, and recent activities and workouts.
- **Activity Tracking & Add/Edit Activity**: Log Walking, Running, Cycling, Gym workouts, Yoga, Swimming, or custom activities with duration, distance, calories, steps, and notes. Includes search, category filtering, edit mode, and delete confirmation.
- **Workout Tracker**: Built-in start/pause/reset workout timer, structured session builder with dynamic exercises (sets, reps, weight), workout frequency metrics, and full session history.
- **Goals & Challenges**: Daily step, duration, calorie, and weekly workout targets with completion notifications, personal consistency challenges, and instant target editing.
- **Progress & Analytics**: Interactive Recharts visualizations for daily steps, calories burned over time, weekly workout duration, distance covered, activity frequency, and workout distribution across 7-day, 30-day, and all-time windows.
- **Activity Calendar**: Month-by-month interactive calendar highlighting active days and workouts with a date-level detail inspector.
- **Fitness History**: Unified activity and workout ledger with sorting, filtering, weekly/monthly summary cards, and quick edit/delete actions.
- **Personal Settings**: Unit switching (`km`/`mi` and `kg`/`lbs`), light/dark theme toggle, display name, CSV & JSON export, sample dataset controls, and full data reset.

## Sample Dataset

First-time visitors receive a preloaded 14-day sample dataset (`src/data/sampleData.ts`) clearly labeled as **Sample** across views, with a one-click **Clear Sample Data** action in the top banner and Settings page.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server on port 3000:
   ```bash
   npm run dev
   ```
3. Type-check and build for production:
   ```bash
   npm run lint
   npm run build
   ```

## GitHub Deployment

1. Initialize a Git repository and push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: FitTrack Pro"
   git branch -M main
   git remote add origin https://github.com/<your-username>/fittrack-pro.git
   git push -u origin main
   ```

## Vercel Deployment

FitTrack Pro is ready for zero-config deployment on Vercel as a Vite SPA:

1. Import your GitHub repository in the [Vercel Dashboard](https://vercel.com/new).
2. Confirm the build settings:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Click **Deploy**. No environment variables are required.
