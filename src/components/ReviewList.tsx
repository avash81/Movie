import React, { useState, useEffect } from 'react';
import { User as UserIcon, Star, MessageSquare } from 'lucide-react';
import { db, collection, query, where, onSnapshot, OperationType, handleFirestoreError } from '../firebase';

interface Review {
  id: string;
  userName: string;
  userPhoto?: string;
  rating: number;
  comment: string;
  createdAt: any;
}

interface ReviewListProps {
  movieId: number;
}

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
      
      // Sort by date manually if needed, or use orderBy in query (requires index)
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReviewList;
