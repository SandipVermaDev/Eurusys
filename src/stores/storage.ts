/**
 * @fileoverview LocalStorage persistence utilities
 */

const STORAGE_KEYS = {
    BLUEPRINTS: 'contract-platform-blueprints',
    CONTRACTS: 'contract-platform-contracts',
} as const;

/** Loads data from localStorage */
export function loadFromStorage<T>(key: string, defaultValue: T): T {
    try {
        const stored = localStorage.getItem(key);
        if (stored) {
            return JSON.parse(stored) as T;
        }
    } catch (error) {
        // Silent fail in production - localStorage errors are non-critical
        if (import.meta.env.DEV) {
            console.error(`Failed to load ${key} from localStorage:`, error);
        }
    }
    return defaultValue;
}

/** Saves data to localStorage */
export function saveToStorage<T>(key: string, data: T): void {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
        // Silent fail in production - localStorage errors are non-critical
        if (import.meta.env.DEV) {
            console.error(`Failed to save ${key} to localStorage:`, error);
        }
    }
}

export { STORAGE_KEYS };
