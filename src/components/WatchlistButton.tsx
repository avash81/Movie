import React, { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { auth, db, doc, getDoc, setDoc, deleteDoc, serverTimestamp, OperationType, handleFirestoreError } from '../firebase';

interface WatchlistButtonProps {
  movie: {
    id: number;
    title: string;
    poster_path: string;
    vote_average: number;
    release_date: string;
  };
}

const WatchlistButton: React.FC<WatchlistButtonProps> = ({ movie }) => {
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const checkWatchlist = async () => {
      if (!auth.currentUser || !movie?.id) {
        setLoading(false);
        return;
      }

      try {
        const watchlistRef = doc(db, 'users', auth.currentUser.uid, 'watchlist', movie.id.toString());
        const docSnap = await getDoc(watchlistRef);
        setIsInWatchlist(docSnap.exists());
      } catch (error) {
        console.error('Error checking watchlist:', error);
      } finally {
        setLoading(false);
      }
    };

    checkWatchlist();
  }, [movie?.id]);

  const toggleWatchlist = async () => {
    if (!auth.currentUser) {
      navigate('/auth');
      return;
    }

    if (!movie?.id) return;

    const watchlistRef = doc(db, 'users', auth.currentUser.uid, 'watchlist', movie.id.toString());
    
    try {
      if (isInWatchlist) {
        await deleteDoc(watchlistRef);
        setIsInWatchlist(false);
      } else {
        await setDoc(watchlistRef, {
          movieId: movie.id || 0,
          title: movie.title || 'Unknown Title',
          poster_path: movie.poster_path || '',
          vote_average: movie.vote_average || 0,
          release_date: movie.release_date || '',
          addedAt: serverTimestamp(),
          userId: auth.currentUser.uid
        });
        setIsInWatchlist(true);
      }
    } catch (error) {
      handleFirestoreError(error, isInWatchlist ? OperationType.DELETE : OperationType.CREATE, `users/${auth.currentUser.uid}/watchlist/${movie.id}`);
    }
  };

  if (loading) {
    return (
      <div className="w-full py-3 rounded-xl bg-zinc-900 animate-pulse flex items-center justify-center">
        <div className="w-5 h-5 bg-zinc-800 rounded-full" />
      </div>
    );
  }

  return (
    <button
      onClick={toggleWatchlist}
      className={`w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 border ${
        isInWatchlist
          ? 'bg-emerald-600/10 text-emerald-500 border-emerald-500/20'
          : 'bg-emerald-600 hover:bg-emerald-500 text-white border-transparent'
      }`}
    >
      <Heart className={`w-5 h-5 ${isInWatchlist ? 'fill-current' : ''}`} />
      {isInWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
    </button>
  );
};

export default WatchlistButton;
