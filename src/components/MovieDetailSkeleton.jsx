const Shimmer = ({ style }) => (
  <div style={{
    background: 'linear-gradient(90deg, #1a1a1a 25%, #2a2a2a 50%, #1a1a1a 75%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.5s infinite',
    borderRadius: '8px',
    ...style,
  }} />
);

export function MovieDetailSkeleton() {
  return (
    <>
      <div className="movie-detail-grid">
        {/* Left skeleton */}
        <div className="movie-detail-left">
          {/* Poster placeholder */}
          <Shimmer style={{ aspectRatio: '2/3', width: '100%' }} />
          {/* Button placeholders */}
          <Shimmer style={{ height: '48px', width: '100%' }} />
          <Shimmer style={{ height: '44px', width: '100%' }} />
          {/* Info card placeholder */}
          <Shimmer style={{ height: '140px', width: '100%' }} />
        </div>

        {/* Right skeleton */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Title */}
          <Shimmer style={{ height: '48px', width: '60%' }} />
          <Shimmer style={{ height: '24px', width: '40%' }} />
          {/* Info grid */}
          <Shimmer style={{ height: '100px', width: '100%' }} />
          {/* Cast */}
          <Shimmer style={{ height: '120px', width: '100%' }} />
          {/* Storyline */}
          <Shimmer style={{ height: '160px', width: '100%' }} />
        </div>
      </div>

      {/* Full width skeleton sections */}
      <div className="space-y-12 mt-12">
        <Shimmer style={{ height: '400px', width: '100%', borderRadius: '24px' }} />
        <Shimmer style={{ height: '300px', width: '100%', borderRadius: '24px' }} />
        <Shimmer style={{ height: '200px', width: '100%', borderRadius: '24px' }} />
      </div>
    </>
  );
}
