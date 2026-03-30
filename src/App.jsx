import { useState, useCallback } from 'react';
import { PlayerProvider, usePlayer } from './context/PlayerContext';
import { searchMusic } from './services/musicApi';
import { SearchBar } from './components/SearchBar';
import { TrackList } from './components/TrackList';
import { NowPlayingBar } from './components/NowPlayingBar';
import { PlaylistSidebar } from './components/PlaylistSidebar';
import { QueuePanel } from './components/QueuePanel';
import './App.css';

function MainContent() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = useCallback(async (query) => {
    setLoading(true);
    setError(null);
    try {
      const tracks = await searchMusic(query);
      setResults(tracks);
    } catch (e) {
      setError('Search failed. Please try again.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <div className="app-layout">
      <PlaylistSidebar />
      <main className="main-content">
        <header className="main-header">
          <h1>Discover</h1>
          <SearchBar onSearch={handleSearch} loading={loading} />
        </header>
        {error && <p className="search-error">{error}</p>}
        {results.length > 0 && (
          <section className="search-results">
            <h2>Results</h2>
            <TrackList tracks={results} queueSource={results} />
          </section>
        )}
        {!loading && results.length === 0 && !error && (
          <div className="welcome">
            <span className="welcome-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18V5l12-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
              </svg>
            </span>
            <h2>Find something to play</h2>
            <p>Search for any song, artist, or album above. Tap a track to play and use the bar at the bottom to control playback.</p>
            <p className="welcome-note">30-second previews · Create playlists in the sidebar · Add tracks to your queue</p>
          </div>
        )}
        <QueuePanel />
      </main>
      <NowPlayingBar />
    </div>
  );
}

export default function App() {
  return (
    <PlayerProvider>
      <MainContent />
    </PlayerProvider>
  );
}
