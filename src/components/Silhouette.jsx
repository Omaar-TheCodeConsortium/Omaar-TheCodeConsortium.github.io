import { useId } from 'react';

// Stands in for a founder's portrait until there is a real photograph: head and shoulders against
// the black grid of the company logo. Decorative, because the person's name is always beside it.
export default function Silhouette({ className = '', lit = false }) {
  const id = useId();
  return (
    <svg viewBox="0 0 600 800" className={className} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id={`${id}grid`} width="75" height="80" patternUnits="userSpaceOnUse">
          <path d="M75 0V80H0" fill="none" stroke="#303030" strokeWidth="2" />
        </pattern>
        <linearGradient id={`${id}body`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="600" y2="0">
          <stop offset="0" stopColor="#3b3b3b" />
          <stop offset="1" stopColor="#8a8a8a" />
        </linearGradient>
      </defs>
      <rect width="600" height="800" fill="#121212" />
      <rect width="600" height="800" fill={`url(#${id}grid)`} />
      <g fill={`url(#${id}body)`} style={{ transition: 'opacity 0.5s', opacity: lit ? 1 : 0.8 }}>
        <path d="M300 172c74 0 122 54 122 134 0 92-52 168-122 168s-122-76-122-168c0-80 48-134 122-134Z" />
        <path d="M236 420h128v96c0 22 16 38 44 46l92 28c62 19 88 62 94 130l8 80H-2l8-80c6-68 32-111 94-130l92-28c28-8 44-24 44-46Z" />
      </g>
    </svg>
  );
}
