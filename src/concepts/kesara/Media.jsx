// Photographs are picked up by file name from ./photos (see docs/kesara-shot-list.md). Until one has been
// supplied, a dark panel of the same shape holds its place, labelled with what will go there.
const files = import.meta.glob('./photos/*.{jpg,webp}', { eager: true, query: '?url', import: 'default' });
const URLS = Object.fromEntries(Object.entries(files).map(([path, url]) => [path.replace('./photos/', '').replace(/\.[a-z]+$/, ''), url]));
const MEASURED = Object.values(import.meta.glob('./photos/sizes.json', { eager: true, import: 'default' }))[0] ?? {};

const SHAPES = { tall: [1200, 1600], portrait: [900, 1200], wide: [2400, 1350], square: [1400, 1400] };

export function Photo({ name, alt, shape = 'portrait', eager = false, className = '', label, initials }) {
  const [width, height] = MEASURED[name] ?? SHAPES[shape];
  if (!URLS[name]) {
    return (
      <span className={`ks-photo ks-photo--todo ${className}`} role="img" aria-label={alt} style={{ aspectRatio: `${width} / ${height}` }}>
        {initials ? (
          <span className="ks-photo-initials" aria-hidden="true">
            {initials}
          </span>
        ) : null}
        <span className="ks-photo-label" aria-hidden="true">
          {label ?? alt}
        </span>
      </span>
    );
  }
  return (
    <img
      className={`ks-photo ${className}`}
      src={URLS[name]}
      alt={alt}
      width={width}
      height={height}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
    />
  );
}

// The name in the display face, ending in a red full stop.
export function Wordmark({ className = '' }) {
  return (
    <span className={`ks-wordmark ${className}`}>
      Kesara<span className="ks-wordmark-dot" aria-hidden="true"></span>
    </span>
  );
}

// A small round mark for the chat demo and the favicon-sized places.
export function Monogram({ size = 40 }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true" className="ks-monogram">
      <circle cx="20" cy="20" r="20" fill="#d42a1e" />
      <text x="20" y="28" textAnchor="middle" fontFamily="'Bodoni Moda Variable', Didot, serif" fontSize="24" fontWeight="600" fill="#fff">
        K
      </text>
    </svg>
  );
}
