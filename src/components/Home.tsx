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
      try {
        const [trendingRes, popularRes] = await Promise.all([
          movieService.getTrending(),
          movieService.getPopular()
        ]);
        
        setTrending(trendingRes.data.results?.slice(0, 5) || []);
        setMovies(popularRes.data.results || []);
      } catch (error) {
        console.error('Error fetching movies:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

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

          <div className="relative h-full max-w-7xl mx-auto px-4 flex flex-col justify-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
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
              <div className="flex items-center gap-4">
                <button className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-full font-bold transition-all shadow-lg shadow-emerald-600/20">
                  <Play className="w-5 h-5 fill-current" />
                  Watch Trailer
                </button>
                <button className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-8 py-3 rounded-full font-bold transition-all border border-white/10">
                  <Info className="w-5 h-5" />
                  More Info
                </button>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* Movie Grid */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Clock className="w-6 h-6 text-emerald-500" />
            Recently Added
          </h2>
          <button className="text-sm text-zinc-500 hover:text-emerald-400 flex items-center gap-1 transition-colors">
            View All <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <GenreFilter
            selectedGenre={selectedGenre}
            onGenreChange={setSelectedGenre}
          />
          <div className="flex gap-4">
            <select 
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-zinc-900 text-zinc-400 px-4 py-2 rounded-xl border border-white/5 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm font-medium"
            >
              <option value="all">All Years</option>
              {years.filter(y => y !== 'all').map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
            <select 
              value={selectedQuality}
              onChange={(e) => setSelectedQuality(e.target.value)}
              className="bg-zinc-900 text-zinc-400 px-4 py-2 rounded-xl border border-white/5 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm font-medium"
            >
              <option value="all">All Qualities</option>
              {qualities.filter(q => q !== 'all').map(q => (
                <option key={q} value={q}>{q}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="aspect-[2/3] bg-zinc-900 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {movies
              .filter((movie) => {
                const genreMatch = selectedGenre === 'all' || (movie as any).genre_ids?.includes(parseInt(selectedGenre));
                const yearMatch = selectedYear === 'all' || movie.release_date?.startsWith(selectedYear);
                // For quality, since we don't have real data, we'll just return true for 'all' or '1080p' (mocking HD)
                const qualityMatch = selectedQuality === 'all' || selectedQuality === '1080p Full HD';
                return genreMatch && yearMatch && qualityMatch;
              })
              .map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
          </div>
        )}

        <TrendingList movies={movies.slice(0, 10)} />
      </main>

      <Footer />
    </div>
  );
};

export default Home;
