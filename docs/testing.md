# MovieVerse Testing Plan

## 1. Unit Testing
### 1.1 Components
- `Navbar`: Verify navigation links and search functionality.
- `MovieCard`: Verify display of title, rating, and quality badge.
- `WatchlistButton`: Verify toggle functionality and Firestore updates.
- `ReviewForm`: Verify form validation and submission.

### 1.2 Services
- `movieService`: Verify API calls to TMDB for trending, popular, and details.
- `firebase`: Verify Firestore operations (add, update, delete, query).

## 2. Integration Testing
### 2.1 Authentication Flow
- Verify Google Sign-In and Email/Password sign-in.
- Verify user profile data is correctly fetched after sign-in.
- Verify logout functionality.

### 2.2 Movie Details & Reviews
- Verify movie details are correctly fetched and displayed.
- Verify reviews are correctly submitted and updated in real-time.
- Verify watchlist status is correctly synced with Firestore.

### 2.3 Admin Dashboard
- Verify admin-only access to the `/admin` route.
- Verify adding a custom movie correctly updates Firestore.
- Verify custom download links are correctly displayed on `MovieDetails`.

## 3. End-to-End (E2E) Testing
### 3.1 User Journey
1. User signs in.
2. User searches for a movie.
3. User views movie details.
4. User adds movie to watchlist.
5. User submits a review.
6. User views their profile and verifies stats.

### 3.2 Admin Journey
1. Admin signs in.
2. Admin navigates to `/admin`.
3. Admin adds a custom movie with download links.
4. Admin verifies the movie details page shows the new links.

## 4. Performance & Security Testing
### 4.1 Performance
- Verify image lazy loading.
- Verify component re-renders are minimized.

### 4.2 Security
- Verify Firestore Security Rules prevent unauthorized access.
- Verify non-admin users cannot access the `/admin` route.
- Verify PII is not exposed to other users.
