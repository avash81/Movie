import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import cors from "cors";
import rateLimit from 'express-rate-limit';
import NodeCache from 'node-cache';

dotenv.config();

console.log("--------------------------------------------------");
console.log("MOVIEVERSE SERVER STARTING...");
console.log("TMDB_API_KEY:", process.env.TMDB_API_KEY ? "FOUND" : "MISSING");
console.log("GEMINI_API_KEY:", process.env.GEMINI_API_KEY ? "FOUND" : "MISSING");
console.log("--------------------------------------------------");

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Trust proxy for rate limiting behind Nginx
  app.set('trust proxy', 1);

  // Caching layer (1 hour TTL)
  const cache = new NodeCache({ stdTTL: 3600 });

  // Rate limiter
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: { error: 'Too many requests, please try again later.' },
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    validate: { xForwardedForHeader: false }, // Trust the proxy's X-Forwarded-For header
  });

  app.use(cors());
  app.use(express.json());
  app.use('/api', limiter);

  // Middleware for caching
  const cacheMiddleware = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const key = req.originalUrl;
    const cachedResponse = cache.get(key);
    if (cachedResponse) {
      return res.json(cachedResponse);
    }
    next();
  };

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "MovieVerse API is running", timestamp: new Date().toISOString() });
  });

  app.get("/test", (req, res) => {
    res.send("Server is working");
  });

  // Proxy to TMDB/OMDB or handle movie logic
  app.get("/api/movies/search", cacheMiddleware, async (req, res) => {
    const { query, genre, year } = req.query;
    const TMDB_API_KEY = process.env.TMDB_API_KEY;
    
    if (!TMDB_API_KEY || TMDB_API_KEY === 'MY_TMDB_API_KEY') {
      return res.status(500).json({ error: "TMDB_API_KEY is not configured. Please set it in your .env file." });
    }

    try {
      let url = "";
      
      if (query === 'trending') {
        url = `https://api.themoviedb.org/3/trending/movie/day?api_key=${TMDB_API_KEY}`;
      } else if (query === 'popular') {
        url = `https://api.themoviedb.org/3/movie/popular?api_key=${TMDB_API_KEY}`;
      } else if (genre || year) {
        url = `https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_API_KEY}&sort_by=popularity.desc`;
        if (genre && genre !== 'all') url += `&with_genres=${genre}`;
        if (year && year !== 'all') url += `&primary_release_year=${year}`;
      } else if (query) {
        url = `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query as string)}`;
      } else {
        // Default to popular if no query/genre/year
        url = `https://api.themoviedb.org/3/movie/popular?api_key=${TMDB_API_KEY}`;
      }

      const response = await fetch(url);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return res.status(response.status).json({ 
          error: errorData.status_message || `TMDB API responded with status: ${response.status}`,
          status: response.status
        });
      }
      
      const data = await response.json();
      cache.set(req.originalUrl, data);
      res.json(data);
    } catch (error: any) {
      console.error('Search error:', error);
      res.status(500).json({ error: error.message || "Failed to fetch from TMDB" });
    }
  });

  app.get("/api/movies/:source/:id", cacheMiddleware, async (req, res) => {
    const { source, id } = req.params;
    const TMDB_API_KEY = process.env.TMDB_API_KEY;
    const OMDB_API_KEY = process.env.OMDB_API_KEY;

    try {
      let data;
      if (source === 'tmdb') {
        if (!TMDB_API_KEY) throw new Error("TMDB_API_KEY missing");
        const response = await fetch(`https://api.themoviedb.org/3/movie/${id}?api_key=${TMDB_API_KEY}&append_to_response=credits,videos,images`);
        if (!response.ok) {
          return res.status(response.status).json({ error: `TMDB API responded with status: ${response.status}` });
        }
        data = await response.json();
      } else if (source === 'omdb') {
        if (!OMDB_API_KEY) throw new Error("OMDB_API_KEY missing");
        const response = await fetch(`http://www.omdbapi.com/?apikey=${OMDB_API_KEY}&i=${id}`);
        if (!response.ok) {
          return res.status(response.status).json({ error: `OMDB API responded with status: ${response.status}` });
        }
        data = await response.json();
      } else {
        return res.status(400).json({ error: "Invalid source" });
      }
      cache.set(req.originalUrl, data);
      res.json(data);
    } catch (error: any) {
      console.error('Movie details error:', error);
      res.status(500).json({ error: error.message || "Failed to fetch movie details" });
    }
  });

  app.get("/api/trailers/:title", cacheMiddleware, async (req, res) => {
    const { title } = req.params;
    const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;

    if (!YOUTUBE_API_KEY) {
      return res.status(500).json({ error: "YOUTUBE_API_KEY is not configured" });
    }

    try {
      const query = encodeURIComponent(`${title} official trailer`);
      const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${query}&type=video&key=${YOUTUBE_API_KEY}&maxResults=1`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`YouTube API responded with status: ${response.status}`);
      const data = await response.json();
      
      if (data.items && data.items.length > 0) {
        const result = { videoId: data.items[0].id.videoId };
        cache.set(req.originalUrl, result);
        res.json(result);
      } else {
        res.status(404).json({ error: "Trailer not found" });
      }
    } catch (error: any) {
      console.error('Trailer error:', error);
      res.status(500).json({ error: error.message || "Failed to fetch trailer from YouTube" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
