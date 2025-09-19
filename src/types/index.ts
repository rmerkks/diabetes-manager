export interface User {
  id: string;
  name: string;
  email: string;
  diabetesType: 'type1' | 'type2';
  diagnosisDate: string;
  targetGlucoseRange: {
    min: number;
    max: number;
  };
  createdAt: string;
}

export interface BloodGlucoseReading {
  id: string;
  userId: string;
  value: number; // mg/dL
  timestamp: string;
  mealType?: 'before_breakfast' | 'after_breakfast' | 'before_lunch' | 'after_lunch' | 'before_dinner' | 'after_dinner' | 'bedtime' | 'other';
  notes?: string;
}

export interface Medication {
  id: string;
  userId: string;
  name: string;
  type: 'insulin' | 'oral' | 'other';
  dosage: string;
  frequency: string;
  instructions?: string;
  isActive: boolean;
}

export interface MedicationLog {
  id: string;
  userId: string;
  medicationId: string;
  timestamp: string;
  dosage: string;
  notes?: string;
}

export interface FoodEntry {
  id: string;
  userId: string;
  name: string;
  carbs: number; // grams
  calories: number;
  protein: number; // grams
  fat: number; // grams
  fiber: number; // grams
  timestamp: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  quantity: number;
  unit: string;
}

export interface ExerciseEntry {
  id: string;
  userId: string;
  type: string;
  duration: number; // minutes
  intensity: 'low' | 'moderate' | 'high';
  caloriesBurned?: number;
  timestamp: string;
  notes?: string;
}

export interface Reminder {
  id: string;
  userId: string;
  type: 'medication' | 'glucose_test' | 'exercise' | 'meal';
  title: string;
  description: string;
  time: string; // HH:MM format
  days: number[]; // 0-6 (Sunday-Saturday)
  isActive: boolean;
  medicationId?: string; // for medication reminders
}

export interface DashboardStats {
  averageGlucose: number;
  glucoseReadingsToday: number;
  medicationsTakenToday: number;
  totalMedicationsToday: number;
  carbsToday: number;
  exerciseMinutesToday: number;
  lastGlucoseReading?: BloodGlucoseReading;
  glucoseTrend: 'up' | 'down' | 'stable';
}

