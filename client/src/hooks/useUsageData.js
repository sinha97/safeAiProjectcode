import { useEffect, useState } from 'react';
import { fetchUsage } from '../api/usageApi.js';

export function useUsageData(filters) {
  const { service, from, to, search } = filters;
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (from && to && from > to) {
      setError('End date must be on or after start date.');
      setData(null);
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    const delay = search ? 160 : 0;

    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const payload = await fetchUsage({ service, from, to, search }, { signal: controller.signal });
        setData(payload);
      } catch (cause) {
        if (cause.name !== 'AbortError') {
          setError(`${cause.message}. Check that the API and MongoDB are running.`);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, delay);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [service, from, to, search]);

  return { data, error, loading };
}
