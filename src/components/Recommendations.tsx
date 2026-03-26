import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, Info } from 'lucide-react';
import { motion } from 'motion/react';
import { auth } from '../firebase';
import { recommendationService } from '../services/recommendationService';
import { Link } from 'react-router-dom';

const Recommendations = () => {
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecommendations = async () => {
      if (!auth.currentUser) {
        setLoading(false);
        return;
      }

      try {
        const data = await recommendationService.getRecommendations(auth.currentUser.uid);
        setRecommendations(data);
      } catch (error) {
        console.error('Error fetching recommendations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, []);

  if (loading) {
    return (
      <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-12 text-center">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-zinc-500">AI is analyzing your taste...</p>
      </div>
    );
  }

  if (recommendations.length === 0) {
    return null;
  }

  return (
    <section className="mt-24">
      <div className="flex items-center justify-between mb-12">
        <div>
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-emerald-500" />
            AI Recommendations
          </h2>
          <p className="text-zinc-500 mt-2">Based on your watchlist and reviews.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {recommendations.map((rec, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8 hover:border-emerald-500/50 transition-all group relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Sparkles className="w-12 h-12 text-emerald-500" />
            </div>
            
            <h3 className="text-2xl font-bold mb-4 group-hover:text-emerald-400 transition-colors">{rec.title}</h3>
            <p className="text-zinc-400 text-sm leading-relaxed mb-8 italic">
              "{rec.reason}"
            </p>

            <div className="flex items-center justify-between mt-auto">
              {rec.tmdbId ? (
                <Link
                  to={`/movies/tmdb/${rec.tmdbId}`}
                  className="flex items-center gap-2 text-emerald-500 font-bold hover:gap-3 transition-all"
                >
                  View Details
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <div className="flex items-center gap-2 text-zinc-500 text-xs italic">
                  <Info className="w-4 h-4" />
                  Search for this movie
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default Recommendations;
