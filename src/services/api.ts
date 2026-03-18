import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

export const movieService = {
  getTrending: () => api.get('/movies/search?query=trending'),
  getPopular: () => api.get('/movies/search?query=popular'),
  searchMovies: (query: string) => api.get(`/movies/search?query=${query}`),
  getMovieDetails: (source: string, id: string) => api.get(`/movies/${source}/${id}`),
  getTrailer: (title: string) => api.get(`/trailers/${encodeURIComponent(title)}`),
};

export default api;
