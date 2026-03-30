const ITUNES_SEARCH = 'https://itunes.apple.com/search';

/**
 * Search for music tracks using iTunes Search API (free, no key required).
 * Returns tracks with 30-second preview URLs.
 */
export async function searchMusic(query, limit = 24) {
  if (!query?.trim()) return [];
  const params = new URLSearchParams({
    term: query.trim(),
    media: 'music',
    entity: 'song',
    limit: String(limit),
  });
  const res = await fetch(`${ITUNES_SEARCH}?${params}`);
  if (!res.ok) throw new Error('Search failed');
  const data = await res.json();
  return (data.results || []).map((item) => ({
    id: String(item.trackId),
    title: item.trackName || 'Unknown',
    artist: item.artistName || 'Unknown',
    album: item.collectionName || '',
    artwork: item.artworkUrl100?.replace('100x100', '300x300') || '',
    previewUrl: item.previewUrl || '',
    duration: item.trackTimeMillis ? Math.round(item.trackTimeMillis / 1000) : 0,
  })).filter((t) => t.previewUrl);
}
