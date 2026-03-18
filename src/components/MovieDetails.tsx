import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, Play, Clock, ArrowLeft, Heart, Share2, MessageSquare, Info, X } from 'lucide-react';
import { motion } from 'motion/react';
import { movieService } from '../services/api';
import { Helmet } from 'react-helmet-async';
import { db, collection, query, where, getDocs } from '../firebase';
import Navbar from './Navbar';
import Footer from './Footer';
import ReviewList from './ReviewList';
import WatchlistButton from './WatchlistButton';
import CastList from './CastList';
import ReviewForm from './ReviewForm';

interface MovieDetails {
  id: number;
  title: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  vote_average: number;
  release_date: string;
  runtime: number;
  genres: { id: number; name: string }[];
  tagline: string;
  status: string;
  production_countries: { name: string }[];
  spoken_languages: { name: string }[];
  credits?: {
    cast: { id: number; name: string; character: string; profile_path: string | null }[];
  };
}

const MovieDetails = () => {
  const { source, externalId } = useParams<{ source: string; externalId: string }>();
  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [customData, setCustomData] = useState<any>(null);
  const [trailerId, setTrailerId] = useState<string | null>(null);
  const [showTrailer, setShowTrailer] = useState(false);

  useEffect(() => {
    const fetchMovieDetails = async () => {
      if (!source || !externalId) return;
      setLoading(true);
      try {
        const response = await movieService.getMovieDetails(source, externalId);
        const movieData = response.data;
        setMovie(movieData);

        // Check for TMDB trailer first
        if (movieData.videos?.results) {
          const trailer = movieData.videos.results.find((v: any) => 
            v.type === 'Trailer' && v.site === 'YouTube'
          );
          if (trailer) {
            setTrailerId(trailer.key);
          }
        }

        // If no TMDB trailer, try YouTube API
        if (!trailerId && movieData.title) {
          try {
            const trailerRes = await movieService.getTrailer(movieData.title);
            setTrailerId(trailerRes.data.videoId);
          } catch (e) {
            console.error('Failed to fetch YouTube trailer:', e);
          }
        }

        // Fetch custom data from Firestore
        const q = query(collection(db, 'custom_movies'), where('tmdbId', '==', externalId));
        const customSnap = await getDocs(q);
        if (!customSnap.empty) {
          setCustomData(customSnap.docs[0].data());
        }
      } catch (err) {
        console.error('Error fetching movie details:', err);
        setError('Failed to load movie details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchMovieDetails();
    window.scrollTo(0, 0);
  }, [source, externalId, trailerId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-4">
        <h2 className="text-2xl font-bold text-white mb-4">{error || 'Movie not found'}</h2>
        <Link to="/" className="bg-emerald-600 text-white px-6 py-2 rounded-full font-bold">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Navbar />
      <Helmet>
        <title>{movie.title} - MovieVerse</title>
        <meta name="description" content={movie.overview} />
      </Helmet>

      {/* Backdrop */}
      <div className="relative h-[70vh] w-full overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={`https://image.tmdb.org/t/p/original${movie.backdrop_path}`}
            alt={movie.title}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-transparent to-transparent" />
        </div>

        <div className="absolute top-8 left-8 z-50">
          <Link to="/" className="flex items-center gap-2 bg-black/40 hover:bg-black/60 backdrop-blur-md px-4 py-2 rounded-full transition-all border border-white/10 group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back
          </Link>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 -mt-64 relative z-10 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-12">
          {/* Poster */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="hidden md:block"
          >
            <img
              src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
              alt={movie.title}
              className="w-full rounded-2xl shadow-2xl shadow-black/50 border border-white/10"
              referrerPolicy="no-referrer"
            />
            <div className="mt-6 flex flex-col gap-3">
              <WatchlistButton movie={movie} />
              <button className="w-full bg-white/5 hover:bg-white/10 text-white py-3 rounded-xl font-bold transition-all border border-white/10 flex items-center justify-center gap-2">
                <Share2 className="w-5 h-5" />
                Share Movie
              </button>
            </div>
          </motion.div>

          {/* Details */}
          <div className="flex flex-col">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center gap-1 bg-yellow-400/10 text-yellow-400 px-3 py-1 rounded-full text-sm font-bold border border-yellow-400/20">
                  <Star className="w-4 h-4 fill-current" />
                  {movie.vote_average.toFixed(1)}
                </div>
                <span className="text-zinc-500">•</span>
                <span className="text-zinc-400">{movie.release_date?.split('-')[0]}</span>
                <span className="text-zinc-500">•</span>
                <span className="text-zinc-400">{movie.runtime} min</span>
                <span className="text-zinc-500">•</span>
                <span className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded text-xs font-bold border border-emerald-500/30">
                  {customData?.quality || 'HD'}
                </span>
              </div>

              <h1 className="text-5xl md:text-6xl font-bold mb-2 tracking-tight">{movie.title}</h1>
              {movie.tagline && (
                <p className="text-xl text-emerald-400 italic mb-8 font-medium">"{movie.tagline}"</p>
              )}

              <div className="flex flex-wrap gap-2 mb-8">
                {movie.genres.map((genre) => (
                  <span key={genre.id} className="bg-zinc-900 border border-white/5 px-4 py-1.5 rounded-full text-xs font-medium text-zinc-300">
                    {genre.name}
                  </span>
                ))}
              </div>

              {/* Movie Info Table */}
              <div className="mt-12 bg-zinc-900/30 border border-white/5 rounded-3xl p-8">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Info className="w-5 h-5 text-emerald-500" />
                  Movie Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { label: 'Full Name', value: movie.title },
                    { label: 'Release Year', value: movie.release_date?.split('-')[0] },
                    { label: 'Language', value: 'Dual Audio (Hindi + English)' },
                    { label: 'Size', value: '450MB, 1.2GB, 2.5GB' },
                    { label: 'Quality', value: customData?.quality || '720p, 1080p Bluray' },
                    { label: 'Format', value: 'MKV' },
                    { label: 'Director', value: 'N/A' },
                    { label: 'Genres', value: movie.genres.map(g => g.name).join(', ') }
                  ].map((info, i) => (
                    <div key={i} className="flex items-center gap-4 py-2 border-b border-white/5 last:border-0">
                      <span className="text-zinc-500 text-sm font-bold uppercase tracking-widest min-w-[120px]">{info.label}</span>
                      <span className="text-zinc-200 text-sm font-medium">{info.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-12">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-emerald-500" />
                  Storyline
                </h3>
                <p className="text-zinc-400 text-lg leading-relaxed max-w-3xl bg-zinc-900/20 p-6 rounded-2xl border border-white/5 italic">
                  {movie.overview}
                </p>
              </div>

              {movie.credits?.cast && <CastList cast={movie.credits.cast} />}

              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-8 border-y border-white/5">
                <div>
                  <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Status</h4>
                  <p className="font-medium">{movie.status}</p>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Original Language</h4>
                  <p className="font-medium">{movie.spoken_languages[0]?.name || 'N/A'}</p>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Country</h4>
                  <p className="font-medium">{movie.production_countries[0]?.name || 'N/A'}</p>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Release Date</h4>
                  <p className="font-medium">{movie.release_date}</p>
                </div>
              </div>

              <div className="mt-12">
                <button 
                  onClick={() => setShowTrailer(true)}
                  disabled={!trailerId}
                  className={`flex items-center gap-3 bg-white text-black px-10 py-4 rounded-full font-bold hover:bg-emerald-500 hover:text-white transition-all shadow-xl shadow-white/5 ${!trailerId && 'opacity-50 cursor-not-allowed'}`}
                >
                  <Play className="w-6 h-6 fill-current" />
                  {trailerId ? 'Watch Trailer Now' : 'Trailer Unavailable'}
                </button>
              </div>

              {/* Download Section */}
              <div className="mt-16 bg-zinc-900/50 border border-white/5 rounded-3xl p-8">
                <h3 className="text-xl font-bold mb-8 flex items-center gap-2">
                  <Play className="w-6 h-6 text-emerald-500" />
                  Download Links
                </h3>
                <div className="grid gap-4">
                  {[
                    { q: '480p', s: '450MB', l: 'Dual Audio [Hindi + English]', url: customData?.downloadLinks?.['480p'] },
                    { q: '720p', s: '1.2GB', l: 'Dual Audio [Hindi + English]', url: customData?.downloadLinks?.['720p'] },
                    { q: '1080p', s: '2.5GB', l: 'Dual Audio [Hindi + English]', url: customData?.downloadLinks?.['1080p'] }
                  ].map((link, i) => (
                    <div key={i} className="flex flex-col md:flex-row items-center justify-between p-4 bg-zinc-950/50 border border-white/5 rounded-2xl hover:border-emerald-500/50 transition-all group">
                      <div className="flex items-center gap-4 mb-4 md:mb-0">
                        <div className="bg-emerald-500/10 text-emerald-500 px-4 py-2 rounded-xl font-bold text-sm">
                          {link.q}
                        </div>
                        <div>
                          <div className="font-bold text-sm">{link.l}</div>
                          <div className="text-xs text-zinc-500">Size: {link.s} • Format: MKV</div>
                        </div>
                      </div>
                      <a 
                        href={link.url || '#'} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className={`w-full md:w-auto text-center bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-2.5 rounded-full font-bold text-sm transition-all shadow-lg shadow-emerald-600/20 ${!link.url && 'opacity-50 cursor-not-allowed'}`}
                      >
                        {link.url ? 'Download Now' : 'Coming Soon'}
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              {/* Screenshots Section */}
              <div className="mt-16 bg-zinc-900/30 border border-white/5 rounded-3xl p-8">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <Share2 className="w-6 h-6 text-emerald-500" />
                    Screenshots
                  </h3>
                  <span className="text-xs text-zinc-500 font-bold uppercase tracking-widest">Click to Enlarge</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {customData?.screenshots?.some((s: string) => s) ? (
                    customData.screenshots.filter((s: string) => s).map((url: string, i: number) => (
                      <motion.div 
                        key={i} 
                        whileHover={{ scale: 1.02 }}
                        className="aspect-video rounded-2xl overflow-hidden border border-white/5 group cursor-zoom-in relative"
                      >
                        <img
                          src={url}
                          alt={`Screenshot ${i + 1}`}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <div className="bg-white/10 backdrop-blur-md p-3 rounded-full border border-white/20">
                            <Info className="w-6 h-6 text-white" />
                          </div>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    [1, 2, 3, 4, 5, 6].map((i) => (
                      <motion.div 
                        key={i} 
                        whileHover={{ scale: 1.02 }}
                        className="aspect-video rounded-2xl overflow-hidden border border-white/5 group cursor-zoom-in relative"
                      >
                        <img
                          src={`https://picsum.photos/seed/${movie.id + i}/800/450`}
                          alt={`Screenshot ${i}`}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <div className="bg-white/10 backdrop-blur-md p-3 rounded-full border border-white/20">
                            <Info className="w-6 h-6 text-white" />
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </div>

              <ReviewForm movieId={movie.id} movieTitle={movie.title} />

              <ReviewList movieId={movie.id} />
            </motion.div>
          </div>
        </div>
      </main>

      {/* Trailer Modal */}
      {showTrailer && trailerId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="relative w-full max-w-5xl aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl border border-white/10">
            <button 
              onClick={() => setShowTrailer(false)}
              className="absolute top-4 right-4 z-10 p-2 bg-black/50 hover:bg-black rounded-full transition-all text-white"
            >
              <X className="w-6 h-6" />
            </button>
            <iframe
              src={`https://www.youtube.com/embed/${trailerId}?autoplay=1`}
              title="YouTube video player"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default MovieDetails;
