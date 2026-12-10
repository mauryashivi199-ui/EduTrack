const PALETTES = [
  ['#4f46e5', '#eef2ff'],
  ['#0f766e', '#f0fdfa'],
  ['#be123c', '#fff1f2'],
  ['#0369a1', '#f0f9ff'],
  ['#7c3aed', '#f5f3ff'],
  ['#b45309', '#fffbeb'],
];

export function getAvatarDataUrl(name = 'Student', photoUrl = null) {
  if (photoUrl) return photoUrl;
  const clean = String(name || 'U').trim();
  const parts = clean.split(/\s+/);
  const initials = ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || 'U';
  let hash = 0;
  for (let i = 0; i < clean.length; i += 1) {
    hash = (hash * 31 + clean.charCodeAt(i)) % 997;
  }
  const [fg, bg] = PALETTES[hash % PALETTES.length];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
    <rect width="120" height="120" rx="18" fill="${bg}"/>
    <circle cx="60" cy="44" r="22" fill="${fg}" opacity="0.9"/>
    <path d="M22 108C22 84 39 72 60 72C81 72 98 84 98 108" fill="${fg}" opacity="0.88"/>
    <text x="60" y="51" text-anchor="middle" fill="#ffffff" font-family="Inter,Arial,sans-serif" font-size="18" font-weight="800">${initials}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
