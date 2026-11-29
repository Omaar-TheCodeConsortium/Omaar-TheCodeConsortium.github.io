// Photographs are picked up by file name from ./photos (see docs/kesha-shot-list.md). Until one has been
// supplied, a grey panel of the same shape holds its place.
import { MEASURED, URLS } from './photos.js';

export function Photo({ name, alt, eager = false, className = '', style }) {
  const [width, height] = MEASURED[name] ?? [1200, 1600];
  if (!URLS[name]) return <span className={`kh-photo kh-photo--todo ${className}`} role="img" aria-label={alt} style={{ aspectRatio: `${width} / ${height}`, ...style }}></span>;
  return (
    <img
      className={`kh-photo ${className}`}
      src={URLS[name]}
      alt={alt}
      width={width}
      height={height}
      style={style}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
    />
  );
}

// The logo: the name in lowercase with a full stop, the stop in the accent colour.
export function Wordmark({ className = '' }) {
  return (
    <span className={`kh-logo ${className}`}>
      kesha<span className="kh-logo-dot">.</span>
    </span>
  );
}

// The round mark used where the full name doesn't fit, such as the WhatsApp profile picture.
export function Mark({ size = 40 }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true" className="kh-mark">
      <circle cx="20" cy="20" r="20" fill="#D9361F" />
      <text x="17.5" y="27" textAnchor="middle" fontFamily="'Outfit Variable', Arial, sans-serif" fontSize="21" fontWeight="700" fill="#FAFAF8">
        k
      </text>
      <circle cx="26.5" cy="25.2" r="2.6" fill="#121212" />
    </svg>
  );
}
