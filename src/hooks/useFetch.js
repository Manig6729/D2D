/**
 * useFetch — generic data-fetching hook  (Axios edition)
 * Usage:  const { data, loading, error, refetch } = useFetch(fetchFn, [...deps])
 *
 * Works with any function that returns an Axios promise.
 * The response interceptor in api.js already unwraps response.data, so
 * the resolved value here is the raw payload from the backend.
 */
import { useState, useEffect, useCallback } from 'react';

const useFetch = (fetchFn, deps = []) => {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchFn();
      // Backend may wrap payload as { success, data } — handle both shapes
      if (res && res.success === false) throw new Error(res.message || 'API error');
      setData(res?.data ?? res);
    } catch (err) {
      // Axios errors are normalised to Error objects by the response interceptor
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => { load(); }, [load]);

  return { data, loading, error, refetch: load };
};

export default useFetch;
