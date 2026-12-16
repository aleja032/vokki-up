'use client';

import { useEffect, useState } from 'react';
import { AUTH_SESSION_UPDATED_EVENT } from '../auth/events';
import { CARDS_SYNC_STATUS_EVENT } from './cards-auto-sync';
import { nextSyncedClaim } from './cards-sync-claim';

export function useCardsSyncClaim(): boolean {
  const [isSynced, setIsSynced] = useState(false);

  useEffect(() => {
    const handleStatus = ({
      detail
    }: WindowEventMap[typeof CARDS_SYNC_STATUS_EVENT]) =>
      setIsSynced(current => nextSyncedClaim(current, detail));
    // A claim earned by one session says nothing about the next one.
    const handleSessionChange = () => setIsSynced(false);

    window.addEventListener(CARDS_SYNC_STATUS_EVENT, handleStatus);
    window.addEventListener(AUTH_SESSION_UPDATED_EVENT, handleSessionChange);
    return () => {
      window.removeEventListener(CARDS_SYNC_STATUS_EVENT, handleStatus);
      window.removeEventListener(
        AUTH_SESSION_UPDATED_EVENT,
        handleSessionChange
      );
    };
  }, []);

  return isSynced;
}
