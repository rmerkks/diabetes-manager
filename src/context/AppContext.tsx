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
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'ADD_GLUCOSE_READING'; payload: BloodGlucoseReading }
  | { type: 'UPDATE_GLUCOSE_READING'; payload: BloodGlucoseReading }
  | { type: 'DELETE_GLUCOSE_READING'; payload: string }
  | { type: 'ADD_MEDICATION'; payload: Medication }
  | { type: 'UPDATE_MEDICATION'; payload: Medication }
  | { type: 'DELETE_MEDICATION'; payload: string }
  | { type: 'ADD_MEDICATION_LOG'; payload: MedicationLog }
  | { type: 'ADD_FOOD_ENTRY'; payload: FoodEntry }
  | { type: 'UPDATE_FOOD_ENTRY'; payload: FoodEntry }
  | { type: 'DELETE_FOOD_ENTRY'; payload: string }
  | { type: 'ADD_EXERCISE_ENTRY'; payload: ExerciseEntry }
  | { type: 'UPDATE_EXERCISE_ENTRY'; payload: ExerciseEntry }
  | { type: 'DELETE_EXERCISE_ENTRY'; payload: string }
  | { type: 'ADD_REMINDER'; payload: Reminder }
  | { type: 'UPDATE_REMINDER'; payload: Reminder }
  | { type: 'DELETE_REMINDER'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'HYDRATE'; payload: AppState };

// Initial state; storage hydration handled asynchronously
const initialState: AppState = {
  user: null,
  bloodGlucoseReadings: [],
  medications: [],
  medicationLogs: [],
  foodEntries: [],
  exerciseEntries: [],
  reminders: [],
  isLoading: true,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'HYDRATE':
      return { ...action.payload };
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

    case 'UPDATE_FOOD_ENTRY':
      return {
        ...state,
        foodEntries: state.foodEntries.map(entry =>
          entry.id === action.payload.id ? action.payload : entry
        ),
      };

    case 'DELETE_FOOD_ENTRY':
      return {
        ...state,
        foodEntries: state.foodEntries.filter(entry => entry.id !== action.payload),
      };

    case 'ADD_EXERCISE_ENTRY':
      return { ...state, exerciseEntries: [...state.exerciseEntries, action.payload] };

    case 'UPDATE_EXERCISE_ENTRY':
      return {
        ...state,
        exerciseEntries: state.exerciseEntries.map(entry =>
          entry.id === action.payload.id ? action.payload : entry
        ),
      };

    case 'DELETE_EXERCISE_ENTRY':
      return {
        ...state,
        exerciseEntries: state.exerciseEntries.filter(entry => entry.id !== action.payload),
      };
    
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

// Debounce helper
function debounce<T extends (...args: any[]) => void>(func: T, wait: number): T {
  let timeout: NodeJS.Timeout;
  return ((...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  }) as T;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Hydrate from storage on mount
  useEffect(() => {
    (async () => {
      try {
        const stored = await loadFromStorage();
        if (stored && validateStoredData(stored)) {
          dispatch({ type: 'HYDRATE', payload: { ...stored, isLoading: false } });
        } else {
          dispatch({ type: 'SET_LOADING', payload: false });
        }
      } catch {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    })();
  }, []);

  // Debounced save to storage function
  const debouncedSave = React.useMemo(
    () => debounce(async (stateToSave: AppState) => {
      if (stateToSave.user) {
        try {
          await saveToStorage(stateToSave);
        } catch (e) {
          // eslint-disable-next-line no-console
          console.error('Failed saving state:', e);
        }
      }
    }, 1000), // 1 second debounce
    []
  );

  // Save to storage whenever state changes (when user exists)
  useEffect(() => {
    debouncedSave(state);
  }, [state, debouncedSave]);

  // Handle data deletion
  const handleDeleteAllData = () => {
    (async () => {
      try {
        await clearStorage();
      } catch {
        // ignore
      }
      dispatch({ type: 'SET_USER', payload: null });
    })();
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
