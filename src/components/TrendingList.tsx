import React from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Star } from 'lucide-react';
import { motion } from 'motion/react';

interface TrendingListProps {
  movies: any[];
}

const TrendingList: React.FC<TrendingListProps> = ({ movies }) => {
  return (
    <div className="mt-12">
      <h3 className="text-2xl font-bold mb-8 flex items-center gap-2">
        <TrendingUp className="w-6 h-6 text-emerald-500" />
        Trending This Week
      </h3>
      
      <div className="flex gap-6 overflow-x-auto pb-6 scrollbar-hide">
        {movies.map((movie) => (
          <motion.div
            key={movie.id}
            whileHover={{ scale: 1.05 }}
            className="flex-shrink-0 w-48 group cursor-pointer"
          >
            <Link to={`/movies/tmdb/${movie.id}`}>
              <div className="aspect-[2/3] rounded-2xl overflow-hidden bg-zinc-900 border border-white/5 mb-3 relative">
                <img
                  src={`https://image.tmdb.org/t/p/w342${movie.poster_path}`}
                  alt={movie.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg flex items-center gap-1 border border-white/10">
                  <Star className="w-3 h-3 text-yellow-400 fill-current" />
                  <span className="text-[10px] font-bold">{movie.vote_average?.toFixed(1) || 'N/A'}</span>
                </div>
              </div>
              <h4 className="font-bold text-sm line-clamp-1 group-hover:text-emerald-400 transition-colors">{movie.title}</h4>
              <p className="text-xs text-zinc-500">{movie.release_date?.split('-')[0]}</p>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default TrendingList;
