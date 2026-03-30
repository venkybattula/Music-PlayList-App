import { useState } from 'react';

export function SearchBar({ onSearch, loading }) {
  const [query, setQuery] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (query.trim()) onSearch(query.trim());
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <span className="search-icon" aria-hidden>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
      </span>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search songs, artists, albums..."
        className="search-input"
        aria-label="Search music"
        autoFocus
      />
      {loading && (
        <span className="search-loading" aria-hidden>
          <span className="spinner" />
        </span>
      )}
      <button type="submit" className="search-btn" aria-label="Search">
        Search
      </button>
    </form>
  );
}
