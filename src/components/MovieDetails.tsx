import React, { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { Star, Play, ArrowLeft, Share2, MessageSquare, Info, X } from 'lucide-react';
import { movieService } from '../services/api';
import { Helmet } from 'react-helmet-async';
import { db, collection, query, where, getDocs } from '../firebase';
import Navbar from './Navbar';
import Footer from './Footer';
import ReviewList from './ReviewList';
import WatchlistButton from './WatchlistButton';
import CastList from './CastList';
import ReviewForm from './ReviewForm';
import { MovieDetailSkeleton } from './MovieDetailSkeleton';
import { getCached, setCache } from '../utils/apiCache';
import { LazyImage } from './LazyImage';

interface MovieDetails {
  id: number;
  title: string;
  overview: string;
  poster_path?: string;
  backdrop_path?: string;
  vote_average?: number;
  release_date?: string;
  runtime?: number;
  genres?: { id: number; name: string }[];
  tagline?: string;
  status?: string;
  budget?: number;
  revenue?: number;
  homepage?: string;
  production_companies?: { id: number; name: string; logo_path: string | null }[];
  production_countries?: { name: string }[];
  spoken_languages?: { name: string }[];
  credits?: {
    cast: { id: number; name: string; character: string; profile_path: string | null }[];
  };
  videos?: {
    results: { type: string; site: string; key: string }[];
  };
  images?: {
    backdrops: { file_path: string }[];
  };
}

const MovieDetails = () => {
  const { source, externalId } = useParams<{ source: string; externalId: string }>();
  const location = useLocation();
  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [customData, setCustomData] = useState<any>(null);
  const [trailerId, setTrailerId] = useState<string | null>(null);
  const [showTrailer, setShowTrailer] = useState(false);

  useEffect(() => {
    const fetchMovieDetails = async () => {
      if (!source || !externalId) return;
      
      const cacheKey = `${source}-${externalId}`;
      const cached = getCached(cacheKey);

      const processMovieData = async (movieData: MovieDetails) => {
        setMovie(movieData);
        
        // Fetch custom data in background
        getDocs(query(collection(db, 'custom_movies'), where('tmdbId', '==', externalId)))
          .then(customSnap => {
            if (!customSnap.empty) {
              setCustomData(customSnap.docs[0].data());
            }
          })
          .catch(err => console.error('Error fetching custom data:', err));

        let tid = null;
        if (movieData.videos?.results) {
          const trailer = movieData.videos.results.find((v: any) => 
            v.type === 'Trailer' && v.site === 'YouTube'
          );
          if (trailer) tid = trailer.key;
        }

        if (!tid && movieData.title) {
          try {
            const trailerRes = await movieService.getTrailer(movieData.title);
            tid = trailerRes.data.videoId;
          } catch (e) {
            console.error('Failed to fetch YouTube trailer:', e);
          }
        }
        setTrailerId(tid);
      };

      if (cached) {
        processMovieData(cached);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const movieRes = await movieService.getMovieDetails(source, externalId);
        const movieData = movieRes.data;
        if (!movieData) {
          setError('Movie not found');
          setLoading(false);
          return;
        }
        setCache(cacheKey, movieData);
        await processMovieData(movieData);
      } catch (err: any) {
        console.error('Error fetching movie details:', err);
        setError(err.response?.data?.error || 'Failed to load movie details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchMovieDetails();
    window.scrollTo(0, 0);
  }, [source, externalId]);

  useEffect(() => {
    if (location.state?.autoplayTrailer && trailerId) {
      setShowTrailer(true);
    }
  }, [location.state, trailerId]);

  const handleShare = async () => {
    if (!movie) return;
    try {
      if (navigator.share) {
        await navigator.share({ title: movie.title, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        alert('Link copied to clipboard!');
      }
    } catch (err) {
      console.error('Error sharing:', err);
    }
  };

  if (loading) return <MovieDetailSkeleton />;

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
    <div className="min-h-screen bg-zinc-950 text-zinc-100 overflow-x-hidden page-enter">
      <Navbar />
      <Helmet>
        <title>{movie.title} - MovieVerse</title>
        <meta name="description" content={movie.overview} />
      </Helmet>

      {/* Backdrop */}
      <div className="relative h-[50vh] md:h-[80vh] w-full overflow-hidden">
        <div className="absolute inset-0">
          <LazyImage
            src={movie.backdrop_path ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}` : null}
            alt={movie.title}
            className="w-full h-full object-cover"
            style={{}}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-transparent to-transparent" />
        </div>

        <div className="absolute top-20 md:top-24 left-4 md:left-8 z-40">
          <Link to="/" className="flex items-center gap-2 bg-black/40 hover:bg-black/60 backdrop-blur-md px-4 py-2 rounded-full transition-all border border-white/10 group text-sm">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back
          </Link>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-[1440px] mx-auto px-4 -mt-32 relative z-10 pb-24">
        <div className="movie-detail-grid">
          {/* LEFT COLUMN — STICKY */}
          <div className="movie-detail-left">
            {/* Movie Poster */}
            <div className="movie-poster-wrapper">
              <LazyImage
                src={movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : null}
                alt={movie.title}
                className="w-full rounded-2xl shadow-2xl shadow-black/50 border border-white/10"
                style={{ aspectRatio: '2/3' }}
              />
            </div>

            {/* Rating badge */}
            <div className="rating-badge flex items-center justify-center gap-2 bg-white/5 rounded-lg p-3 border border-white/10">
              <Star className="w-5 h-5 text-yellow-400 fill-current" />
              <span className="text-white font-bold text-lg">{movie.vote_average?.toFixed(1) || 'N/A'}</span>
              <span className="text-zinc-500 text-sm">/ 10</span>
            </div>

            <WatchlistButton movie={movie} />
            <button 
              onClick={handleShare}
              className="w-full bg-white/5 hover:bg-white/10 text-white py-3 rounded-xl font-bold transition-all border border-white/10 flex items-center justify-center gap-2"
            >
              <Share2 className="w-5 h-5" />
              Share Movie
            </button>

            {/* Quick info cards */}
            <div className="quick-info-card bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col gap-3">
              {[
                { label: 'Release Year', value: movie.release_date?.split('-')[0] || 'N/A' },
                { label: 'Duration', value: movie.runtime ? `${Math.floor(movie.runtime/60)}h ${movie.runtime%60}m` : 'N/A' },
                { label: 'Language', value: movie.spoken_languages?.[0]?.name || 'N/A' },
                { label: 'Status', value: movie.status || 'N/A' },
                { label: 'Budget', value: movie.budget ? `$${(movie.budget / 1000000).toFixed(1)}M` : 'N/A' },
                { label: 'Revenue', value: movie.revenue ? `$${(movie.revenue / 1000000).toFixed(1)}M` : 'N/A' },
              ].map(item => (
                <div key={item.label} className="flex justify-between items-center">
                  <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider">{item.label}</span>
                  <span className="text-white text-xs font-bold">{item.value}</span>
                </div>
              ))}
            </div>

            {/* Production Companies */}
            {movie.production_companies && movie.production_companies.length > 0 && (
              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Production</h4>
                <div className="flex flex-wrap gap-3">
                  {movie.production_companies.slice(0, 3).map(company => (
                    <div key={company.id} className="text-[10px] text-zinc-300 font-medium">
                      {company.name}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Genres */}
            <div className="flex flex-wrap gap-2">
              {movie.genres?.map(genre => genre && (
                <span key={genre.id} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-zinc-300 text-[10px] font-bold uppercase tracking-tighter">
                  {genre.name}
                </span>
              ))}
            </div>

            {movie.homepage && (
              <a 
                href={movie.homepage} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-center text-[10px] font-bold text-emerald-500 hover:text-emerald-400 transition-colors uppercase tracking-widest"
              >
                Official Website
              </a>
            )}
          </div>

          {/* RIGHT COLUMN — scrollable content */}
          <div className="flex flex-col min-w-0">
            <h1 className="text-3xl md:text-6xl font-bold mb-4 tracking-tight leading-tight">{movie.title}</h1>
            {movie.tagline && <p className="text-lg md:text-xl text-emerald-400 italic mb-8 font-medium">"{movie.tagline}"</p>}
            
            <p className="text-zinc-400 text-base md:text-lg leading-relaxed bg-zinc-900/20 p-6 rounded-2xl border border-white/5 italic mb-12">
              {movie.overview}
            </p>

            {movie.credits?.cast && <CastList cast={movie.credits.cast} />}

            <div className="mt-12">
              <button 
                onClick={() => setShowTrailer(true)}
                disabled={!trailerId}
                className={`w-full md:w-auto flex items-center justify-center gap-3 bg-white text-black px-10 py-4 rounded-full font-bold hover:bg-emerald-500 hover:text-white transition-all shadow-xl shadow-white/5 ${!trailerId && 'opacity-50 cursor-not-allowed'}`}
              >
                <Play className="w-6 h-6 fill-current" />
                {trailerId ? 'Watch Trailer Now' : 'Trailer Unavailable'}
              </button>
            </div>
          </div>
        </div>

        {/* FULL WIDTH SECTIONS — Outside the sidebar grid to fill space */}
        <div className="space-y-12 mt-12">
          {/* Download Section */}
          <section className="bg-zinc-900/50 border border-white/5 rounded-3xl p-6 md:p-10">
            <h3 className="text-2xl font-bold mb-8 flex items-center gap-3">
              <Play className="w-8 h-8 text-emerald-500" />
              Download Links
            </h3>
            <div className="grid gap-4">
              {[
                { q: '480p', s: '450MB', l: 'Dual Audio [Hindi + English]', url: customData?.downloadLinks?.['480p'] },
                { q: '720p', s: '1.2GB', l: 'Dual Audio [Hindi + English]', url: customData?.downloadLinks?.['720p'] },
                { q: '1080p', s: '2.5GB', l: 'Dual Audio [Hindi + English]', url: customData?.downloadLinks?.['1080p'] }
              ].map((link, i) => (
                <div key={i} className="flex flex-col sm:flex-row items-center justify-between p-6 bg-zinc-950/50 border border-white/5 rounded-2xl hover:border-emerald-500/50 transition-all gap-6">
                  <div className="flex items-center gap-6 w-full sm:w-auto overflow-hidden">
                    <div className="bg-emerald-500/10 text-emerald-500 px-6 py-3 rounded-xl font-bold text-lg shrink-0">
                      {link.q}
                    </div>
                    <div className="overflow-hidden">
                      <div className="font-bold text-lg truncate">{link.l}</div>
                      <div className="text-sm text-zinc-500 truncate">Size: {link.s} • Format: MKV • High Speed Server</div>
                    </div>
                  </div>
                  <a 
                    href={link.url || '#'} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className={`w-full sm:w-auto text-center bg-emerald-600 hover:bg-emerald-500 text-white px-10 py-3.5 rounded-full font-bold text-base transition-all shadow-lg shadow-emerald-600/20 ${!link.url && 'opacity-50 cursor-not-allowed'} shrink-0`}
                  >
                    {link.url ? 'Download Now' : 'Coming Soon'}
                  </a>
                </div>
              ))}
            </div>
          </section>

          {/* Screenshots Section */}
          <section className="bg-zinc-900/30 border border-white/5 rounded-3xl p-6 md:p-10">
            <h3 className="text-2xl font-bold mb-8 flex items-center gap-3">
              <Share2 className="w-8 h-8 text-emerald-500" />
              Screenshots
            </h3>
            <div className="screenshots-grid">
              {Array.isArray(customData?.screenshots) && customData.screenshots.some((s: string) => s) ? (
                customData.screenshots.filter((s: string) => s).map((url: string, i: number) => (
                  <div key={i}>
                    <LazyImage src={url} alt={`Screenshot ${i + 1}`} className="aspect-video rounded-2xl border border-white/5" style={{}} />
                  </div>
                ))
              ) : movie?.images?.backdrops && movie.images.backdrops.length > 0 ? (
                movie.images.backdrops.slice(0, 6).map((img: any, i: number) => (
                  <div key={i}>
                    <LazyImage 
                      src={`https://image.tmdb.org/t/p/w780${img.file_path}`} 
                      alt={`Screenshot ${i + 1}`} 
                      className="aspect-video rounded-2xl border border-white/5" 
                      style={{}} 
                    />
                  </div>
                ))
              ) : (
                [1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i}>
                    <LazyImage src={`https://picsum.photos/seed/${(movie?.id || 0) + i}/800/450`} alt={`Screenshot ${i}`} className="aspect-video rounded-2xl border border-white/5" style={{}} />
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Reviews Section */}
          <section id="reviews-section">
            <ReviewForm movieId={movie.id} movieTitle={movie.title} />
            <ReviewList movieId={movie.id} />
          </section>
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
