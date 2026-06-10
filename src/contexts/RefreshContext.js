import React, { createContext, useContext, useState } from 'react';
import syncService from '../services/syncService';

const REFRESH_TIMEOUT_MS = 15000; // clear spinner if sync hangs
const RefreshContext = createContext({ isRefreshing: false, refresh: async () => {} });

export function useRefresh() {
  return useContext(RefreshContext);
}

export function RefreshProvider({ children }) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  async function refresh() {
    if (isRefreshing) return;
    setIsRefreshing(true);

    // safety timeout to avoid stuck refresh indicator
    const timeoutId = setTimeout(() => {
      console.warn('Refresh timeout reached — clearing isRefreshing');
      setIsRefreshing(false);
    }, REFRESH_TIMEOUT_MS);

    try {
      await syncService.runOnce();
    } catch (e) {
      console.warn('Refresh failed', e);
    } finally {
      clearTimeout(timeoutId);
      // ensure we clear the flag (timeout may have already cleared it)
      setIsRefreshing(false);
    }
  }

  return (
    <RefreshContext.Provider value={{ isRefreshing, refresh }}>
      {children}
    </RefreshContext.Provider>
  );
}

export default RefreshContext;
