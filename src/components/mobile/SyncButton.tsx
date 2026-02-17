'use client';

import { useState, useEffect } from 'react';
import { RefreshCw, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { syncAllData, shouldSync } from '@/lib/sync-service';
import { isOnline } from '@/lib/network-status';
import { toast } from 'sonner';

export function SyncButton() {
  const [syncing, setSyncing] = useState(false);
  const [progress, setProgress] = useState('');
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check if running in Capacitor (mobile app)
    const isCapacitor = typeof window !== 'undefined' && (window as any).Capacitor;
    setIsMobile(isCapacitor);
  }, []);

  // Don't render in web browser
  if (!isMobile) {
    return null;
  }

  async function handleSync() {
    try {
      // Check if online
      const online = await isOnline();
      if (!online) {
        toast.error('Cannot sync while offline');
        return;
      }

      setSyncing(true);

      const success = await syncAllData({
        forceSync: true,
        showProgress: (message) => {
          setProgress(message);
          toast.info(message);
        }
      });

      if (success) {
        toast.success('Data synced successfully!');
      } else {
        toast.error('Sync failed. Please try again.');
      }
    } catch (error) {
      console.error('Sync error:', error);
      toast.error('An error occurred during sync');
    } finally {
      setSyncing(false);
      setProgress('');
    }
  }

  return (
    <Button
      onClick={handleSync}
      disabled={syncing}
      variant="outline"
      size="sm"
      className="gap-2"
    >
      <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
      {syncing ? progress || 'Syncing...' : 'Sync Data'}
    </Button>
  );
}
