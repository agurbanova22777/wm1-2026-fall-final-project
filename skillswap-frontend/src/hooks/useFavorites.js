import { useEffect, useState } from 'react';

const keyFor = (userId) => `skillswap:favorites:${userId}`;

export function useFavorites(userId) {
  const [favoriteIds, setFavoriteIds] = useState([]);

  useEffect(() => {
    if (!userId) {
      setFavoriteIds([]);
      return;
    }
    try {
      const saved = JSON.parse(localStorage.getItem(keyFor(userId)) || '[]');
      setFavoriteIds(Array.isArray(saved) ? [...new Set(saved)] : []);
    } catch {
      setFavoriteIds([]);
    }
  }, [userId]);

  const persist = (next) => {
    setFavoriteIds(next);
    if (userId) localStorage.setItem(keyFor(userId), JSON.stringify(next));
  };

  const toggleFavorite = (listingId) => {
    if (!userId) return;
    const exists = favoriteIds.includes(listingId);
    const next = exists
      ? favoriteIds.filter((id) => id !== listingId)
      : [...favoriteIds, listingId];
    persist(next);
  };

  const isFavorite = (listingId) => favoriteIds.includes(listingId);

  return { favoriteIds, isFavorite, toggleFavorite };
}
