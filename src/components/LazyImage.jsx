import { useState } from 'react';

export function LazyImage({ src, alt, style, className }) {
  const [loaded, setLoaded]   = useState(false);
  const [errored, setErrored] = useState(false);

  const placeholder = 'data:image/svg+xml;base64,' +
    btoa('<svg xmlns="http://www.w3.org/2000/svg" ' +
         'width="300" height="450" viewBox="0 0 300 450">' +
         '<rect width="300" height="450" fill="#1a1a2e"/>' +
         '<text x="150" y="225" text-anchor="middle" ' +
         'fill="#333" font-size="48">Movie</text></svg>');

  return (
    <div style={{ position: 'relative', overflow: 'hidden', ...style }}
         className={className}>

      {/* Placeholder shown while loading */}
      {!loaded && !errored && (
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(135deg, #1a1a2e, #16213e)',
          display: 'flex', alignItems: 'center',
          justifyContent: 'center',
          fontSize: '48px',
        }}>
          🎬
        </div>
      )}

      {/* Actual image */}
      <img
        src={errored ? placeholder : (src || placeholder)}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setErrored(true)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: loaded ? 1 : 0,
          transition: 'opacity 0.4s ease',
        }}
      />
    </div>
  );
}
