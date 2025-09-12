import React, { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import { User, BloodGlucoseReading, Medication, MedicationLog, FoodEntry, ExerciseEntry, Reminder } from '../types';
import { saveToStorage, loadFromStorage, clearStorage, validateStoredData } from '../utils/storage';

export interface AppState {
  user: User | null;
  bloodGlucoseReadings: BloodGlucoseReading[];
  medications: Medication[];
  medicationLogs: MedicationLog[];
  foodEntries: FoodEntry[];
  exerciseEntries: ExerciseEntry[];
  reminders: Reminder[];
  isLoading: boolean;
}

type AppAction =
  | { type: 'SET_USER'; payload: User }
  | { type: 'ADD_GLUCOSE_READING'; payload: BloodGlucoseReading }
  | { type: 'UPDATE_GLUCOSE_READING'; payload: BloodGlucoseReading }
  | { type: 'DELETE_GLUCOSE_READING'; payload: string }
  | { type: 'ADD_MEDICATION'; payload: Medication }
  | { type: 'UPDATE_MEDICATION'; payload: Medication }
  | { type: 'DELETE_MEDICATION'; payload: string }
  | { type: 'ADD_MEDICATION_LOG'; payload: MedicationLog }
  | { type: 'ADD_FOOD_ENTRY'; payload: FoodEntry }
  | { type: 'ADD_EXERCISE_ENTRY'; payload: ExerciseEntry }
  | { type: 'ADD_REMINDER'; payload: Reminder }
  | { type: 'UPDATE_REMINDER'; payload: Reminder }
  | { type: 'DELETE_REMINDER'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean };

// Load initial state from storage or use defaults
const getInitialState = (): AppState => {
  const storedData = loadFromStorage();
  if (storedData && validateStoredData(storedData)) {
    return {
      ...storedData,
      isLoading: false,
    };
  }
  
  return {
    user: null,
    bloodGlucoseReadings: [],
    medications: [],
    medicationLogs: [],
    foodEntries: [],
    exerciseEntries: [],
    reminders: [],
    isLoading: false,
  };
};

const initialState: AppState = getInitialState();

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload };
    
    case 'ADD_GLUCOSE_READING':
      return { ...state, bloodGlucoseReadings: [...state.bloodGlucoseReadings, action.payload] };
    
    case 'UPDATE_GLUCOSE_READING':
      return {
        ...state,
        bloodGlucoseReadings: state.bloodGlucoseReadings.map(reading =>
          reading.id === action.payload.id ? action.payload : reading
        ),
      };
    
    case 'DELETE_GLUCOSE_READING':
      return {
        ...state,
        bloodGlucoseReadings: state.bloodGlucoseReadings.filter(reading => reading.id !== action.payload),
      };
    
    case 'ADD_MEDICATION':
      return { ...state, medications: [...state.medications, action.payload] };
    
    case 'UPDATE_MEDICATION':
      return {
        ...state,
        medications: state.medications.map(medication =>
          medication.id === action.payload.id ? action.payload : medication
        ),
      };
    
    case 'DELETE_MEDICATION':
      return {
        ...state,
        medications: state.medications.filter(medication => medication.id !== action.payload),
      };
    
    case 'ADD_MEDICATION_LOG':
      return { ...state, medicationLogs: [...state.medicationLogs, action.payload] };
    
    case 'ADD_FOOD_ENTRY':
      return { ...state, foodEntries: [...state.foodEntries, action.payload] };
    
    case 'ADD_EXERCISE_ENTRY':
      return { ...state, exerciseEntries: [...state.exerciseEntries, action.payload] };
    
    case 'ADD_REMINDER':
      return { ...state, reminders: [...state.reminders, action.payload] };
    
    case 'UPDATE_REMINDER':
      return {
        ...state,
        reminders: state.reminders.map(reminder =>
          reminder.id === action.payload.id ? action.payload : reminder
        ),
      };
    
    case 'DELETE_REMINDER':
      return {
        ...state,
        reminders: state.reminders.filter(reminder => reminder.id !== action.payload),
      };
    
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  handleDeleteAllData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Save to storage whenever state changes
  useEffect(() => {
    if (state.user) { // Only save if user is set up
      saveToStorage(state);
    }
  }, [state]);

  // Handle data deletion
  const handleDeleteAllData = () => {
    clearStorage();
    dispatch({ type: 'SET_USER', payload: null as any });
  };

  return (
    <AppContext.Provider value={{ state, dispatch, handleDeleteAllData }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
