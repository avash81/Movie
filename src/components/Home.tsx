import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Star, Play, Info, TrendingUp, Clock, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { movieService } from '../services/api';
import Navbar from './Navbar';
import Footer from './Footer';
import MovieCard from './MovieCard';
import TrendingList from './TrendingList';
import GenreFilter from './GenreFilter';

import Recommendations from './Recommendations';

interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  vote_average: number;
  release_date: string;
}

const Home = () => {
  const location = useLocation();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [trending, setTrending] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [selectedYear, setSelectedYear] = useState('all');
  const [selectedQuality, setSelectedQuality] = useState('all');

  const years = ['all', '2026', '2025', '2024', '2023', '2022', '2021', '2020'];
  const qualities = ['all', '4K Ultra HD', '1080p Full HD', '720p HD', '480p SD'];

  useEffect(() => {
    // Reset filters when navigating to home from another page
    if (location.pathname === '/') {
      setSelectedGenre('all');
      setSelectedYear('all');
      setSelectedQuality('all');
    }
  }, [location.pathname]);

  useEffect(() => {
    const fetchMovies = async () => {
      setLoading(true);
      setError(null);
      try {
        console.log('Fetching movies with filters:', { selectedGenre, selectedYear });
        const [trendingRes, popularRes] = await Promise.all([
          movieService.getTrending(),
          selectedGenre === 'all' && selectedYear === 'all' 
            ? movieService.getPopular()
            : movieService.searchMovies('', selectedGenre, selectedYear)
        ]);
        
        setTrending(trendingRes.data.results?.slice(0, 5) || []);
        setMovies(popularRes.data.results || []);
      } catch (err: any) {
        console.error('Error fetching movies:', err);
        const errorMessage = err.response?.data?.error || err.message || 'Failed to connect to the server. Please check your internet connection or API keys.';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [selectedGenre, selectedYear]);

  const getMovieQuality = (id: number) => {
    const qualities = ['4K Ultra HD', '1080p Full HD', '720p HD'];
    return qualities[id % qualities.length];
  };

  const filteredMovies = movies.filter((movie) => {
    const qualityMatch = selectedQuality === 'all' || getMovieQuality(movie.id) === selectedQuality;
    return qualityMatch;
  });

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans">
      <Navbar />

      {/* Hero Section */}
      {trending.length > 0 && (
        <section className="relative h-[80vh] w-full overflow-hidden">
          <div className="absolute inset-0">
            <img
              src={`https://image.tmdb.org/t/p/original${trending[0].backdrop_path}`}
              alt={trending[0].title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/60 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent" />
          </div>

          <div className="relative h-full max-w-[1440px] mx-auto px-4 flex flex-col justify-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="max-w-2xl"
            >
              <div className="flex items-center gap-2 text-emerald-400 mb-4">
                <TrendingUp className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-widest">Trending Now</span>
              </div>
              <h1 className="text-6xl font-bold mb-4 tracking-tight leading-tight">
                {trending[0].title}
              </h1>
              <p className="text-zinc-400 text-lg mb-8 line-clamp-3 leading-relaxed">
                {trending[0].overview}
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Link 
                  to={`/movies/tmdb/${trending[0].id}`} 
                  state={{ autoplayTrailer: true }}
                  className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-full font-bold transition-all shadow-lg shadow-emerald-600/20"
                >
                  <Play className="w-5 h-5 fill-current" />
                  Watch Trailer
                </Link>
                <Link 
                  to={`/movies/tmdb/${trending[0].id}`}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-8 py-3 rounded-full font-bold transition-all border border-white/10"
                >
                  <Info className="w-5 h-5" />
                  More Info
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* Movie Grid */}
      <main id="movie-grid" className="max-w-[1440px] mx-auto px-4 py-12">
        <Recommendations />
        
        <div className="flex items-center justify-between mb-8 mt-24">
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Clock className="w-6 h-6 text-emerald-500" />
            Recently Added
          </h2>
          <button className="text-sm text-zinc-500 hover:text-emerald-400 flex items-center gap-1 transition-colors">
            View All <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col gap-8 mb-12">
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-[0.2em]">Filter by Genre</h3>
            <GenreFilter
              selectedGenre={selectedGenre}
              onGenreChange={setSelectedGenre}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-[0.2em]">Release Year</h3>
              <div className="flex flex-wrap gap-2">
                {years.map((year) => (
                  <button
                    key={year}
                    onClick={() => setSelectedYear(year)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all border ${
                      selectedYear === year
                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                        : 'bg-zinc-900 border-white/5 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    {year === 'all' ? 'All Years' : year}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-[0.2em]">Video Quality</h3>
              <div className="flex flex-wrap gap-2">
                {qualities.map((quality) => (
                  <button
                    key={quality}
                    onClick={() => setSelectedQuality(quality)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all border ${
                      selectedQuality === quality
                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                        : 'bg-zinc-900 border-white/5 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    {quality === 'all' ? 'All Qualities' : quality.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="movies-grid">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="aspect-[2/3] bg-zinc-900 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="bg-red-500/10 border border-red-500/20 rounded-3xl p-12 text-center">
            <p className="text-red-500 text-lg mb-6">{error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="bg-red-600 text-white px-8 py-3 rounded-full font-bold hover:bg-red-500 transition-all"
            >
              Retry
            </button>
          </div>
        ) : filteredMovies.length > 0 ? (
          <div className="movies-grid">
            {filteredMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        ) : (
          <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-12 text-center">
            <p className="text-zinc-500 text-lg mb-6">No movies found matching your filters.</p>
            <button 
              onClick={() => {
                setSelectedGenre('all');
                setSelectedYear('all');
                setSelectedQuality('all');
              }}
              className="bg-emerald-600 text-white px-8 py-3 rounded-full font-bold hover:bg-emerald-500 transition-all"
            >
              Reset Filters
            </button>
          </div>
        )}

        <TrendingList movies={movies.slice(0, 10)} />
      </main>

      <Footer />
    </div>
  );
};

export default Home;
