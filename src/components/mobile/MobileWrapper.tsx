'use client';

import { useEffect, useState } from 'react';
import { OfflineIndicator } from './OfflineIndicator';
import { ReadOnlyBanner } from './ReadOnlyBanner';
import { SyncButton } from './SyncButton';
import { initializeNetworkMonitor } from '@/lib/network-status';
import { shouldSync, syncAllData } from '@/lib/sync-service';
import { toast } from 'sonner';

interface MobileWrapperProps {
  children: React.ReactNode;
}

export function MobileWrapper({ children }: MobileWrapperProps) {
  const [initialized, setInitialized] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check if running in Capacitor (mobile app)
    const isCapacitor = typeof window !== 'undefined' && (window as any).Capacitor;
    setIsMobile(isCapacitor);

    if (isCapacitor) {
      initializeMobile();
    } else {
      // In browser, just mark as initialized
      setInitialized(true);
    }
  }, []);

  async function initializeMobile() {
    try {
      // Initialize network monitoring
      await initializeNetworkMonitor();

      // Check if sync is needed
      const needsSync = await shouldSync();
      if (needsSync) {
        toast.info('Syncing data in background...');
        await syncAllData({
          showProgress: (msg) => console.log(msg)
        });
      }

      setInitialized(true);
    } catch (error) {
      console.error('Error initializing mobile features:', error);
      setInitialized(true); // Continue anyway
    }
  }

  if (!initialized) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-sm text-gray-600">Initializing...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {isMobile && <OfflineIndicator />}
      {children}
    </>
  );
}

/**
 * Hook to check if running on mobile
 */
export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check if running in Capacitor
    const isCapacitor = typeof window !== 'undefined' &&
                       (window as any).Capacitor !== undefined;
    setIsMobile(isCapacitor);
  }, []);

  return isMobile;
}
