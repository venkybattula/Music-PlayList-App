import { usePlayer } from '../context/PlayerContext';

function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function TrackList({ tracks, showAlbum = true, onPlay, queueSource, playlistId, onRemoveFromPlaylist }) {
  const {
    currentTrack,
    isPlaying,
    playTrack,
    togglePlayPause,
    addToQueue,
    addToPlaylist,
    removeFromPlaylist,
    playlists,
    createPlaylist,
  } = usePlayer();

  function handlePlay(track, e) {
    if (e?.metaKey || e?.ctrlKey) {
      addToQueue(track);
      return;
    }
    const isCurrentTrack = currentTrack?.id === track.id;
    if (isCurrentTrack) {
      togglePlayPause();
      return;
    }
    const queue = queueSource ?? tracks;
    playTrack(track, Array.isArray(queue) ? queue : []);
    onPlay?.(track);
  }

  function handleAddToPlaylist(playlistName, track) {
    if (!playlists[playlistName]) createPlaylist(playlistName);
    addToPlaylist(playlistName, track);
  }

  if (!tracks?.length) return null;

  return (
    <ul className="track-list" role="list">
      {tracks.map((track, index) => {
        const isCurrent = currentTrack?.id === track.id;
        return (
          <li key={track.id} className={`track-item ${isCurrent ? 'is-current' : ''}`}>
            <button
              type="button"
              className="track-play"
              onClick={(e) => handlePlay(track, e)}
              aria-label={isCurrent ? (isPlaying ? 'Pause' : 'Play') : `Play ${track.title}`}
            >
              {isCurrent && isPlaying ? (
                <span className="icon-pause" aria-hidden>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                  </svg>
                </span>
              ) : (
                <span className="icon-play" aria-hidden>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7L8 5z" />
                  </svg>
                </span>
              )}
            </button>
            <span className="track-index">{index + 1}</span>
            <img src={track.artwork} alt="" className="track-artwork" />
            <div className="track-info">
              <span className="track-title">{track.title}</span>
              <span className="track-artist">{track.artist}</span>
              {showAlbum && track.album && (
                <span className="track-album">{track.album}</span>
              )}
            </div>
            <span className="track-duration">{formatTime(track.duration)}</span>
            <div className="track-actions">
              {playlistId ? (
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => (onRemoveFromPlaylist || removeFromPlaylist)?.(playlistId, track.id)}
                  title="Remove from playlist"
                  aria-label={`Remove ${track.title} from playlist`}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => addToQueue(track)}
                  title="Add to queue"
                  aria-label={`Add ${track.title} to queue`}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </button>
              )}
              <div className="playlist-dropdown">
                <button
                  type="button"
                  className="btn-ghost"
                  title="Add to playlist"
                  aria-label={`Add ${track.title} to playlist`}
                  aria-haspopup="true"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                    <polyline points="17 21 17 13 7 13 7 21" />
                    <polyline points="7 3 7 8 15 8" />
                  </svg>
                </button>
                <div className="playlist-menu" role="menu">
                  {Object.keys(playlists).length === 0 && (
                    <div className="playlist-menu-empty">No playlists yet</div>
                  )}
                  {Object.keys(playlists).map((name) => (
                    <button
                      key={name}
                      type="button"
                      role="menuitem"
                      className="playlist-menu-item"
                      onClick={() => handleAddToPlaylist(name, track)}
                    >
                      {name}
                    </button>
                  ))}
                  <button
                    type="button"
                    role="menuitem"
                    className="playlist-menu-item create"
                    onClick={() => {
                      const name = prompt('New playlist name');
                      if (name?.trim()) {
                        createPlaylist(name.trim());
                        handleAddToPlaylist(name.trim(), track);
                      }
                    }}
                  >
                    + New playlist
                  </button>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
