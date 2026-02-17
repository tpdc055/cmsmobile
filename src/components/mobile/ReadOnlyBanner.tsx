'use client';

import { useEffect, useState } from 'react';
import { Eye, Info } from 'lucide-react';
import { isReadOnlyUser, getUserRole } from '@/lib/mobile-storage';

export function ReadOnlyBanner() {
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check if running in Capacitor (mobile app)
    const isCapacitor = typeof window !== 'undefined' && (window as any).Capacitor;
    setIsMobile(isCapacitor);

    if (isCapacitor) {
      checkReadOnly();
    }
  }, []);

  async function checkReadOnly() {
    const readOnly = await isReadOnlyUser();
    setIsReadOnly(readOnly);

    if (readOnly) {
      const userRole = await getUserRole();
      setRole(userRole);
    }
  }

  // Don't render in web browser or if not read-only
  if (!isMobile || !isReadOnly) {
    return null;
  }

  return (
    <div className="bg-blue-50 border-l-4 border-blue-500 p-3 mb-4">
      <div className="flex items-start gap-3">
        <Eye className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <h3 className="font-medium text-blue-900 text-sm">Read-Only Access</h3>
          <p className="text-blue-700 text-xs mt-1">
            You are viewing data in read-only mode as a {role?.replace('_', ' ')}.
            You can view cases, documents, and schedules, but cannot make changes.
          </p>
        </div>
        <Info className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
      </div>
    </div>
  );
}
