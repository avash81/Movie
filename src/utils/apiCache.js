const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

export function getCached(key) {
  try {
    const item = sessionStorage.getItem(`movie_cache_${key}`);
    if (!item) return null;
    const { data, timestamp } = JSON.parse(item);
    if (Date.now() - timestamp > CACHE_DURATION) {
      sessionStorage.removeItem(`movie_cache_${key}`);
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export function setCache(key, data) {
  try {
    sessionStorage.setItem(`movie_cache_${key}`, JSON.stringify({
      data,
      timestamp: Date.now(),
    }));
  } catch {
    // storage full — ignore
  }
}
