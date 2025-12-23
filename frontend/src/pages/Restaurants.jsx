import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { geocode } from '../api/location.js';
import { listRestaurants } from '../api/restaurants.js';
import RestaurantCard from '../components/RestaurantCard.jsx';

const Restaurants = () => {
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [cuisine, setCuisine] = useState('all');
  const [sort, setSort] = useState('featured');
  const [locationInput, setLocationInput] = useState('');
  const [locationSuggestions, setLocationSuggestions] = useState([]);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [locationApplied, setLocationApplied] = useState(null);
  const locationDropdownOpen = locationSuggestions.length > 0;

  const fetchRestaurants = async (params) => {
    setLoading(true);
    try {
      const { restaurants: data, location } = await listRestaurants(params);
      setRestaurants(data);
      setError(null);
      setLocationError('');

      if (params && Object.keys(params).length > 0) {
        const fallbackQuery = [params?.near, params?.lat, params?.lon].filter(Boolean).join(', ');
        setLocationApplied(location || (fallbackQuery ? { query: fallbackQuery, match: null } : null));
      } else {
        setLocationApplied(null);
        setLocationError('');
      }
    } catch (err) {
      const message = err.response?.data?.message || err.message;
      if (params && Object.keys(params).length > 0) {
        setLocationError(message);
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLocationSearch = async () => {
    const query = locationInput.trim();

    if (!query) {
      setLocationError('Enter a city, landmark, or address to search.');
      setLocationSuggestions([]);
      return;
    }

    try {
      setLocationLoading(true);
      setLocationError('');
      const data = await geocode(query, 5);
      const results = Array.isArray(data.results) ? data.results : [];
      setLocationSuggestions(results);

      if (results.length === 0) {
        setLocationError('No matches found. Try refining your search.');
      }
    } catch (lookupError) {
      setLocationSuggestions([]);
      setLocationError(lookupError.response?.data?.message || lookupError.message || 'Unable to reach location service.');
    } finally {
      setLocationLoading(false);
    }
  };

  const handleLocationSelect = async (suggestion) => {
    setLocationInput(suggestion.name || locationInput);
    setLocationSuggestions([]);
    setLocationError('');

    const lat = Number.parseFloat(suggestion.latitude);
    const lon = Number.parseFloat(suggestion.longitude);
    const params = {};

    if (Number.isFinite(lat)) {
      params.lat = lat;
    }

    if (Number.isFinite(lon)) {
      params.lon = lon;
    }

    params.near = suggestion.name;

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      delete params.lat;
      delete params.lon;
    }

    await fetchRestaurants(params);
  };

  const handleClearLocation = () => {
    setLocationApplied(null);
    setLocationInput('');
    setLocationSuggestions([]);
    setLocationError('');
    fetchRestaurants();
  };

  useEffect(() => {
    fetchRestaurants();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goToRestaurant = (restaurant) => {
    navigate(`/restaurants/${restaurant._id}`);
  };

  const cuisines = useMemo(() => {
    const all = restaurants
      .map((restaurant) => (restaurant.cuisine ? restaurant.cuisine.trim() : ''))
      .filter(Boolean);
    return Array.from(new Set(all)).sort();
  }, [restaurants]);

  const filteredRestaurants = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    let result = restaurants.filter((restaurant) => {
      const matchesCuisine = cuisine === 'all' || (restaurant.cuisine ? restaurant.cuisine.toLowerCase() === cuisine : false);
      const matchesSearch = !normalizedSearch
        ? true
        : [restaurant.name, restaurant.cuisine, restaurant.location?.city]
            .filter(Boolean)
            .some((field) => field.toLowerCase().includes(normalizedSearch));

      return matchesCuisine && matchesSearch;
    });

    if (sort === 'rating') {
      result = [...result].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sort === 'name') {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [restaurants, search, cuisine, sort]);

  const showGlobalError = !loading && Boolean(error);
  const showEmpty = !loading && !error && filteredRestaurants.length === 0;

  return (
    <section style={{ background: '#f8fafc' }}>
      <div className="container" style={{ paddingTop: '3rem', paddingBottom: '3rem', display: 'grid', gap: '2rem' }}>
        <header
          style={{
            display: 'grid',
            gap: '1.2rem',
            padding: '2.4rem',
            borderRadius: '24px',
            background: 'linear-gradient(135deg, rgba(37,99,235,0.12), rgba(59,130,246,0.05))',
            border: '1px solid rgba(37, 99, 235, 0.15)'
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ textTransform: 'uppercase', letterSpacing: '0.22em', fontSize: '0.75rem', color: '#2563eb', margin: 0 }}>Discover</p>
              <h1 style={{ margin: '0.4rem 0 0', fontSize: '2.2rem', lineHeight: 1.2, color: '#0f172a' }}>Restaurants for every craving</h1>
            </div>
            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', color: '#1e293b', fontSize: '0.95rem' }}>
              <span><strong>{restaurants.length}</strong> curated partners</span>
              <span><strong>{cuisines.length}</strong> cuisines</span>
              <span><strong>{filteredRestaurants.length}</strong> match your filters</span>
            </div>
          </div>
          <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', alignItems: 'start' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', background: '#fff', borderRadius: '999px', padding: '0.4rem 1rem', border: '1px solid #e2e8f0' }}>
              <svg width="18" height="18" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="7" />
                <line x1="20" y1="20" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="search"
                placeholder="Search by name or city"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.95rem' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => setCuisine('all')}
                style={{
                  padding: '0.45rem 1rem',
                  borderRadius: '999px',
                  border: '1px solid',
                  borderColor: cuisine === 'all' ? '#2563eb' : '#cbd5f5',
                  background: cuisine === 'all' ? '#2563eb' : '#fff',
                  color: cuisine === 'all' ? '#fff' : '#334155',
                  cursor: 'pointer',
                  fontWeight: cuisine === 'all' ? 600 : 500
                }}
              >
                All cuisines
              </button>
              {cuisines.map((item) => {
                const active = cuisine === item.toLowerCase();
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCuisine(item.toLowerCase())}
                    style={{
                      padding: '0.45rem 1rem',
                      borderRadius: '999px',
                      border: '1px solid',
                      borderColor: active ? '#2563eb' : '#e2e8f0',
                      background: active ? '#2563eb' : '#fff',
                      color: active ? '#fff' : '#475569',
                      cursor: 'pointer',
                      fontWeight: active ? 600 : 500
                    }}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', justifyContent: 'flex-end' }}>
              <label htmlFor="sort" style={{ color: '#475569', fontSize: '0.9rem' }}>Sort by:</label>
              <select
                id="sort"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                style={{
                  borderRadius: '999px',
                  padding: '0.45rem 1rem',
                  border: '1px solid #cbd5f5',
                  background: '#fff',
                  color: '#334155'
                }}
              >
                <option value="featured">Featured</option>
                <option value="rating">Highest Rated</option>
                <option value="name">Alphabetical</option>
              </select>
            </div>
          </div>
        </header>
        <div
          style={{
            display: 'grid',
            gap: '0.75rem',
            padding: '1.5rem 2rem',
            borderRadius: '20px',
            border: '1px solid rgba(37, 99, 235, 0.12)',
            background: '#ffffff',
            boxShadow: '0 18px 40px rgba(15, 23, 42, 0.04)'
          }}
        >
          <div style={{ position: 'relative', paddingBottom: locationDropdownOpen ? '12rem' : 0 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                background: '#f8fafc',
                borderRadius: '999px',
                padding: '0.5rem 0.75rem 0.5rem 1.2rem',
                border: '1px solid #e2e8f0'
              }}
            >
              <input
                type="text"
                placeholder="Search by location"
                value={locationInput}
                onChange={(event) => setLocationInput(event.target.value)}
                style={{
                  flex: 1,
                  border: 'none',
                  outline: 'none',
                  fontSize: '0.95rem',
                  background: 'transparent',
                  color: '#0f172a'
                }}
              />
              <button
                type="button"
                onClick={handleLocationSearch}
                disabled={locationLoading}
                style={{
                  padding: '0.55rem 1.2rem',
                  borderRadius: '999px',
                  border: 'none',
                  background: '#2563eb',
                  color: '#fff',
                  fontWeight: 600,
                  cursor: locationLoading ? 'wait' : 'pointer'
                }}
              >
                {locationLoading ? 'Searching…' : 'Find nearby'}
              </button>
            </div>
            {locationSuggestions.length > 0 && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 0.5rem)',
                  left: 0,
                  right: 0,
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  background: '#fff',
                  maxHeight: '220px',
                  overflowY: 'auto',
                  boxShadow: '0 18px 45px rgba(15, 23, 42, 0.18)',
                  zIndex: 10
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.65rem 0.9rem',
                    borderBottom: '1px solid #eef2ff',
                    color: '#1e293b',
                    fontWeight: 600,
                    fontSize: '0.85rem'
                  }}
                >
                  Suggestions near “{locationInput.trim()}”
                  <button
                    type="button"
                    onClick={() => setLocationSuggestions([])}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      color: '#2563eb',
                      cursor: 'pointer',
                      fontSize: '0.8rem'
                    }}
                  >
                    Dismiss
                  </button>
                </div>
                {locationSuggestions.map((suggestion) => (
                  <button
                    type="button"
                    key={suggestion.id}
                    onClick={() => handleLocationSelect(suggestion)}
                    style={{
                      display: 'block',
                      width: '100%',
                      textAlign: 'left',
                      padding: '0.75rem',
                      border: 'none',
                      borderBottom: '1px solid #eef2ff',
                      background: 'transparent',
                      cursor: 'pointer'
                    }}
                  >
                    <span style={{ display: 'block', fontWeight: 600, color: '#1e293b' }}>{suggestion.name}</span>
                    <span style={{ display: 'block', fontSize: '0.8rem', color: '#64748b' }}>
                      {suggestion.address?.city || suggestion.address?.town || suggestion.address?.state || '—'}
                    </span>
                    {(suggestion.latitude || suggestion.longitude) && (
                      <span style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8' }}>
                        {suggestion.latitude || '—'}, {suggestion.longitude || '—'}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
          {locationError && <span style={{ color: '#dc2626', fontSize: '0.82rem' }}>{locationError}</span>}
          {locationApplied && (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.6rem',
                alignItems: 'center',
                background: '#eff6ff',
                borderRadius: '12px',
                border: '1px solid #bfdbfe',
                padding: '0.75rem 1rem',
                color: '#1d4ed8'
              }}
            >
              <span style={{ fontSize: '0.85rem' }}>
                {locationApplied.match
                  ? restaurants.length > 0
                    ? `Showing restaurants near ${locationApplied.match.name || locationApplied.query}`
                    : `No partner restaurants match ${locationApplied.match.name || locationApplied.query} yet.`
                  : `No restaurants found near ${locationApplied.query}.`}
              </span>
              {locationApplied.match?.address && (
                <span style={{ fontSize: '0.75rem', color: '#2563eb' }}>
                  {[
                    locationApplied.match.address.city,
                    locationApplied.match.address.state,
                    locationApplied.match.address.postcode
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </span>
              )}
              <button
                type="button"
                onClick={handleClearLocation}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: '#1d4ed8',
                  textDecoration: 'underline',
                  cursor: 'pointer',
                  fontSize: '0.8rem'
                }}
              >
                Clear
              </button>
            </div>
          )}
        </div>
        {loading && (
          <div
            style={{
              border: '1px solid #bfdbfe',
              borderRadius: '12px',
              padding: '1rem 1.25rem',
              background: '#eff6ff',
              color: '#1d4ed8',
              fontSize: '0.95rem'
            }}
          >
            Updating results…
          </div>
        )}

        {showGlobalError ? (
          <div
            style={{
              border: '1px solid #fecaca',
              borderRadius: '12px',
              padding: '1.5rem',
              background: '#fef2f2'
            }}
          >
            <p style={{ margin: 0, color: '#b91c1c' }}>{error}</p>
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gap: '1.8rem', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
              {filteredRestaurants.map((restaurant) => (
                <RestaurantCard key={restaurant._id} restaurant={restaurant} onSelect={goToRestaurant} />
              ))}
            </div>

            {showEmpty && (
              <div
                style={{
                  border: '1px dashed #cbd5f5',
                  borderRadius: '16px',
                  padding: '2rem',
                  textAlign: 'center',
                  background: '#fff'
                }}
              >
                <h3 style={{ margin: '0 0 0.5rem 0', color: '#0f172a' }}>No restaurants found</h3>
                <p style={{ margin: 0, color: '#64748b' }}>Try removing some filters or exploring a different cuisine.</p>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default Restaurants;
