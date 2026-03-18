import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "MovieVerse API is running" });
  });

  // Proxy to TMDB/OMDB or handle movie logic
  app.get("/api/movies/search", async (req, res) => {
    const { query, type } = req.query;
    const TMDB_API_KEY = process.env.TMDB_API_KEY;
    
    if (!TMDB_API_KEY) {
      return res.status(500).json({ error: "TMDB_API_KEY is not configured" });
    }

    try {
      let url = `https://api.themoviedb.org/3/search/multi?api_key=${TMDB_API_KEY}&query=${query}`;
      
      if (query === 'trending') {
        url = `https://api.themoviedb.org/3/trending/movie/day?api_key=${TMDB_API_KEY}`;
      } else if (query === 'popular') {
        url = `https://api.themoviedb.org/3/movie/popular?api_key=${TMDB_API_KEY}`;
      }

      const response = await fetch(url);
      const data = await response.json();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch from TMDB" });
    }
  });

  app.get("/api/movies/:source/:id", async (req, res) => {
    const { source, id } = req.params;
    const TMDB_API_KEY = process.env.TMDB_API_KEY;
    const OMDB_API_KEY = process.env.OMDB_API_KEY;

    try {
      if (source === 'tmdb') {
        if (!TMDB_API_KEY) throw new Error("TMDB_API_KEY missing");
        const response = await fetch(`https://api.themoviedb.org/3/movie/${id}?api_key=${TMDB_API_KEY}&append_to_response=credits,videos`);
        const data = await response.json();
        res.json(data);
      } else if (source === 'omdb') {
        if (!OMDB_API_KEY) throw new Error("OMDB_API_KEY missing");
        const response = await fetch(`http://www.omdbapi.com/?apikey=${OMDB_API_KEY}&i=${id}`);
        const data = await response.json();
        res.json(data);
      } else {
        res.status(400).json({ error: "Invalid source" });
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to fetch movie details" });
    }
  });

  app.get("/api/trailers/:title", async (req, res) => {
    const { title } = req.params;
    const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;

    if (!YOUTUBE_API_KEY) {
      // Fallback or error
      return res.status(500).json({ error: "YOUTUBE_API_KEY is not configured" });
    }

    try {
      const query = encodeURIComponent(`${title} official trailer`);
      const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${query}&type=video&key=${YOUTUBE_API_KEY}&maxResults=1`;
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.items && data.items.length > 0) {
        res.json({ videoId: data.items[0].id.videoId });
      } else {
        res.status(404).json({ error: "Trailer not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch trailer from YouTube" });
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
