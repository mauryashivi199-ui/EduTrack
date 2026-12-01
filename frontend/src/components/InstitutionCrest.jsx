import { getInstitutionMeta } from '../data/aktuInstitutions.js';

export default function InstitutionCrest({ slug = 'mgimt', name = '', size = 48 }) {
  const meta = getInstitutionMeta(slug, name);

  if (slug === 'mgimt') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 72 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="MG Institute of Management and Technology Official Seal"
        className="institution-crest"
      >
        <circle cx="36" cy="36" r="34" fill="#ffffff" stroke="#1e3a8a" strokeWidth="2.5" />
        <circle cx="36" cy="36" r="29" fill="#eff6ff" stroke="#16a34a" strokeWidth="2" strokeDasharray="3 2" />
        <circle cx="36" cy="36" r="22" fill="#dc2626" stroke="#eab308" strokeWidth="2" />
        <path d="M21 29L36 22L51 29L36 35L21 29Z" fill="#fde047" />
        <text
          x="36"
          y="46"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="10.5"
          fontWeight="800"
          fontFamily="Inter, system-ui, sans-serif"
        >
          MGIMT
        </text>
        <text
          x="36"
          y="63"
          textAnchor="middle"
          fill="#1e3a8a"
          fontSize="6.5"
          fontWeight="800"
          fontFamily="Inter, system-ui, sans-serif"
        >
          LUCKNOW · 649
        </text>
      </svg>
    );
  }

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
      <circle cx="32" cy="32" r="29" fill="#ffffff" stroke={meta.accent} strokeWidth="3" />
      <circle cx="32" cy="32" r="23" fill={meta.accent} stroke={meta.gold} strokeWidth="2" />
      <text
        x="32"
        y="36"
        textAnchor="middle"
        fill="#ffffff"
        fontSize={meta.badge.length > 3 ? '10.5' : '13'}
        fontWeight="800"
        fontFamily="Inter, system-ui, sans-serif"
      >
        {meta.badge}
      </text>
    </svg>
  );
}
