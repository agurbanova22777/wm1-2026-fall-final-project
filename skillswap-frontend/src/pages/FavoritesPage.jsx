import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest, formatAZN } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../hooks/useFavorites';

export default function FavoritesPage() {
  const { activeUserId } = useAuth();
  const { favoriteIds, toggleFavorite } = useFavorites(activeUserId);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    if (favoriteIds.length === 0) {
      setItems([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    Promise.all(
      favoriteIds.map((listingId) =>
        apiRequest(`/listings/${listingId}`)
          .then((res) => ({ id: listingId, data: res.data, missing: false }))
          .catch(() => ({ id: listingId, data: null, missing: true }))
      )
    )
      .then((results) => {
        if (!cancelled) setItems(results);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [favoriteIds]);

  return (
    <main>
      <h1>Your Favourites</h1>

      {loading && <p>Loading favourites...</p>}

      {!loading && favoriteIds.length === 0 && (
        <p>You have no saved listings yet. <Link to="/">Browse SkillSwap listings</Link>.</p>
      )}

      {!loading && items.length > 0 && (
        <div>
          {items.map((entry) => {
            if (entry.missing || !entry.data) {
              return (
                <article key={entry.id}>
                  <h2>Unavailable listing ({entry.id})</h2>
                  <p>This listing could not be found or was removed.</p>
                  <button type="button" onClick={() => toggleFavorite(entry.id)}>
                    Remove from favourites
                  </button>
                </article>
              );
            }

            const listing = entry.data;
            const statusFlag =
              listing.status === 'archived'
                ? 'Archived (historical only)'
                : listing.status === 'inactive'
                ? 'Inactive'
                : !listing.requestable
                ? 'No open slots right now'
                : 'Available';

            return (
              <article key={listing.id}>
                <h2><Link to={`/listings/${listing.id}`}>{listing.title}</Link></h2>
                <p>
                  {listing.price === 0 ? 'Free / Exchange' : formatAZN(listing.price)} ·{' '}
                  {listing.attributes?.level} · <strong>{statusFlag}</strong>
                </p>
                <button type="button" onClick={() => toggleFavorite(listing.id)}>
                  Remove favourite
                </button>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
