/**
 * Data Sync Service
 * Syncs data from Supabase when device is online
 */

import { createClient } from '@supabase/supabase-js';
import {
  cacheCases,
  cacheCaseDetails,
  cacheDocuments,
  cacheTasks,
  cacheEvents,
  cacheLandParcels,
  getLastSyncTime,
  saveUserPermissions
} from './mobile-storage';
import { isOnline, isOnCellular } from './network-status';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export interface SyncOptions {
  forceSync?: boolean;
  showProgress?: (message: string) => void;
}

/**
 * Sync all data from server to local storage
 */
export async function syncAllData(options: SyncOptions = {}): Promise<boolean> {
  try {
    const { forceSync = false, showProgress } = options;

    // Check if online
    const online = await isOnline();
    if (!online) {
      console.log('Device is offline, skipping sync');
      return false;
    }

    // Check if on cellular and warn user
    const cellular = await isOnCellular();
    if (cellular && !forceSync) {
      console.log('On cellular connection, use forceSync to proceed');
      return false;
    }

    // Get last sync time
    const lastSync = await getLastSyncTime();
    console.log('Last sync:', lastSync || 'Never');

    // Sync cases
    showProgress?.('Syncing cases...');
    await syncCases();

    // Sync tasks
    showProgress?.('Syncing tasks...');
    await syncTasks();

    // Sync events
    showProgress?.('Syncing calendar events...');
    await syncEvents();

    // Sync land parcels
    showProgress?.('Syncing land parcels...');
    await syncLandParcels();

    // Get user permissions
    showProgress?.('Syncing user permissions...');
    await syncUserPermissions();

    showProgress?.('Sync completed successfully!');
    return true;

  } catch (error) {
    console.error('Error syncing data:', error);
    return false;
  }
}

/**
 * Sync cases data
 */
async function syncCases(): Promise<void> {
  try {
    const { data: cases, error } = await supabase
      .from('cases')
      .select(`
        *,
        parties:parties(*)
      `)
      .order('created_at', { ascending: false })
      .limit(100); // Limit to recent 100 cases

    if (error) throw error;

    if (cases) {
      await cacheCases(cases);

      // Cache individual case details
      for (const caseData of cases) {
        await cacheCaseDetails(caseData.id, caseData);

        // Sync documents for each case
        await syncCaseDocuments(caseData.id);
      }
    }
  } catch (error) {
    console.error('Error syncing cases:', error);
  }
}

/**
 * Sync documents for a specific case
 */
async function syncCaseDocuments(caseId: string): Promise<void> {
  try {
    const { data: documents, error } = await supabase
      .from('documents')
      .select('*')
      .eq('case_id', caseId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    if (documents) {
      await cacheDocuments(caseId, documents);
    }
  } catch (error) {
    console.error('Error syncing documents:', error);
  }
}

/**
 * Sync tasks data
 */
async function syncTasks(): Promise<void> {
  try {
    const { data: tasks, error } = await supabase
      .from('tasks')
      .select(`
        *,
        case:cases(case_number, title),
        assigned_to_user:profiles(full_name)
      `)
      .order('due_date', { ascending: true })
      .limit(50); // Limit to 50 most recent tasks

    if (error) throw error;

    if (tasks) {
      await cacheTasks(tasks);
    }
  } catch (error) {
    console.error('Error syncing tasks:', error);
  }
}

/**
 * Sync events/calendar data
 */
async function syncEvents(): Promise<void> {
  try {
    const { data: events, error } = await supabase
      .from('events')
      .select(`
        *,
        case:cases(case_number, title)
      `)
      .gte('event_date', new Date().toISOString())
      .order('event_date', { ascending: true })
      .limit(50); // Upcoming 50 events

    if (error) throw error;

    if (events) {
      await cacheEvents(events);
    }
  } catch (error) {
    console.error('Error syncing events:', error);
  }
}

/**
 * Sync land parcels data
 */
async function syncLandParcels(): Promise<void> {
  try {
    const { data: parcels, error } = await supabase
      .from('land_parcels')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) throw error;

    if (parcels) {
      await cacheLandParcels(parcels);
    }
  } catch (error) {
    console.error('Error syncing land parcels:', error);
  }
}

/**
 * Sync user permissions
 */
async function syncUserPermissions(): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (error) throw error;

      if (profile) {
        // Define permissions based on role
        const permissions = getPermissionsForRole(profile.role);
        await saveUserPermissions(profile.role, permissions);
      }
    }
  } catch (error) {
    console.error('Error syncing user permissions:', error);
  }
}

/**
 * Get permissions based on user role
 */
function getPermissionsForRole(role: string): string[] {
  const rolePermissions: Record<string, string[]> = {
    admin: ['read', 'write', 'delete', 'manage_users'],
    legal_officer: ['read', 'write', 'manage_cases'],
    registrar: ['read', 'write', 'register_cases'],
    survey_officer: ['read', 'write', 'manage_parcels'],
    field_officer: ['read'], // READ ONLY
    director: ['read', 'view_reports'],
    auditor: ['read', 'view_audit_logs']
  };

  return rolePermissions[role] || ['read'];
}

/**
 * Check if sync is needed (data is old)
 */
export async function shouldSync(): Promise<boolean> {
  const lastSync = await getLastSyncTime();

  if (!lastSync) return true;

  const lastSyncDate = new Date(lastSync);
  const now = new Date();
  const hoursSinceSync = (now.getTime() - lastSyncDate.getTime()) / (1000 * 60 * 60);

  // Sync if more than 24 hours old
  return hoursSinceSync > 24;
}
