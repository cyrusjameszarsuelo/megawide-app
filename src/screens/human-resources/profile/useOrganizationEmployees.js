import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { runQuery } from '../../../services/db';
import api from '../../../services/api';
import sampleData from '../sampleOrgData.json';

const ORG_CACHE_KEY = 'organization_structure';
const ORG_ENDPOINT = '/api/organization-structure';

const safeJsonParse = (value, fallback = null) => {
  try {
    return JSON.parse(value);
  } catch (e) {
    return fallback;
  }
};

const coerceArray = (value) => (Array.isArray(value) ? value : []);

export function useOrganizationEmployees({ forceNetworkOnMount = false } = {}) {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastFetch, setLastFetch] = useState({ at: null, source: null, error: null, url: null, count: null });
  const mountedRef = useRef(true);

  const load = useCallback(
    async ({ mode = 'refresh', forceNetwork = false, showErrors = false } = {}) => {
      if (!mountedRef.current) return;

      if (mode === 'initial') setLoading(true);
      else setRefreshing(true);

      setLastFetch((prev) => ({ ...prev, error: null }));

      let didSeed = false;

      try {
        // 1) seed from cache
        try {
          const rows = await runQuery(`SELECT payload, updated_at FROM cached_resources WHERE key = ?`, [ORG_CACHE_KEY]);
          if (mountedRef.current && rows && rows.length) {
            const parsed = safeJsonParse(rows[0].payload, null);
            const items = coerceArray(parsed);
            setEmployees(items);
            didSeed = items.length > 0;
            if (didSeed) {
              setLastFetch((prev) => ({
                ...prev,
                at: prev.at || Date.now(),
                source: prev.source || 'cache',
                error: null,
                url: ORG_ENDPOINT,
                count: items.length,
              }));
            }
          }
        } catch (e) {
          // ignore cache read errors
        }

        // 2) network refresh if online
        const net = await NetInfo.fetch();
        const shouldTryNetwork = !!(forceNetwork || net.isConnected || net.isInternetReachable);
        if (shouldTryNetwork) {
          try {
            const now = Date.now();
            setLastFetch((prev) => ({ ...prev, url: ORG_ENDPOINT }));
            const res = await api.get(ORG_ENDPOINT);

            let items = [];
            if (Array.isArray(res)) items = res;
            else if (res && Array.isArray(res.data)) items = res.data;
            else if (res && Array.isArray(res.rows)) items = res.rows;
            else if (res && Array.isArray(res.items)) items = res.items;

            setEmployees(coerceArray(items));
            didSeed = items.length > 0;
            setLastFetch({ at: now, source: 'api', error: null, url: ORG_ENDPOINT, count: items.length });

            // best-effort cache write
            try {
              await runQuery(
                `INSERT OR REPLACE INTO cached_resources (key, payload, updated_at) VALUES (?, ?, ?);`,
                [ORG_CACHE_KEY, JSON.stringify(items), now]
              );
            } catch (e) {
              // ignore cache write errors
            }
          } catch (e) {
            const msg = e?.message || 'Network request failed';
            if (!didSeed || showErrors) {
              setLastFetch((prev) => ({
                ...prev,
                at: prev.at || Date.now(),
                source: prev.source || (didSeed ? 'cache' : null),
                error: msg,
                url: ORG_ENDPOINT,
              }));
            }
          }
        }

        // 3) final fallback (first run offline) -> sample data
        if (!didSeed) {
          const items = coerceArray(sampleData);
          setEmployees(items);
          setLastFetch({ at: Date.now(), source: 'sample', error: null, url: ORG_ENDPOINT, count: items.length });
        }
      } finally {
        if (mountedRef.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    mountedRef.current = true;
    load({ mode: 'initial', forceNetwork: forceNetworkOnMount });
    return () => {
      mountedRef.current = false;
    };
  }, [load, forceNetworkOnMount]);

  const reload = useCallback(async () => {
    await load({ mode: 'refresh', forceNetwork: true, showErrors: true });
  }, [load]);

  const filtered = useMemo(() => employees, [employees]);

  return { employees: filtered, loading, refreshing, lastFetch, reload, load };
}

export default useOrganizationEmployees;
