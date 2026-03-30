import { useState } from 'react';
import { usePlayer } from '../context/PlayerContext';
import { TrackList } from './TrackList';

export function PlaylistSidebar() {
  const { playlists, deletePlaylist, createPlaylist, removeFromPlaylist } = usePlayer();
  const [activePlaylist, setActivePlaylist] = useState(null);
  const [newName, setNewName] = useState('');

  const playlistNames = Object.keys(playlists);
  const currentTracks = activePlaylist ? playlists[activePlaylist] || [] : [];

  function handleCreate() {
    const name = newName.trim() || prompt('Playlist name');
    if (name) {
      createPlaylist(name);
      setNewName('');
      setActivePlaylist(name);
    }
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h1>Music</h1>
        <p>Your playlists</p>
      </div>
      <div className="sidebar-header">
        <h2>Playlists</h2>
        <div className="sidebar-actions">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New playlist"
            className="sidebar-input"
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          />
          <button type="button" className="btn-primary" onClick={handleCreate}>
            Create
          </button>
        </div>
      </div>
      <ul className="playlist-list" role="list">
        {playlistNames.length === 0 && (
          <li className="playlist-empty">Create a playlist above</li>
        )}
        {playlistNames.map((name) => (
          <li key={name} className={activePlaylist === name ? 'active' : ''}>
            <button
              type="button"
              className="playlist-name"
              onClick={() => setActivePlaylist(name)}
            >
              <span className="icon-playlist">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                  <line x1="12" y1="6" x2="12" y2="12" />
                  <line x1="9" y1="9" x2="15" y2="9" />
                </svg>
              </span>
              {name}
            </button>
            <button
              type="button"
              className="btn-ghost btn-delete"
              onClick={() => {
                if (confirm(`Delete playlist "${name}"?`)) {
                  deletePlaylist(name);
                  if (activePlaylist === name) setActivePlaylist(null);
                }
              }}
              aria-label={`Delete playlist ${name}`}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                <line x1="10" y1="11" x2="10" y2="17" />
                <line x1="14" y1="11" x2="14" y2="17" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
      {activePlaylist && (
        <div className="playlist-detail">
          <h3>{activePlaylist}</h3>
          {currentTracks.length === 0 ? (
            <p className="playlist-detail-empty">No tracks. Search and add songs.</p>
          ) : (
            <TrackList
              tracks={currentTracks}
              showAlbum={true}
              queueSource={currentTracks}
              playlistId={activePlaylist}
              onRemoveFromPlaylist={removeFromPlaylist}
              onPlay={() => {}}
            />
          )}
          <p className="playlist-hint">Use the playlist icon on search results to add tracks.</p>
        </div>
      )}
    </aside>
  );
}
