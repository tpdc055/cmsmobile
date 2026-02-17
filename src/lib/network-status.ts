/**
 * Network Status Utility
 * Monitors network connectivity for offline mode
 * Works in both browser (navigator.onLine) and Capacitor (Network API)
 */

export type NetworkStatusCallback = (isOnline: boolean) => void;

let currentStatus: boolean = true;
const listeners: NetworkStatusCallback[] = [];

// Helper to check if Capacitor is available
function isCapacitorAvailable(): boolean {
  return typeof window !== 'undefined' && (window as any).Capacitor !== undefined;
}

// Helper to get Network API safely
async function getNetworkAPI() {
  if (!isCapacitorAvailable()) {
    return null;
  }
  try {
    const { Network } = await import('@capacitor/network');
    return Network;
  } catch (error) {
    return null;
  }
}

/**
 * Initialize network monitoring
 */
export async function initializeNetworkMonitor(): Promise<void> {
  const Network = await getNetworkAPI();

  if (Network) {
    // Use Capacitor Network API (mobile)
    const status = await Network.getStatus();
    currentStatus = status.connected;

    Network.addListener('networkStatusChange', (status) => {
      const wasOnline = currentStatus;
      currentStatus = status.connected;

      if (wasOnline !== currentStatus) {
        listeners.forEach(callback => callback(currentStatus));
      }
    });
  } else if (typeof window !== 'undefined') {
    // Fallback to browser API
    currentStatus = navigator.onLine;

    window.addEventListener('online', () => {
      currentStatus = true;
      listeners.forEach(callback => callback(true));
    });

    window.addEventListener('offline', () => {
      currentStatus = false;
      listeners.forEach(callback => callback(false));
    });
  }
}

/**
 * Get current network status
 */
export async function isOnline(): Promise<boolean> {
  try {
    const Network = await getNetworkAPI();
    if (Network) {
      const status = await Network.getStatus();
      return status.connected;
    }
    // Fallback to browser API
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  } catch (error) {
    console.error('Error checking network status:', error);
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  }
}

/**
 * Add listener for network status changes
 */
export function addNetworkListener(callback: NetworkStatusCallback): void {
  listeners.push(callback);
}

/**
 * Remove network listener
 */
export function removeNetworkListener(callback: NetworkStatusCallback): void {
  const index = listeners.indexOf(callback);
  if (index > -1) {
    listeners.splice(index, 1);
  }
}

/**
 * Get network connection type
 */
export async function getConnectionType(): Promise<string> {
  try {
    const Network = await getNetworkAPI();
    if (Network) {
      const status = await Network.getStatus();
      return status.connectionType;
    }
    return 'unknown';
  } catch (error) {
    return 'unknown';
  }
}

/**
 * Check if on cellular connection (to warn about data usage)
 */
export async function isOnCellular(): Promise<boolean> {
  try {
    const Network = await getNetworkAPI();
    if (Network) {
      const status = await Network.getStatus();
      return status.connectionType === 'cellular';
    }
    return false;
  } catch (error) {
    return false;
  }
}
