import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { auth, db, collection, query, where, onSnapshot, OperationType, handleFirestoreError } from '../firebase';
import Navbar from './Navbar';
import Footer from './Footer';
import { Link } from 'react-router-dom';

const UserReviews = () => {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) {
      setLoading(false);
      return;
    }

    const reviewsRef = collection(db, 'reviews');
    const q = query(reviewsRef, where('userId', '==', auth.currentUser.uid));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setReviews(items.sort((a: any, b: any) => {
        const dateA = a.createdAt?.seconds || 0;
        const dateB = b.createdAt?.seconds || 0;
        return dateB - dateA;
      }));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'reviews');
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
          <h1 className="text-4xl font-bold mb-8">My Reviews</h1>
          <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-12">
            <p className="text-zinc-500 text-lg mb-6">Please sign in to view your reviews.</p>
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
          <MessageSquare className="w-8 h-8 text-emerald-500" />
          My Reviews
        </h1>
 
        {reviews.length === 0 ? (
          <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-12 text-center">
            <p className="text-zinc-500 text-lg mb-6">You haven't written any reviews yet.</p>
            <button 
              onClick={() => window.location.href = '/'}
              className="bg-emerald-600 text-white px-8 py-3 rounded-full font-bold hover:bg-emerald-500 transition-all"
            >
              Browse Movies
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {reviews.map((review) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-zinc-900/50 border border-white/5 rounded-3xl p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold">{review.movieTitle}</h3>
                  <div className="flex items-center gap-1 bg-emerald-500/10 text-emerald-500 px-3 py-1 rounded-full text-sm font-bold">
                    <Star className="w-4 h-4 fill-current" />
                    {review.rating}/10
                  </div>
                </div>
                <p className="text-zinc-400 leading-relaxed">{review.comment}</p>
                <div className="mt-4 text-xs text-zinc-600">
                  Reviewed on {review.createdAt?.toDate ? review.createdAt.toDate().toLocaleDateString() : 'Just now'}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default UserReviews;
