import { getInstitutionMeta } from '../data/aktuInstitutions.js';

export default function InstitutionCrest({ slug = 'mgimt', name = '', size = 44 }) {
  const meta = getInstitutionMeta(slug, name);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={`${meta.shortName} Crest Logo`}
      className="institution-crest"
    >
      <defs>
        <linearGradient id={`crest-${meta.badge}`} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={meta.accent} />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
      <path
        d="M32 4L56 13V30C56 45.2 45.6 55.6 32 60C18.4 55.6 8 45.2 8 30V13L32 4Z"
        fill={`url(#crest-${meta.badge})`}
        stroke={meta.secondary}
        strokeWidth="2.5"
      />
      <path
        d="M17 20L32 14L47 20L32 26L17 20Z"
        fill={meta.secondary}
        opacity="0.95"
      />
      <rect x="24" y="29" width="16" height="2" rx="1" fill="#ffffff" opacity="0.65" />
      <text
        x="32"
        y="44"
        textAnchor="middle"
        fill="#ffffff"
        fontSize={meta.badge.length > 3 ? '11' : '13'}
        fontWeight="800"
        fontFamily="Inter, system-ui, sans-serif"
        letterSpacing="0.5"
      >
        {meta.badge}
      </text>
    </svg>
  );
}
