import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';

export function useListings(filters) {
  const [listings, setListings] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 6,
    totalItems: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const queryString = new URLSearchParams(
    Object.entries(filters).filter(([, v]) => v !== '' && v !== undefined && v !== null)
  ).toString();

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    apiRequest(`/listings?${queryString}`, { signal: controller.signal })
      .then((res) => {
        setListings(res.data || []);
        if (res.pagination) setPagination(res.pagination);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message);
          setListings([]);
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [queryString]);

  return { listings, pagination, loading, error };
}
