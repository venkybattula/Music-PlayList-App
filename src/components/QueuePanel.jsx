import { usePlayer } from '../context/PlayerContext';
import { TrackList } from './TrackList';

export function QueuePanel() {
  const { queue, clearQueue } = usePlayer();

  if (!queue?.length) return null;

  return (
    <div className="queue-panel">
      <div className="queue-header">
        <h3>Queue</h3>
        <button type="button" className="btn-ghost" onClick={clearQueue}>
          Clear
        </button>
      </div>
      <TrackList tracks={queue} showAlbum={false} queueSource={queue} />
    </div>
  );
}
