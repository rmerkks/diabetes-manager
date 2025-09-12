// Secure local storage utilities for diabetes app
import { AppState } from '../context/AppContext';

const STORAGE_KEY = 'diabetes-manager-data';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const ENCRYPTION_KEY = 'diabetes-app-secure-key-2024'; // In production, use environment variable

// Simple encryption for local storage (for demo purposes)
// In production, use proper encryption libraries like crypto-js
function encryptData(data: string): string {
  // This is a basic example - use proper encryption in production
  return btoa(data);
}

function decryptData(encryptedData: string): string {
  try {
    return atob(encryptedData);
  } catch {
    return '';
  }
}

export const saveToStorage = (data: AppState): void => {
  try {
    const dataString = JSON.stringify(data);
    const encryptedData = encryptData(dataString);
    localStorage.setItem(STORAGE_KEY, encryptedData);
  } catch (error) {
    console.error('Failed to save data to storage:', error);
  }
};

export const loadFromStorage = (): AppState | null => {
  try {
    const encryptedData = localStorage.getItem(STORAGE_KEY);
    if (!encryptedData) return null;
    
    const dataString = decryptData(encryptedData);
    return JSON.parse(dataString);
  } catch (error) {
    console.error('Failed to load data from storage:', error);
    return null;
  }
};

export const clearStorage = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear storage:', error);
  }
};

// Data validation
export const validateStoredData = (data: any): data is AppState => {
  return (
    data &&
    typeof data === 'object' &&
    Array.isArray(data.bloodGlucoseReadings) &&
    Array.isArray(data.medications) &&
    Array.isArray(data.medicationLogs) &&
    Array.isArray(data.foodEntries) &&
    Array.isArray(data.exerciseEntries) &&
    Array.isArray(data.reminders)
  );
};
