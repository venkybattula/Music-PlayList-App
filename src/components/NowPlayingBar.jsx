import { useRef, useEffect } from 'react';
import { usePlayer } from '../context/PlayerContext';

function formatTime(seconds) {
  if (seconds == null || isNaN(seconds)) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function NowPlayingBar() {
  const {
    currentTrack,
    isPlaying,
    progress,
    volume,
    togglePlayPause,
    playNext,
    playPrevious,
    seek,
    setVolume,
    audioRef,
  } = usePlayer();

  const progressRef = useRef(null);
  const volumeRef = useRef(null);

  const duration = currentTrack?.duration ?? 30;
  const progressPercent = duration > 0 ? (progress / duration) * 100 : 0;

  function handleProgressClick(e) {
    if (!progressRef.current || !duration) return;
    const rect = progressRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    seek(x * duration);
  }

  function handleVolumeClick(e) {
    if (!volumeRef.current) return;
    const rect = volumeRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    setVolume(x);
  }

  if (!currentTrack) {
    return (
      <footer className="now-playing-bar empty">
        <div className="now-playing-placeholder">
          <span className="icon-music">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
          </span>
          <p>Search and play a song</p>
        </div>
      </footer>
    );
  }

  return (
    <footer className="now-playing-bar">
      <div className="now-playing-track">
        <img src={currentTrack.artwork} alt="" />
        <div>
          <span className="now-playing-title">{currentTrack.title}</span>
          <span className="now-playing-artist">{currentTrack.artist}</span>
        </div>
      </div>

      <div className="now-playing-controls">
        <div className="transport">
          <button type="button" className="btn-icon" onClick={playPrevious} aria-label="Previous">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 6h2v12H6zm3.5 6 8.5 6V6l-8.5 6z" />
            </svg>
          </button>
          <button
            type="button"
            className="btn-icon btn-play"
            onClick={togglePlayPause}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7L8 5z" />
              </svg>
            )}
          </button>
          <button type="button" className="btn-icon" onClick={playNext} aria-label="Next">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M16 18h2V6h-2zm-11-6 8.5-6v12L5 12z" />
            </svg>
          </button>
        </div>
        <div className="progress-wrap">
          <span className="time current">{formatTime(progress)}</span>
          <div
            ref={progressRef}
            className="progress-bar"
            role="slider"
            tabIndex={0}
            aria-valuemin={0}
            aria-valuemax={duration}
            aria-valuenow={progress}
            onClick={handleProgressClick}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') seek(Math.max(0, progress - 5));
              if (e.key === 'ArrowRight') seek(Math.min(duration, progress + 5));
            }}
          >
            <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
          </div>
          <span className="time total">{formatTime(duration)}</span>
        </div>
      </div>

      <div className="now-playing-volume">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
        <div
          ref={volumeRef}
          className="volume-bar"
          role="slider"
          tabIndex={0}
          aria-valuemin={0}
          aria-valuemax={1}
          aria-valuenow={volume}
          onClick={handleVolumeClick}
        >
          <div className="volume-fill" style={{ width: `${volume * 100}%` }} />
        </div>
      </div>
    </footer>
  );
}
