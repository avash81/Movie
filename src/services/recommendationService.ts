import { GoogleGenAI, Type } from "@google/genai";
import { db, collection, getDocs, query, where } from '../firebase';

const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const recommendationService = {
  async getRecommendations(userId: string) {
    try {
      const ai = getAI();
      if (!ai) {
        console.warn('Gemini API key is not configured. Recommendations will be disabled.');
        return [];
      }

      // 1. Fetch user's watchlist
      const watchlistQuery = query(collection(db, 'users', userId, 'watchlist'));
      const watchlistSnap = await getDocs(watchlistQuery);
      const watchlistMovies = watchlistSnap.docs.map(doc => doc.data().title);

      // 2. Fetch user's reviews
      const reviewsQuery = query(collection(db, 'reviews'), where('userId', '==', userId));
      const reviewsSnap = await getDocs(reviewsQuery);
      const reviewedMovies = reviewsSnap.docs.map(doc => ({
        title: doc.data().movieTitle,
        rating: doc.data().rating
      }));

      if (watchlistMovies.length === 0 && reviewedMovies.length === 0) {
        return [];
      }

      // 3. Use Gemini to get recommendations
      const prompt = `Based on the following user preferences, suggest 5 movies they might like.
      Watchlist: ${watchlistMovies.join(', ')}
      Reviews: ${reviewedMovies.map(m => `${m.title} (${m.rating}/10)`).join(', ')}
      
      Provide the recommendations in JSON format with title, reason, and tmdbId (if known).`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                reason: { type: Type.STRING },
                tmdbId: { type: Type.STRING }
              },
              required: ["title", "reason"]
            }
          }
        }
      });

      return JSON.parse(response.text);
    } catch (error) {
      console.error('Error getting recommendations:', error);
      return [];
    }
  }
};
