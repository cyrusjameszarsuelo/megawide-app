import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { runQuery } from '../../../services/db';
import { getUserProfile } from '../../../services/profileService';

const cacheKeyForEmail = (email) => {
  const clean = String(email || '').trim().toLowerCase();
  return clean ? `user_profile:${clean}` : 'user_profile:unknown';
};

const safeJsonParse = (value, fallback = null) => {
  try {
    return JSON.parse(value);
  } catch (e) {
    return fallback;
  }
};

export function useUserProfile({
  email,
  initialProfile,
  normalizeProfile,
  forceNetworkOnMount = true,
}) {
  const [profile, setProfile] = useState(initialProfile);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastFetch, setLastFetch] = useState({ at: null, source: null, error: null, url: null });
  const mountedRef = useRef(true);

  const cacheKey = useMemo(() => cacheKeyForEmail(email), [email]);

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
          const rows = await runQuery(`SELECT payload, updated_at FROM cached_resources WHERE key = ?`, [cacheKey]);
          if (mountedRef.current && rows && rows.length) {
            const parsed = safeJsonParse(rows[0].payload, null);
            const normalized = normalizeProfile ? normalizeProfile(parsed) : parsed;
            if (normalized) {
              setProfile(normalized);
              didSeed = true;
              setLastFetch((prev) => ({
                ...prev,
                at: prev.at || Date.now(),
                source: prev.source || 'cache',
                error: null,
              }));
            }
          }
        } catch (e) {
          // ignore cache read errors
        }

        // 2) network refresh if online
        const net = await NetInfo.fetch();
        const shouldTryNetwork = !!(forceNetwork || net.isConnected || net.isInternetReachable);
        if (shouldTryNetwork && email) {
          try {
            const now = Date.now();
            setLastFetch((prev) => ({ ...prev, url: `/api/user-profile/${String(email)}` }));
            const freshRaw = await getUserProfile(email);
            const normalized = normalizeProfile ? normalizeProfile(freshRaw) : freshRaw;
            if (mountedRef.current && normalized) {
              setProfile(normalized);
              didSeed = true;
              setLastFetch({ at: now, source: 'api', error: null, url: `/api/user-profile/${String(email)}` });
            }

            // best-effort cache write (store the raw payload so we can re-normalize later)
            try {
              await runQuery(
                `INSERT OR REPLACE INTO cached_resources (key, payload, updated_at) VALUES (?, ?, ?);`,
                [cacheKey, JSON.stringify(freshRaw ?? null), now]
              );
            } catch (e) {
              // ignore cache write errors
            }
          } catch (e) {
            const msg = e?.message || 'Network request failed';
            if (!didSeed || showErrors) {
              setLastFetch((prev) => ({ ...prev, at: prev.at || Date.now(), source: prev.source || (didSeed ? 'cache' : null), error: msg }));
            }
          }
        }

        if (!didSeed && initialProfile) {
          setProfile(initialProfile);
          setLastFetch((prev) => ({ ...prev, at: prev.at || Date.now(), source: prev.source || 'fallback', error: null }));
        }
      } finally {
        if (mountedRef.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [cacheKey, email, initialProfile, normalizeProfile]
  );

  useEffect(() => {
    mountedRef.current = true;
    load({ mode: 'initial', forceNetwork: forceNetworkOnMount });
    return () => {
      mountedRef.current = false;
    };
  }, [load, forceNetworkOnMount]);

  const reload = useCallback(
    async () => {
      await load({ mode: 'refresh', forceNetwork: true, showErrors: true });
    },
    [load]
  );

  return { profile, loading, refreshing, lastFetch, reload, load };
}

export default useUserProfile;
