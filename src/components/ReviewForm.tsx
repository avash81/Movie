import React, { useState } from 'react';
import { Star, Send } from 'lucide-react';
import { auth, db, collection, setDoc, doc, serverTimestamp, OperationType, handleFirestoreError } from '../firebase';

interface ReviewFormProps {
  movieId: number;
  movieTitle: string;
}

const ReviewForm: React.FC<ReviewFormProps> = ({ movieId, movieTitle }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [hover, setHover] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0 || !comment.trim() || !auth.currentUser) {
      if (!auth.currentUser) setMessage({ type: 'error', text: 'Please sign in to post a review.' });
      return;
    }
    
    setSubmitting(true);
    setMessage(null);
    try {
      const reviewRef = doc(collection(db, 'reviews'));
      await setDoc(reviewRef, {
        movieId: movieId || 0,
        movieTitle: movieTitle || 'Unknown Movie',
        userId: auth.currentUser.uid,
        userName: auth.currentUser.displayName || 'Anonymous',
        userPhoto: auth.currentUser.photoURL || '',
        rating,
        comment: comment.trim(),
        createdAt: serverTimestamp()
      });
      
      setRating(0);
      setComment('');
      setMessage({ type: 'success', text: 'Review posted successfully!' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'reviews');
      setMessage({ type: 'error', text: 'Failed to post review. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-12 bg-zinc-900/40 border border-white/5 rounded-3xl p-8">
      <h3 className="text-xl font-bold mb-6">Write a Review</h3>
      
      {message && (
        <div className={`mb-6 p-4 rounded-2xl text-sm font-medium ${
          message.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
        }`}>
          {message.text}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex items-center gap-2">
          {[...Array(10)].map((_, i) => {
            const starValue = i + 1;
            return (
              <button
                key={starValue}
                type="button"
                className="focus:outline-none transition-transform hover:scale-110"
                onClick={() => setRating(starValue)}
                onMouseEnter={() => setHover(starValue)}
                onMouseLeave={() => setHover(0)}
                disabled={submitting}
              >
                <Star
                  className={`w-6 h-6 ${
                    starValue <= (hover || rating)
                      ? 'text-yellow-400 fill-current'
                      : 'text-zinc-700'
                  }`}
                />
              </button>
            );
          })}
          <span className="ml-4 text-sm font-bold text-zinc-400">
            {rating > 0 ? `${rating}/10` : 'Select Rating'}
          </span>
        </div>

        <div className="relative">
          <textarea
            placeholder="Share your thoughts about this movie..."
            className="w-full bg-zinc-950/50 border border-white/10 rounded-2xl p-4 min-h-[120px] focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-white"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            disabled={submitting}
          />
        </div>

        <button
          type="submit"
          disabled={rating === 0 || !comment.trim() || submitting}
          className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:hover:bg-emerald-600 text-white px-8 py-3 rounded-full font-bold transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/20"
        >
          <Send className="w-4 h-4" />
          {submitting ? 'Posting...' : 'Post Review'}
        </button>
      </form>
    </div>
  );
};

export default ReviewForm;
