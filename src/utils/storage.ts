// Secure local storage utilities for diabetes app
import type { AppState } from '../context/AppContext';

const STORAGE_KEY = 'diabetes-manager-data';

// Generate a unique key per browser/device if not provided
const getOrCreateEncryptionKey = (): string => {
  if (process.env.REACT_APP_ENCRYPTION_KEY) {
    return process.env.REACT_APP_ENCRYPTION_KEY;
  }

  // Check if we already have a device-specific key
  const DEVICE_KEY = 'diabetes-manager-device-key';
  let deviceKey = localStorage.getItem(DEVICE_KEY);

  if (!deviceKey) {
    // Generate a random key for this device
    const array = new Uint8Array(32);
    if (typeof window !== 'undefined' && window.crypto) {
      window.crypto.getRandomValues(array);
      deviceKey = Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
      localStorage.setItem(DEVICE_KEY, deviceKey);
    } else {
      // Fallback for test environments - data won't be encrypted
      deviceKey = 'test-environment-key';
    }
  }

  return deviceKey;
};

const SECRET = getOrCreateEncryptionKey();

const isWebCryptoAvailable = () =>
  typeof window !== 'undefined' &&
  !!window.crypto &&
  !!window.crypto.subtle;

// Helpers
function strToBytes(s: string): Uint8Array {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(s);
  }
  return new Uint8Array(Buffer.from(s, 'utf-8'));
}

function bytesToStr(bytes: Uint8Array): string {
  if (typeof TextDecoder !== 'undefined') {
    return new TextDecoder().decode(bytes);
  }
  return Buffer.from(bytes).toString('utf-8');
}

async function deriveKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    strToBytes(passphrase),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );
  return window.crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', iterations: 310000, salt },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

function toB64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let binary = '';
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary);
}

function fromB64(b64: string): Uint8Array {
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(b64, 'base64'));
  }
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function encrypt(data: string, passphrase: string): Promise<string> {
  if (!isWebCryptoAvailable()) {
    // Fallback for non-browser (e.g., Jest) environments
    return toB64(strToBytes(data));
  }
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const key = await deriveKey(passphrase, salt);
  const ciphertext = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    strToBytes(data)
  );
  const payload = {
    v: 1,
    iv: toB64(iv),
    s: toB64(salt),
    ct: toB64(new Uint8Array(ciphertext)),
  };
  return JSON.stringify(payload);
}

async function decrypt(payload: string, passphrase: string): Promise<string> {
  if (!isWebCryptoAvailable()) {
    // Fallback for non-browser (e.g., Jest) environments
    try {
      return bytesToStr(fromB64(payload));
    } catch {
      return '';
    }
  }
  try {
    const parsed = JSON.parse(payload) as { v: number; iv: string; s: string; ct: string };
    const iv = fromB64(parsed.iv);
    const salt = fromB64(parsed.s);
    const ct = fromB64(parsed.ct);
    const key = await deriveKey(passphrase, salt);
    const plainBuf = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
    return bytesToStr(new Uint8Array(plainBuf));
  } catch {
    return '';
  }
}

export const saveToStorage = async (data: AppState): Promise<void> => {
  const dataString = JSON.stringify(data);
  const encrypted = await encrypt(dataString, SECRET);
  localStorage.setItem(STORAGE_KEY, encrypted);
};

export const loadFromStorage = async (): Promise<AppState | null> => {
  const blob = localStorage.getItem(STORAGE_KEY);
  if (!blob) return null;
  const dataString = await decrypt(blob, SECRET);
  if (!dataString) return null;
  try {
    return JSON.parse(dataString) as AppState;
  } catch {
    return null;
  }
};

export const clearStorage = async (): Promise<void> => {
  localStorage.removeItem(STORAGE_KEY);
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
