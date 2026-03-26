import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

export const movieService = {
  getTrending: () => api.get('/movies/search?query=trending'),
  getPopular: () => api.get('/movies/search?query=popular'),
  searchMovies: (query: string, genre?: string, year?: string) => {
    let url = `/movies/search?query=${query}`;
    if (genre) url += `&genre=${genre}`;
    if (year) url += `&year=${year}`;
    return api.get(url);
  },
  getMovieDetails: (source: string, id: string) => api.get(`/movies/${source}/${id}`),
  getTrailer: (title: string) => api.get(`/trailers/${encodeURIComponent(title)}`),
};

export default api;
