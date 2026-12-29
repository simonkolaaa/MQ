import { useCallback, useEffect, useRef, useState } from 'react';
import { User } from '@supabase/supabase-js';
import {
  getUserDisplayName,
  isSupabaseConfigured,
  supabase,
} from '../lib/supabase';
import {
  LocalSyncSnapshot,
  mergeLocalAndCloudState,
  MergedSyncResult,
  pullCloudUserState,
  pushCloudUserState,
} from '../services/cloudSync';

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

export interface SyncErrorInfo {
  code: string;
  message: string;
}

interface UseAuthSyncParams {
  snapshot: LocalSyncSnapshot;
  onApplyMergedState: (merged: MergedSyncResult) => void;
  onClearAllLocalData: () => Promise<void>;
}

export function useAuthSync({
  snapshot,
  onApplyMergedState,
  onClearAllLocalData,
}: UseAuthSyncParams) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(!isSupabaseConfigured);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [syncError, setSyncError] = useState<SyncErrorInfo | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const snapshotRef = useRef<LocalSyncSnapshot>(snapshot);
  snapshotRef.current = snapshot;

  const initialPullDoneForUserRef = useRef<string | null>(null);
  const suppressNextPushRef = useRef<boolean>(false);

  const runInitialMergeSync = useCallback(
    async (userId: string) => {
      if (!isSupabaseConfigured || !supabase) return;
      setSyncStatus('syncing');
      setSyncError(null);

      const pulled = await pullCloudUserState(userId);
      if (!pulled.ok) {
        setSyncStatus('error');
        setSyncError({
          code: pulled.errorCode || 'SYNC_READ_ERR',
          message: pulled.errorMessage || 'Errore lettura Cloud Sync',
        });
        return;
      }

      const merged = mergeLocalAndCloudState(snapshotRef.current, pulled.data);
      suppressNextPushRef.current = true;
      onApplyMergedState(merged);

      const pushed = await pushCloudUserState(userId, merged);
      if (!pushed.ok) {
        setSyncStatus('error');
        setSyncError({
          code: pushed.errorCode || 'SYNC_WRITE_ERR',
          message: pushed.errorMessage || 'Errore salvataggio Cloud Sync',
        });
        return;
      }

      initialPullDoneForUserRef.current = userId;
      setSyncStatus('synced');
      setSyncError(null);
      setLastSyncedAt(new Date().toISOString());
    },
    [onApplyMergedState]
  );

  // Ascolta la sessione Supabase (fallback silenzioso se !isSupabaseConfigured)
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthReady(true);
      return;
    }

    let mounted = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        const currentUser = data.session?.user ?? null;
        setUser(currentUser);
        setAuthReady(true);
        if (
          currentUser &&
          initialPullDoneForUserRef.current !== currentUser.id
        ) {
          void runInitialMergeSync(currentUser.id);
        }
      })
      .catch(() => {
        if (mounted) setAuthReady(true);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (!nextUser) {
        initialPullDoneForUserRef.current = null;
        setSyncStatus('idle');
        setSyncError(null);
      } else if (initialPullDoneForUserRef.current !== nextUser.id) {
        void runInitialMergeSync(nextUser.id);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [runInitialMergeSync]);

  // Push debounced quando cambiano i dati locali dell'utente autenticato
  const syncSignature = JSON.stringify({
    favs: Object.values(snapshot.records)
      .filter((r) => r.favorite)
      .map((r) => r.quoteId),
    notes: Object.values(snapshot.records)
      .filter((r) => r.note?.trim())
      .map((r) => [r.quoteId, r.note]),
    custom: snapshot.discoveredQuotes
      .filter((q) => q.isCustom)
      .map((q) => q.id),
    extra: snapshot.extraAuthorSeeds.map((a) => a.id),
    studied: Object.keys(snapshot.studiedAuthors).filter(
      (k) => snapshot.studiedAuthors[k]
    ),
    searches: snapshot.recentSearches,
    inquiries: (snapshot.savedInquiries ?? []).map((i) => i.id),
  });

  useEffect(() => {
    if (!user || !isSupabaseConfigured || !supabase) return;
    if (initialPullDoneForUserRef.current !== user.id) return;
    if (suppressNextPushRef.current) {
      suppressNextPushRef.current = false;
      return;
    }

    const timer = setTimeout(async () => {
      setSyncStatus('syncing');
      const res = await pushCloudUserState(user.id, snapshotRef.current);
      if (!res.ok) {
        setSyncStatus('error');
        setSyncError({
          code: res.errorCode || 'SYNC_WRITE_ERR',
          message: res.errorMessage || 'Sincronizzazione fallita',
        });
      } else {
        setSyncStatus('synced');
        setSyncError(null);
        setLastSyncedAt(new Date().toISOString());
      }
    }, 900);

    return () => clearTimeout(timer);
  }, [syncSignature, user]);

  const retrySync = useCallback(async () => {
    if (!user) return;
    await runInitialMergeSync(user.id);
  }, [runInitialMergeSync, user]);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    initialPullDoneForUserRef.current = null;
    setUser(null);
    setSyncStatus('idle');
    setSyncError(null);
  }, []);

  const deleteAccountAndCloudData = useCallback(async (): Promise<{
    ok: boolean;
    errorMessage?: string;
  }> => {
    if (!supabase || !user) {
      return { ok: false, errorMessage: 'Nessun account attivo.' };
    }
    try {
      const { error } = await supabase.rpc('delete_my_account');
      if (error) {
        return {
          ok: false,
          errorMessage: `${error.code ? `[${error.code}] ` : ''}${error.message}`,
        };
      }
      await onClearAllLocalData();
      await supabase.auth.signOut();
      initialPullDoneForUserRef.current = null;
      setUser(null);
      setSyncStatus('idle');
      setSyncError(null);
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        errorMessage:
          err instanceof Error
            ? err.message
            : 'Errore durante la cancellazione account.',
      };
    }
  }, [onClearAllLocalData, user]);

  return {
    user,
    displayName: getUserDisplayName(user),
    authReady,
    isSupabaseConfigured,
    syncStatus,
    syncError,
    lastSyncedAt,
    retrySync,
    signOut,
    deleteAccountAndCloudData,
  };
}
