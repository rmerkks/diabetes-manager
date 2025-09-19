# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Diabetes Manager application built with React, TypeScript, and Material-UI. It's a Progressive Web App for tracking blood glucose levels, medications, food intake, and exercise for people with diabetes.

## Commands

### Development
- `npm start` - Start development server on http://localhost:3000
- `npm run build` - Build for production (outputs to `build/` directory)
- `npm test` - Run tests in interactive watch mode

### Testing
- Run single test: `npm test -- --testNamePattern="<test-name>"`
- Run with coverage: `npm test -- --coverage --watchAll=false`

## Architecture

### State Management
The app uses React Context API with useReducer pattern for global state management (`src/context/AppContext.tsx`). All data is persisted to localStorage through the storage utility (`src/utils/storage.ts`).

Key state includes:
- User profile and diabetes type
- Blood glucose readings
- Medications and medication logs
- Food and exercise entries
- Reminders

### Type System
All TypeScript types are centralized in `src/types/index.ts`, including:
- User, BloodGlucoseReading, Medication, MedicationLog
- FoodEntry, ExerciseEntry, Reminder
- DashboardStats

### Component Structure
Components are organized by feature in `src/components/`:
- `Dashboard/` - Main dashboard with charts and statistics
- `Glucose/` - Blood glucose tracking
- `Food/` - Food entry and carb tracking
- `Exercise/` - Exercise logging
- `Settings/` - User preferences and data management
- `Layout/` - Main app layout with navigation
- `UserSetup/` - Initial user onboarding

### Deployment
The app is configured for Vercel deployment with security headers defined in `vercel.json`. The build outputs to the `build/` directory.

### Key Dependencies
- React 19 with TypeScript
- Material-UI (MUI) v7 for UI components
- Recharts for data visualization
- date-fns for date handling