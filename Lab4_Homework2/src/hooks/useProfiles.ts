import { useEffect, useState } from 'react';
import { DEFAULT_PROFILES, type ProfileCard } from '../data/defaultProfiles';

export interface ProfilesState {
  profiles: ProfileCard[];
  loading: boolean;
  source: 'api' | 'fallback';
}

export function useProfiles(apiUrl = '/api/profiles'): ProfilesState {
  const [profiles, setProfiles] = useState<ProfileCard[]>(DEFAULT_PROFILES);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<'api' | 'fallback'>('fallback');

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const res = await fetch(apiUrl, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as ProfileCard[];
        if (!controller.signal.aborted && Array.isArray(data) && data.length > 0) {
          setProfiles(data);
          setSource('api');
        }
      } catch {
        if (!controller.signal.aborted) {
          setProfiles(DEFAULT_PROFILES);
          setSource('fallback');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [apiUrl]);

  return { profiles, loading, source };
}
