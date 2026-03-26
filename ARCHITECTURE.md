# MovieVerse Architecture Redesign

## Overview
MovieVerse is a modern, full-stack movie platform built with React, Vite, Express, and Firebase. The architecture is designed for scalability, security, and performance.

## Frontend (React/Vite)
- **Framework:** React 18+ with functional components and hooks.
- **Styling:** Tailwind CSS for utility-first styling.
- **Animations:** `motion` for layout and interaction animations.
- **Icons:** `lucide-react` for consistent SVG icons.
- **State Management:** React `useState` and `useEffect` for local state; Firebase `onAuthStateChanged` for global auth state.
- **Routing:** `react-router-dom` for client-side navigation.

## Backend (Express/Node.js)
- **Server:** Express.js running on port 3000.
- **API Gateway:** Proxies requests to TMDB, OMDB, and YouTube APIs.
- **Caching:** `node-cache` for 1-hour TTL on API responses.
- **Rate Limiting:** `express-rate-limit` to prevent abuse.
- **Environment Variables:** `dotenv` for managing API keys and secrets.

## Database & Auth (Firebase)
- **Authentication:** Firebase Auth with Google Sign-In.
- **Database:** Firestore (NoSQL) for user profiles, watchlists, reviews, and custom movies.
- **Security:** Robust Firestore Security Rules with data validation and role-based access control (RBAC).

## AI Engine (Gemini)
- **Service:** `recommendationService.ts` using `@google/genai`.
- **Logic:** Analyzes user watchlist and reviews to provide personalized movie suggestions.

## CI/CD (GitHub Actions)
- **Workflow:** `.github/workflows/main.yml` for automated linting, building, and deployment simulation.

## Data Flow
1. User interacts with the React frontend.
2. Frontend makes requests to the Express API gateway or directly to Firebase.
3. API gateway fetches data from external APIs, caches it, and returns it to the frontend.
4. Firebase handles real-time data updates and authentication.
5. Gemini AI provides personalized recommendations based on Firestore data.
