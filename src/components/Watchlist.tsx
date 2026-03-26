import React, { useState, useEffect } from 'react';
import { movieService } from '../services/api';
import MovieCard from './MovieCard';
import { Heart, ArrowLeft } from 'lucide-react';
import { auth, db, collection, onSnapshot, OperationType, handleFirestoreError } from '../firebase';
import Navbar from './Navbar';
import Footer from './Footer';
import { Link } from 'react-router-dom';

const Watchlist = () => {
  const [watchlist, setWatchlist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) {
      setLoading(false);
      return;
    }

    const watchlistRef = collection(db, 'users', auth.currentUser.uid, 'watchlist');
    const unsubscribe = onSnapshot(watchlistRef, (snapshot) => {
      const items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setWatchlist(items);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${auth.currentUser?.uid}/watchlist`);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!auth.currentUser) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 pt-24 pb-12 text-center">
          <div className="mb-8 text-left">
            <Link to="/" className="inline-flex items-center gap-2 text-zinc-500 hover:text-emerald-500 transition-colors group">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Back to Home
            </Link>
          </div>
          <h1 className="text-4xl font-bold mb-8">My Watchlist</h1>
          <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-12">
            <p className="text-zinc-500 text-lg mb-6">Please sign in to view your watchlist.</p>
            <Link to="/auth" className="bg-emerald-600 text-white px-8 py-3 rounded-full font-bold hover:bg-emerald-500 transition-all inline-block">
              Sign In
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 pt-24 pb-12">
        <div className="mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-zinc-500 hover:text-emerald-500 transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>
        </div>
        <h1 className="text-4xl font-bold mb-8 flex items-center gap-3">
          <Heart className="w-8 h-8 text-emerald-500 fill-current" />
          My Watchlist
        </h1>
 
        {watchlist.length === 0 ? (
          <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-12 text-center">
            <p className="text-zinc-500 text-lg mb-6">Your watchlist is empty. Start adding some movies!</p>
            <button 
              onClick={() => window.location.href = '/'}
              className="bg-emerald-600 text-white px-8 py-3 rounded-full font-bold hover:bg-emerald-500 transition-all"
            >
              Browse Movies
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {watchlist.map((item) => (
              <MovieCard 
                key={item.id} 
                movie={{
                  id: item.movieId,
                  title: item.title,
                  poster_path: item.poster_path,
                  vote_average: item.vote_average || 0,
                  release_date: item.release_date || ''
                }} 
              />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Watchlist;
