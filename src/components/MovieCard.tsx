import React from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { motion } from 'motion/react';

interface MovieCardProps {
  movie: {
    id: number;
    title: string;
    poster_path: string;
    vote_average: number;
    release_date: string;
  };
}

import { movieService } from '../services/api';

const MovieCard: React.FC<MovieCardProps> = ({ movie }) => {
  const prefetchDetails = () => {
    // Prefetch movie details to populate cache
    movieService.getMovieDetails('tmdb', movie.id.toString()).catch(() => {});
  };

  const getMovieQuality = (id: number) => {
    const qualities = ['4K', '1080p', '720p'];
    return qualities[id % qualities.length];
  };

  return (
    <motion.div
      whileHover={{ y: -8 }}
      onMouseEnter={prefetchDetails}
      className="group relative aspect-[2/3] rounded-xl overflow-hidden cursor-pointer bg-zinc-900"
    >
      <Link to={`/movies/tmdb/${movie.id}`}>
        <img
          src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
          alt={movie.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
          loading="lazy"
        />
        <div className="absolute top-2 left-2 z-10 flex flex-col gap-1">
          <span className="bg-emerald-600 text-white text-[9px] font-bold px-2 py-0.5 rounded shadow-lg uppercase tracking-tighter">
            {getMovieQuality(movie.id)}
          </span>
          <span className="bg-sky-600 text-white text-[9px] font-bold px-2 py-0.5 rounded shadow-lg uppercase tracking-tighter">
            Dual Audio
          </span>
        </div>
        <div className="absolute top-2 right-2 z-10">
          <span className="bg-black/60 backdrop-blur-md text-white text-[9px] font-bold px-2 py-0.5 rounded border border-white/10">
            {movie.release_date?.split('-')[0]}
          </span>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
          <div className="flex items-center gap-1 text-yellow-400 mb-1">
            <Star className="w-3 h-3 fill-current" />
            <span className="text-xs font-bold">{movie.vote_average?.toFixed(1) || 'N/A'}</span>
          </div>
          <h3 className="font-bold text-sm line-clamp-1">{movie.title}</h3>
          <p className="text-[10px] text-zinc-400 uppercase tracking-wider mt-1">
            {movie.release_date?.split('-')[0]}
          </p>
        </div>
      </Link>
    </motion.div>
  );
};

export default MovieCard;
