export const AKTU_INSTITUTIONS_META = {
  mgimt: {
    shortName: 'MGIMT',
    fullName: 'MGIMT College, Lucknow',
    city: 'Lucknow, Uttar Pradesh',
    affiliation: 'Affiliated to Dr. A.P.J. Abdul Kalam Technical University (AKTU)',
    aktuCode: 'AKTU Code: 483',
    accent: '#4f46e5',
    secondary: '#f59e0b',
    badge: 'MG',
  },
  'iet-lucknow': {
    shortName: 'IET',
    fullName: 'Institute of Engineering & Technology',
    city: 'Sitapur Road, Lucknow',
    affiliation: 'Constituent College · AKTU Lucknow',
    aktuCode: 'AKTU Code: 052',
    accent: '#0f766e',
    secondary: '#14b8a6',
    badge: 'IET',
  },
  'bbditm-lko': {
    shortName: 'BBDITM',
    fullName: 'Babu Banarasi Das Institute of Tech & Mgmt',
    city: 'Faizabad Road, Lucknow',
    affiliation: 'Affiliated to AKTU, Lucknow',
    aktuCode: 'AKTU Code: 054',
    accent: '#be123c',
    secondary: '#fb7185',
    badge: 'BBD',
  },
  'srmcem-lko': {
    shortName: 'SRMCEM',
    fullName: 'Shri Ramswaroop Memorial College',
    city: 'Tewari Ganj, Lucknow',
    affiliation: 'Affiliated to AKTU, Lucknow',
    aktuCode: 'AKTU Code: 122',
    accent: '#0369a1',
    secondary: '#38bdf8',
    badge: 'SRM',
  },
  'biet-lko': {
    shortName: 'BIET',
    fullName: 'Bansal Institute of Engineering & Tech',
    city: 'Sitapur Road, Lucknow',
    affiliation: 'Affiliated to AKTU, Lucknow',
    aktuCode: 'AKTU Code: 422',
    accent: '#7c3aed',
    secondary: '#a78bfa',
    badge: 'BIET',
  },
  'gitm-lko': {
    shortName: 'GITM',
    fullName: 'Goel Institute of Technology & Management',
    city: 'Faizabad Road, Lucknow',
    affiliation: 'Affiliated to AKTU, Lucknow',
    aktuCode: 'AKTU Code: 360',
    accent: '#b45309',
    secondary: '#fbbf24',
    badge: 'GITM',
  },
};

export function getInstitutionMeta(slug, fallbackName = 'Partner Campus') {
  if (slug && AKTU_INSTITUTIONS_META[slug]) {
    return AKTU_INSTITUTIONS_META[slug];
  }
  const letters = (slug || fallbackName || 'ED').slice(0, 3).toUpperCase();
  return {
    shortName: letters,
    fullName: fallbackName,
    city: 'Lucknow, UP',
    affiliation: 'AKTU Affiliated Institution',
    aktuCode: 'AKTU Partner',
    accent: '#2563eb',
    secondary: '#60a5fa',
    badge: letters,
  };
}

export const DEMO_PERSONAS = [
  {
    id: 'super_admin',
    label: 'Super Admin',
    roleTitle: 'Platform Owner',
    institutionSlug: '',
    email: 'superadmin@edutrack.local',
    password: 'Admin@12345',
    route: '/super-admin',
  },
  {
    id: 'institution_admin',
    label: 'MGIMT Admin',
    roleTitle: 'MGIMT Lucknow',
    institutionSlug: 'mgimt',
    email: 'admin@mgimt.edu.in',
    password: 'Admin@12345',
    route: '/admin',
  },
  {
    id: 'faculty',
    label: 'MGIMT Faculty',
    roleTitle: 'Prof. Ananya Tiwari',
    institutionSlug: 'mgimt',
    email: 'faculty@mgimt.edu.in',
    password: 'Admin@12345',
    route: '/faculty',
  },
  {
    id: 'student',
    label: 'MGIMT Student',
    roleTitle: 'Aarav Mishra (CSE)',
    institutionSlug: 'mgimt',
    email: 'student@mgimt.edu.in',
    password: 'Admin@12345',
    route: '/student',
  },
];
