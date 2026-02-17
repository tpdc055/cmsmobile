/**
 * Mobile Storage Utility for Offline Data Caching
 * Used by field officers to access case data without internet
 *
 * NOTE: This uses Capacitor Preferences API in mobile app, falls back to localStorage in browser
 */

// Helper to check if Capacitor is available
function isCapacitorAvailable(): boolean {
  return typeof window !== 'undefined' && (window as any).Capacitor !== undefined;
}

// Helper to get Preferences API safely
async function getPreferences() {
  if (!isCapacitorAvailable()) {
    return null;
  }
  try {
    const { Preferences } = await import('@capacitor/preferences');
    return Preferences;
  } catch (error) {
    return null;
  }
}

// Storage keys
const STORAGE_KEYS = {
  CASES: 'offline_cases',
  CASE_DETAILS: 'offline_case_details_',
  DOCUMENTS: 'offline_documents_',
  TASKS: 'offline_tasks',
  EVENTS: 'offline_events',
  LAND_PARCELS: 'offline_land_parcels',
  LAST_SYNC: 'last_sync_timestamp',
  USER_ROLE: 'user_role',
  USER_PERMISSIONS: 'user_permissions'
};

/**
 * Save data to offline storage
 */
export async function saveToStorage(key: string, data: any): Promise<void> {
  try {
    const Preferences = await getPreferences();
    if (Preferences) {
      await Preferences.set({
        key,
        value: JSON.stringify(data)
      });
    } else {
      // Fallback to localStorage for web
      if (typeof window !== 'undefined') {
        localStorage.setItem(key, JSON.stringify(data));
      }
    }
  } catch (error) {
    console.error('Error saving to storage:', error);
  }
}

/**
 * Get data from offline storage
 */
export async function getFromStorage<T>(key: string): Promise<T | null> {
  try {
    const Preferences = await getPreferences();
    if (Preferences) {
      const { value } = await Preferences.get({ key });
      return value ? JSON.parse(value) : null;
    } else {
      // Fallback to localStorage for web
      if (typeof window !== 'undefined') {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : null;
      }
      return null;
    }
  } catch (error) {
    console.error('Error reading from storage:', error);
    return null;
  }
}

/**
 * Remove data from storage
 */
export async function removeFromStorage(key: string): Promise<void> {
  try {
    const Preferences = await getPreferences();
    if (Preferences) {
      await Preferences.remove({ key });
    } else {
      // Fallback to localStorage for web
      if (typeof window !== 'undefined') {
        localStorage.removeItem(key);
      }
    }
  } catch (error) {
    console.error('Error removing from storage:', error);
  }
}

/**
 * Clear all offline data
 */
export async function clearOfflineStorage(): Promise<void> {
  try {
    const Preferences = await getPreferences();
    if (Preferences) {
      await Preferences.clear();
    } else {
      // Fallback to localStorage for web
      if (typeof window !== 'undefined') {
        localStorage.clear();
      }
    }
  } catch (error) {
    console.error('Error clearing storage:', error);
  }
}

/**
 * Cache cases for offline access
 */
export async function cacheCases(cases: any[]): Promise<void> {
  await saveToStorage(STORAGE_KEYS.CASES, cases);
  await saveToStorage(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());
}

/**
 * Cache case details
 */
export async function cacheCaseDetails(caseId: string, details: any): Promise<void> {
  await saveToStorage(STORAGE_KEYS.CASE_DETAILS + caseId, details);
}

/**
 * Get cached cases
 */
export async function getCachedCases(): Promise<any[] | null> {
  return getFromStorage(STORAGE_KEYS.CASES);
}

/**
 * Get cached case details
 */
export async function getCachedCaseDetails(caseId: string): Promise<any | null> {
  return getFromStorage(STORAGE_KEYS.CASE_DETAILS + caseId);
}

/**
 * Cache documents for a case
 */
export async function cacheDocuments(caseId: string, documents: any[]): Promise<void> {
  await saveToStorage(STORAGE_KEYS.DOCUMENTS + caseId, documents);
}

/**
 * Get cached documents
 */
export async function getCachedDocuments(caseId: string): Promise<any[] | null> {
  return getFromStorage(STORAGE_KEYS.DOCUMENTS + caseId);
}

/**
 * Cache tasks
 */
export async function cacheTasks(tasks: any[]): Promise<void> {
  await saveToStorage(STORAGE_KEYS.TASKS, tasks);
}

/**
 * Get cached tasks
 */
export async function getCachedTasks(): Promise<any[] | null> {
  return getFromStorage(STORAGE_KEYS.TASKS);
}

/**
 * Cache events/calendar
 */
export async function cacheEvents(events: any[]): Promise<void> {
  await saveToStorage(STORAGE_KEYS.EVENTS, events);
}

/**
 * Get cached events
 */
export async function getCachedEvents(): Promise<any[] | null> {
  return getFromStorage(STORAGE_KEYS.EVENTS);
}

/**
 * Cache land parcels
 */
export async function cacheLandParcels(parcels: any[]): Promise<void> {
  await saveToStorage(STORAGE_KEYS.LAND_PARCELS, parcels);
}

/**
 * Get cached land parcels
 */
export async function getCachedLandParcels(): Promise<any[] | null> {
  return getFromStorage(STORAGE_KEYS.LAND_PARCELS);
}

/**
 * Get last sync timestamp
 */
export async function getLastSyncTime(): Promise<string | null> {
  return getFromStorage(STORAGE_KEYS.LAST_SYNC);
}

/**
 * Save user permissions for offline access
 */
export async function saveUserPermissions(role: string, permissions: string[]): Promise<void> {
  await saveToStorage(STORAGE_KEYS.USER_ROLE, role);
  await saveToStorage(STORAGE_KEYS.USER_PERMISSIONS, permissions);
}

/**
 * Get user role
 */
export async function getUserRole(): Promise<string | null> {
  return getFromStorage(STORAGE_KEYS.USER_ROLE);
}

/**
 * Get user permissions
 */
export async function getUserPermissions(): Promise<string[] | null> {
  return getFromStorage(STORAGE_KEYS.USER_PERMISSIONS);
}

/**
 * Check if user has read-only access
 */
export async function isReadOnlyUser(): Promise<boolean> {
  const role = await getUserRole();
  return role === 'field_officer' || role === 'auditor' || role === 'director';
}
