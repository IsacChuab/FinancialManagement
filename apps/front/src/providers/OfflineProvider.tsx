import { useState, useEffect, type ReactNode } from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { OfflineContext } from './OfflineContext';

export function OfflineProvider({ children }: { children: ReactNode }) {
  const isOnline = useOnlineStatus();
  const [networkFailed, setNetworkFailed] = useState(false);

  useEffect(() => {
    if (isOnline) setNetworkFailed(false);
  }, [isOnline]);

  const isOffline = !isOnline || networkFailed;

  return (
    <OfflineContext.Provider value={{ isOffline, markNetworkFailed: () => setNetworkFailed(true) }}>
      {children}
    </OfflineContext.Provider>
  );
}
