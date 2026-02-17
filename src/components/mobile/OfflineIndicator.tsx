'use client';

import { useEffect, useState } from 'react';
import { WifiOff, Wifi, Signal } from 'lucide-react';
import { isOnline, addNetworkListener, removeNetworkListener, getConnectionType } from '@/lib/network-status';
import { getLastSyncTime } from '@/lib/mobile-storage';
import { formatDistanceToNow } from 'date-fns';

export function OfflineIndicator() {
  const [online, setOnline] = useState(true);
  const [connectionType, setConnectionType] = useState('');
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check if running in Capacitor (mobile app)
    const isCapacitor = typeof window !== 'undefined' && (window as any).Capacitor;
    setIsMobile(isCapacitor);

    if (!isCapacitor) {
      // Don't initialize in web browser
      return;
    }

    // Check initial status
    checkStatus();

    // Listen for network changes
    const handleNetworkChange = (isOnline: boolean) => {
      setOnline(isOnline);
      if (isOnline) {
        checkStatus();
      }
    };

    addNetworkListener(handleNetworkChange);

    // Cleanup
    return () => {
      removeNetworkListener(handleNetworkChange);
    };
  }, []);

  async function checkStatus() {
    const status = await isOnline();
    setOnline(status);

    if (status) {
      const type = await getConnectionType();
      setConnectionType(type);
    }

    const sync = await getLastSyncTime();
    setLastSync(sync);
  }

  // Don't render in web browser
  if (!isMobile) {
    return null;
  }

  if (online) {
    return (
      <div className="fixed top-16 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-xs flex items-center gap-1 shadow-lg z-50">
        <Wifi className="w-3 h-3" />
        <span>Online</span>
        {connectionType === 'cellular' && <Signal className="w-3 h-3" />}
      </div>
    );
  }

  return (
    <div className="fixed top-16 right-4 left-4 bg-orange-500 text-white px-4 py-2 rounded-lg text-sm shadow-lg z-50">
      <div className="flex items-center gap-2">
        <WifiOff className="w-4 h-4" />
        <div className="flex-1">
          <div className="font-medium">Offline Mode</div>
          {lastSync && (
            <div className="text-xs opacity-90">
              Last synced {formatDistanceToNow(new Date(lastSync), { addSuffix: true })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
