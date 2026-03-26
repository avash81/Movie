import React, { useState, useEffect } from 'react';
import { User as UserIcon, Star, MessageSquare, Reply, Send } from 'lucide-react';
import { db, collection, query, where, onSnapshot, OperationType, handleFirestoreError, auth, setDoc, doc, serverTimestamp } from '../firebase';

interface Review {
  id: string;
  userName: string;
  userPhoto?: string;
  rating: number;
  comment: string;
  createdAt: any;
}

interface ReviewReply {
  id: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  comment: string;
  createdAt: any;
}

interface ReviewListProps {
  movieId: number;
}

const ReplySection: React.FC<{ reviewId: string }> = ({ reviewId }) => {
  const [replies, setReplies] = useState<ReviewReply[]>([]);
  const [newReply, setNewReply] = useState('');
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const repliesRef = collection(db, 'reviews', reviewId, 'replies');
    const q = query(repliesRef);

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const repliesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ReviewReply[];
      
      setReplies(repliesData.sort((a, b) => {
        const dateA = a.createdAt?.seconds || 0;
        const dateB = b.createdAt?.seconds || 0;
        return dateA - dateB; // Oldest first for replies
      }));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `reviews/${reviewId}/replies`);
    });

    return () => unsubscribe();
  }, [reviewId]);

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !newReply.trim()) return;

    setSubmitting(true);
    try {
      const replyRef = doc(collection(db, 'reviews', reviewId, 'replies'));
      await setDoc(replyRef, {
        userId: auth.currentUser.uid,
        userName: auth.currentUser.displayName || 'Anonymous',
        userPhoto: auth.currentUser.photoURL || '',
        comment: newReply.trim(),
        createdAt: serverTimestamp()
      });
      setNewReply('');
      setShowReplyInput(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `reviews/${reviewId}/replies`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-4 ml-8 space-y-4">
      {replies.map((reply) => (
        <div key={reply.id} className="bg-zinc-950/30 border border-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-full overflow-hidden border border-white/10">
              {reply.userPhoto ? (
                <img src={reply.userPhoto} alt={reply.userName} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-emerald-600/20 flex items-center justify-center">
                  <UserIcon className="w-3 h-3 text-emerald-500" />
                </div>
              )}
            </div>
            <span className="text-sm font-bold">{reply.userName}</span>
            <span className="text-[10px] text-zinc-500">
              {reply.createdAt?.toDate ? reply.createdAt.toDate().toLocaleDateString() : 'Just now'}
            </span>
          </div>
          <p className="text-sm text-zinc-400">{reply.comment}</p>
        </div>
      ))}

      {auth.currentUser ? (
        <div className="mt-2">
          {!showReplyInput ? (
            <button 
              onClick={() => setShowReplyInput(true)}
              className="text-xs text-emerald-500 hover:text-emerald-400 flex items-center gap-1 transition-colors"
            >
              <Reply className="w-3 h-3" />
              Reply to this review
            </button>
          ) : (
            <form onSubmit={handleSubmitReply} className="flex gap-2">
              <input
                type="text"
                placeholder="Write a reply..."
                className="flex-1 bg-zinc-950 border border-white/10 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 text-white"
                value={newReply}
                onChange={(e) => setNewReply(e.target.value)}
              />
              <button
                type="submit"
                disabled={submitting || !newReply.trim()}
                className="bg-emerald-600 hover:bg-emerald-500 text-white p-1.5 rounded-lg transition-all disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setShowReplyInput(false)}
                className="text-xs text-zinc-500 hover:text-zinc-400"
              >
                Cancel
              </button>
            </form>
          )}
        </div>
      ) : (
        <p className="text-[10px] text-zinc-500 italic">Sign in to reply to reviews</p>
      )}
    </div>
  );
};

const ReviewList: React.FC<ReviewListProps> = ({ movieId }) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const reviewsRef = collection(db, 'reviews');
    const q = query(reviewsRef, where('movieId', '==', movieId));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reviewsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Review[];
      
      setReviews(reviewsData.sort((a, b) => {
        const dateA = a.createdAt?.seconds || 0;
        const dateB = b.createdAt?.seconds || 0;
        return dateB - dateA;
      }));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'reviews');
    });

    return () => unsubscribe();
  }, [movieId]);

  if (loading) {
    return (
      <div className="mt-12 space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-32 bg-zinc-900 rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="mt-12">
      <h3 className="text-2xl font-bold mb-8 flex items-center gap-2">
        <MessageSquare className="w-6 h-6 text-emerald-500" />
        User Reviews
      </h3>
      
      {reviews.length === 0 ? (
        <div className="bg-zinc-900/50 border border-white/5 rounded-2xl p-8 text-center">
          <p className="text-zinc-500">No reviews yet. Be the first to share your thoughts!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {reviews.map((review) => (
            <div key={review.id} className="bg-zinc-900/50 border border-white/5 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-white/10">
                    {review.userPhoto ? (
                      <img src={review.userPhoto} alt={review.userName} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-emerald-600/20 flex items-center justify-center">
                        <UserIcon className="w-5 h-5 text-emerald-500" />
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold">{review.userName}</h4>
                    <p className="text-xs text-zinc-500">
                      {review.createdAt?.toDate ? review.createdAt.toDate().toLocaleDateString() : 'Just now'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-yellow-400">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="font-bold">{review.rating}</span>
                </div>
              </div>
              <p className="text-zinc-400 leading-relaxed">
                {review.comment}
              </p>

              <ReplySection reviewId={review.id} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReviewList;
