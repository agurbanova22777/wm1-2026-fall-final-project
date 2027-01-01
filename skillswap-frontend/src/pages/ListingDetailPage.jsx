import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest, fetchAllPages, formatAZN } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../hooks/useFavorites';

export default function ListingDetailPage() {
  const { id } = useParams();
  const { activeUserId } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites(activeUserId);

  const [listing, setListing] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [provider, setProvider] = useState(null);
  const [skillsMap, setSkillsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    setNotFound(false);

    async function load() {
      try {
        const [listingRes, availRes, reviewList, skillsRes] = await Promise.all([
          apiRequest(`/listings/${id}`),
          apiRequest(`/listings/${id}/availability`),
          fetchAllPages(`/reviews?listingId=${encodeURIComponent(id)}`),
          apiRequest('/skills'),
        ]);

        if (cancelled) return;

        const item = listingRes.data;
        setListing(item);
        setAvailability(availRes.data || []);
        setReviews(reviewList);

        const map = {};
        for (const s of skillsRes.data || []) map[s.id] = s.name;
        setSkillsMap(map);

        if (item?.providerId) {
          const provRes = await apiRequest(`/users/${item.providerId}`).catch(() => null);
          if (!cancelled && provRes?.data) setProvider(provRes.data);
        }
      } catch (err) {
        if (cancelled) return;
        if (err.status === 404) {
          setNotFound(true);
        } else {
          setError(err.message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <main><p>Loading listing details...</p></main>;

  if (notFound) {
    return (
      <main>
        <h1>Listing not found</h1>
        <p>No listing exists with ID <code>{id}</code>.</p>
        <Link to="/">Back to Discover</Link>
      </main>
    );
  }

  if (error) {
    return (
      <main>
        <p role="alert">Error loading listing: {error}</p>
        <Link to="/">Back to Discover</Link>
      </main>
    );
  }

  if (!listing) return null;

  const isArchived = listing.status === 'archived';
  const isInactive = listing.status === 'inactive';
  const isOwner = activeUserId === listing.providerId;
  const canRequest = listing.status === 'active' && listing.requestable && !isOwner;

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  const skillName = skillsMap[listing.attributes?.skillId] || listing.attributes?.skillId || 'Unknown';
  const accepted = listing.attributes?.acceptedArrangements || [];

  return (
    <main>
      <p><Link to="/">← Back to Discover</Link></p>

      <h1>{listing.title}</h1>

      {isArchived && (
        <p role="status"><strong>Archived listing:</strong> Kept for historical reference only. New requests are disabled.</p>
      )}
      {isInactive && (
        <p role="status"><strong>Inactive listing:</strong> Currently paused by the provider and unavailable for requests.</p>
      )}
      {!isArchived && !isInactive && !listing.requestable && (
        <p role="status"><strong>Currently unavailable:</strong> No open session slots are available right now.</p>
      )}

      {listing.images?.length > 0 && (
        <div>
          {listing.images.map((src, idx) => (
            <img key={src + idx} src={src} alt={`${listing.title} ${idx + 1}`} style={{ maxWidth: '300px', marginRight: '8px' }} />
          ))}
        </div>
      )}

      <p>{listing.description}</p>

      <ul>
        <li><strong>Provider:</strong> {provider ? <Link to={`/users/${provider.id}`}>{provider.name}</Link> : listing.providerId}</li>
        <li><strong>Skill:</strong> {skillName}</li>
        <li><strong>Level:</strong> {listing.attributes?.level || '—'}</li>
        <li><strong>Duration:</strong> {listing.attributes?.durationMinutes ? `${listing.attributes.durationMinutes} min` : '—'}</li>
        <li><strong>Session mode:</strong> {listing.attributes?.sessionMode || '—'}</li>
        <li><strong>Accepted arrangements:</strong> {accepted.length ? accepted.join(', ') : '—'}</li>
        <li><strong>Price:</strong> {listing.price === 0 ? 'Free / Exchange' : formatAZN(listing.price)}</li>
        <li><strong>Status:</strong> {listing.status}</li>
      </ul>

      <div style={{ display: 'flex', gap: '12px', margin: '16px 0' }}>
        <button type="button" onClick={() => toggleFavorite(listing.id)}>
          {isFavorite(listing.id) ? 'Remove favourite' : 'Save favourite'}
        </button>

        {isOwner ? (
          <span>You own this listing (cannot request your own session).</span>
        ) : canRequest ? (
          <Link to={`/transactions?requestListingId=${listing.id}`}>
            <button type="button">Request a session</button>
          </Link>
        ) : (
          <button type="button" disabled>Requests unavailable</button>
        )}
      </div>

      <section>
        <h2>Available Session Slots</h2>
        {availability.length === 0 ? (
          <p>No slots have been added yet.</p>
        ) : (
          <ul>
            {availability.map((slot) => {
              const start = slot.startAt ? new Date(slot.startAt).toLocaleString() : '—';
              const end = slot.endAt ? new Date(slot.endAt).toLocaleString() : '—';
              return (
                <li key={slot.id}>
                  {start} → {end} —{' '}
                  <strong>{slot.requestable ? 'Open' : slot.expired ? 'Expired' : slot.status === 'inactive' ? 'Inactive' : 'Unavailable'}</strong>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section>
        <h2>Reviews {avgRating ? `(${avgRating} / 5 from ${reviews.length})` : ''}</h2>
        {reviews.length === 0 ? (
          <p>No reviews yet.</p>
        ) : (
          <ul>
            {reviews.map((rev) => (
              <li key={rev.id}>
                <strong>Rating: {rev.rating}/5</strong> — {rev.comment || 'No comment'}
                <br />
                <small>By <Link to={`/users/${rev.authorId}`}>{rev.authorId}</Link> · {new Date(rev.createdAt).toLocaleDateString()}</small>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
