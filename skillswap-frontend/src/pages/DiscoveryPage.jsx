import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest, formatAZN } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../hooks/useFavorites';
import { useListings } from '../hooks/useListings';

const INITIAL_FILTERS = {
  search: '',
  categoryId: '',
  skillId: '',
  level: '',
  arrangement: '',
  sessionMode: '',
  available: '',
  minPrice: '',
  maxPrice: '',
  sort: 'createdAt',
  order: 'desc',
  page: 1,
  limit: 6,
};

export default function DiscoveryPage() {
  const { activeUserId } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites(activeUserId);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [categories, setCategories] = useState([]);
  const [skills, setSkills] = useState([]);

  const { listings, pagination, loading, error } = useListings(filters);

  useEffect(() => {
    Promise.all([apiRequest('/categories'), apiRequest('/skills')])
      .then(([catRes, skillRes]) => {
        setCategories(catRes.data || []);
        setSkills(skillRes.data || []);
      })
      .catch(() => {});
  }, []);

  const updateFilter = (field, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
      page: field === 'page' ? value : 1,
    }));
  };

  return (
    <main>
      <h1>Discover SkillSwap Sessions</h1>

      <section>
        <input
          type="text"
          placeholder="Search title or description..."
          value={filters.search}
          onChange={(e) => updateFilter('search', e.target.value)}
        />

        <select value={filters.categoryId} onChange={(e) => updateFilter('categoryId', e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>

        <select value={filters.skillId} onChange={(e) => updateFilter('skillId', e.target.value)}>
          <option value="">All skills</option>
          {skills.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>

        <select value={filters.level} onChange={(e) => updateFilter('level', e.target.value)}>
          <option value="">Any level</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
          <option value="all">All levels</option>
        </select>

        <select value={filters.arrangement} onChange={(e) => updateFilter('arrangement', e.target.value)}>
          <option value="">Any arrangement</option>
          <option value="free">Free</option>
          <option value="paid">Paid</option>
          <option value="exchange">Exchange</option>
        </select>

        <select value={filters.sessionMode} onChange={(e) => updateFilter('sessionMode', e.target.value)}>
          <option value="">Any mode</option>
          <option value="online">Online</option>
          <option value="in-person">In-person</option>
          <option value="hybrid">Hybrid</option>
        </select>

        <select value={filters.available} onChange={(e) => updateFilter('available', e.target.value)}>
          <option value="">All availability</option>
          <option value="true">Available only</option>
          <option value="false">Unavailable only</option>
        </select>

        <select
          value={`${filters.sort}:${filters.order}`}
          onChange={(e) => {
            const [sort, order] = e.target.value.split(':');
            setFilters((prev) => ({ ...prev, sort, order, page: 1 }));
          }}
        >
          <option value="createdAt:desc">Newest first</option>
          <option value="price:asc">Price: Low to High</option>
          <option value="price:desc">Price: High to Low</option>
          <option value="title:asc">Title: A–Z</option>
        </select>

        <button type="button" onClick={() => setFilters(INITIAL_FILTERS)}>Reset filters</button>
      </section>

      {loading && <p>Loading listings...</p>}
      {error && <p role="alert">Error: {error}</p>}
      {!loading && !error && listings.length === 0 && <p>No listings match your filters.</p>}

      {!loading && !error && listings.length > 0 && (
        <div>
          {listings.map((item) => (
            <article key={item.id}>
              <h2><Link to={`/listings/${item.id}`}>{item.title}</Link></h2>
              <p>{item.description}</p>
              <p>
                {item.price === 0 ? 'Free / Exchange' : formatAZN(item.price)} ·{' '}
                {item.attributes?.level} · {item.attributes?.sessionMode} ·{' '}
                {item.requestable ? 'Available' : 'Unavailable'}
              </p>
              <button type="button" onClick={() => toggleFavorite(item.id)}>
                {isFavorite(item.id) ? 'Remove favourite' : 'Save favourite'}
              </button>
            </article>
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <nav aria-label="Pagination">
          <button
            type="button"
            disabled={!pagination.hasPreviousPage}
            onClick={() => updateFilter('page', pagination.page - 1)}
          >
            Previous
          </button>
          <span> Page {pagination.page} of {pagination.totalPages} </span>
          <button
            type="button"
            disabled={!pagination.hasNextPage}
            onClick={() => updateFilter('page', pagination.page + 1)}
          >
            Next
          </button>
        </nav>
      )}
    </main>
  );
}
