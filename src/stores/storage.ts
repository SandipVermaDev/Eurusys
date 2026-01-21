/**
 * localStorage persistence utilities for Zustand stores
 */

const STORAGE_KEYS = {
    BLUEPRINTS: 'contract-platform-blueprints',
    CONTRACTS: 'contract-platform-contracts',
} as const;

/**
 * Load data from localStorage
 */
export function loadFromStorage<T>(key: string, defaultValue: T): T {
    try {
        const stored = localStorage.getItem(key);
        if (stored) {
            return JSON.parse(stored) as T;
        }
    } catch (error) {
        console.error(`Failed to load ${key} from localStorage:`, error);
    }
    return defaultValue;
}

/**
 * Save data to localStorage
 */
export function saveToStorage<T>(key: string, data: T): void {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
        console.error(`Failed to save ${key} to localStorage:`, error);
    }
}

/**
 * Create a Zustand storage persister
 */
export function createStoragePersister<T>(key: string) {
    return {
        load: (defaultValue: T) => loadFromStorage(key, defaultValue),
        save: (data: T) => saveToStorage(key, data),
    };
}

export { STORAGE_KEYS };
