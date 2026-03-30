import { createContext, useContext, useReducer, useRef, useEffect, useCallback } from 'react';

const STORAGE_PLAYLISTS = 'music_app_playlists';

function loadPlaylists() {
  try {
    const raw = localStorage.getItem(STORAGE_PLAYLISTS);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function savePlaylists(playlists) {
  localStorage.setItem(STORAGE_PLAYLISTS, JSON.stringify(playlists));
}

const PlayerContext = createContext(null);

function playerReducer(state, action) {
  switch (action.type) {
    case 'SET_TRACK':
      return { ...state, currentTrack: action.payload, isPlaying: true };
    case 'TOGGLE_PLAY':
      return { ...state, isPlaying: !state.isPlaying };
    case 'SET_PLAYING':
      return { ...state, isPlaying: action.payload };
    case 'SET_QUEUE':
      return { ...state, queue: action.payload };
    case 'ADD_TO_QUEUE':
      return { ...state, queue: [...state.queue, ...action.payload] };
    case 'REMOVE_FROM_QUEUE':
      return { ...state, queue: state.queue.filter((t) => t.id !== action.payload) };
    case 'CLEAR_QUEUE':
      return { ...state, queue: [] };
    case 'SET_PROGRESS':
      return { ...state, progress: action.payload };
    case 'SET_VOLUME':
      return { ...state, volume: action.payload };
    case 'SET_PLAYLISTS':
      return { ...state, playlists: action.payload };
    case 'CREATE_PLAYLIST':
      return {
        ...state,
        playlists: { ...state.playlists, [action.payload]: [] },
      };
    case 'DELETE_PLAYLIST': {
      const next = { ...state.playlists };
      delete next[action.payload];
      savePlaylists(next);
      return { ...state, playlists: next };
    }
    case 'ADD_TO_PLAYLIST': {
      const { playlistId, track } = action.payload;
      const list = state.playlists[playlistId] || [];
      if (list.some((t) => t.id === track.id)) return state;
      const updated = { ...state.playlists, [playlistId]: [...list, track] };
      savePlaylists(updated);
      return { ...state, playlists: updated };
    }
    case 'REMOVE_FROM_PLAYLIST': {
      const { playlistId, trackId } = action.payload;
      const list = (state.playlists[playlistId] || []).filter((t) => t.id !== trackId);
      const updated = { ...state.playlists, [playlistId]: list };
      savePlaylists(updated);
      return { ...state, playlists: updated };
    }
    case 'REORDER_PLAYLIST': {
      const { playlistId, fromIndex, toIndex } = action.payload;
      const list = [...(state.playlists[playlistId] || [])];
      const [removed] = list.splice(fromIndex, 1);
      list.splice(toIndex, 0, removed);
      const updated = { ...state.playlists, [playlistId]: list };
      savePlaylists(updated);
      return { ...state, playlists: updated };
    }
    default:
      return state;
  }
}

export function PlayerProvider({ children }) {
  const [state, dispatch] = useReducer(playerReducer, {
    currentTrack: null,
    isPlaying: false,
    queue: [],
    progress: 0,
    volume: 1,
    playlists: loadPlaylists(),
  });

  const audioRef = useRef(new Audio());

  const playTrack = useCallback((track, queue = []) => {
    if (!track?.previewUrl) return;
    dispatch({ type: 'SET_TRACK', payload: track });
    if (queue.length) dispatch({ type: 'SET_QUEUE', payload: queue });
  }, []);

  const togglePlayPause = useCallback(() => {
    dispatch({ type: 'TOGGLE_PLAY' });
  }, []);

  const setVolume = useCallback((v) => {
    const val = Math.max(0, Math.min(1, v));
    dispatch({ type: 'SET_VOLUME', payload: val });
    if (audioRef.current) audioRef.current.volume = val;
  }, []);

  const seek = useCallback((time) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      dispatch({ type: 'SET_PROGRESS', payload: time });
    }
  }, []);

  const playNext = useCallback(() => {
    const { queue, currentTrack } = state;
    const idx = queue.findIndex((t) => t.id === currentTrack?.id);
    const nextTrack = idx >= 0 && idx < queue.length - 1 ? queue[idx + 1] : queue[0];
    if (nextTrack) playTrack(nextTrack, queue);
  }, [state.queue, state.currentTrack, playTrack]);

  const playPrevious = useCallback(() => {
    const { queue, currentTrack } = state;
    const idx = queue.findIndex((t) => t.id === currentTrack?.id);
    if (idx > 0 && queue[idx - 1]) {
      playTrack(queue[idx - 1], queue);
    } else if (audioRef.current) {
      audioRef.current.currentTime = 0;
      dispatch({ type: 'SET_PROGRESS', payload: 0 });
    }
  }, [state.queue, state.currentTrack, playTrack]);

  const addToQueue = useCallback((tracks) => {
    dispatch({ type: 'ADD_TO_QUEUE', payload: Array.isArray(tracks) ? tracks : [tracks] });
  }, []);

  const removeFromQueue = useCallback((trackId) => {
    dispatch({ type: 'REMOVE_FROM_QUEUE', payload: trackId });
  }, []);

  const clearQueue = useCallback(() => {
    dispatch({ type: 'CLEAR_QUEUE' });
  }, []);

  const createPlaylist = useCallback((name) => {
    dispatch({ type: 'CREATE_PLAYLIST', payload: name });
  }, []);

  const deletePlaylist = useCallback((name) => {
    dispatch({ type: 'DELETE_PLAYLIST', payload: name });
  }, []);

  const addToPlaylist = useCallback((playlistId, track) => {
    dispatch({ type: 'ADD_TO_PLAYLIST', payload: { playlistId, track } });
  }, []);

  const removeFromPlaylist = useCallback((playlistId, trackId) => {
    dispatch({ type: 'REMOVE_FROM_PLAYLIST', payload: { playlistId, trackId } });
  }, []);

  // When track changes: set source and start playing if isPlaying
  useEffect(() => {
    const audio = audioRef.current;
    if (!state.currentTrack?.previewUrl) return;
    audio.src = state.currentTrack.previewUrl;
    audio.volume = state.volume;
    if (state.isPlaying) {
      audio.play().catch(() => dispatch({ type: 'SET_PLAYING', payload: false }));
    } else {
      audio.pause();
    }
  }, [state.currentTrack?.id, state.currentTrack?.previewUrl]);

  // When only isPlaying toggles: play or pause without touching src
  useEffect(() => {
    const audio = audioRef.current;
    if (!state.currentTrack?.previewUrl) return;
    if (state.isPlaying) {
      audio.play().catch(() => dispatch({ type: 'SET_PLAYING', payload: false }));
    } else {
      audio.pause();
    }
  }, [state.isPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!state.isPlaying) return;
    audio.volume = state.volume;
  }, [state.volume, state.isPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    const onTimeUpdate = () => dispatch({ type: 'SET_PROGRESS', payload: audio.currentTime });
    const onEnded = () => playNext();
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
    };
  }, [playNext]);

  const value = {
    ...state,
    audioRef,
    playTrack,
    togglePlayPause,
    setVolume,
    seek,
    playNext,
    playPrevious,
    addToQueue,
    removeFromQueue,
    clearQueue,
    createPlaylist,
    deletePlaylist,
    addToPlaylist,
    removeFromPlaylist,
    dispatch,
  };

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
}
