import { createContext, useContext } from 'react';

type OfflineContextValue = {
  isOffline: boolean;
  markNetworkFailed: () => void;
};

export const OfflineContext = createContext<OfflineContextValue>({
  isOffline: false,
  markNetworkFailed: () => {},
});

export const useOffline = () => useContext(OfflineContext);
