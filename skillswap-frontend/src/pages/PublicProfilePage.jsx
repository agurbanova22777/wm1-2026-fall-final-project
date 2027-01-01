import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest, formatAZN } from '../api/client';

export default function PublicProfilePage() {
  const { id } = useParams();

  const [profile, setProfile] = useState(null);
  const [listings, setListings] = useState([]);
  const [skillsMap, setSkillsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    Promise.all([
      apiRequest(`/users/${id}`),
      apiRequest(`/listings?providerId=${encodeURIComponent(id)}&limit=100`),
      apiRequest('/skills'),
    ])
      .then(([userRes, listRes, skillsRes]) => {
        if (cancelled) return;
        setProfile(userRes.data);
        setListings(listRes.data || []);
        const map = {};
        for (const s of skillsRes.data || []) map[s.id] = s.name;
        setSkillsMap(map);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <main><p>Loading user profile...</p></main>;
  if (error || !profile) {
    return (
      <main>
        <h1>User not found</h1>
        <p role="alert">{error || `No user found with ID ${id}.`}</p>
        <Link to="/">Back to Discover</Link>
      </main>
    );
  }

  const offered = (profile.attributes?.offeredSkillIds || []).map((sid) => skillsMap[sid] || sid);
  const desired = (profile.attributes?.desiredSkillIds || []).map((sid) => skillsMap[sid] || sid);

  return (
    <main>
      <p><Link to="/">← Back to Discover</Link></p>

      <h1>{profile.name}</h1>
      <p><strong>Roles:</strong> {(profile.roles || []).join(', ')}</p>
      {profile.location && <p><strong>Location:</strong> {profile.location}</p>}
      {profile.bio && <p>{profile.bio}</p>}

      <section>
        <h2>Skills Offered</h2>
        <p>{offered.length ? offered.join(', ') : 'None listed yet.'}</p>

        <h2>Skills Wanted</h2>
        <p>{desired.length ? desired.join(', ') : 'None listed yet.'}</p>
      </section>

      <section>
        <h2>Active Listings by {profile.name}</h2>
        {listings.length === 0 ? (
          <p>No active listings yet.</p>
        ) : (
          <ul>
            {listings.map((item) => (
              <li key={item.id}>
                <Link to={`/listings/${item.id}`}>{item.title}</Link> —{' '}
                {item.price === 0 ? 'Free / Exchange' : formatAZN(item.price)}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}