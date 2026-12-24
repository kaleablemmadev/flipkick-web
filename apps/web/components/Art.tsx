// Generated placeholder art. No photos or real club logos are used.

const PALETTES: [string, string][] = [
  ['#3dd68c', '#0b3d2a'], ['#4cc9f0', '#0b2a4a'], ['#b388ff', '#2a1450'], ['#ffd166', '#4a3210'],
  ['#ff7a59', '#4a1a10'], ['#f72585', '#3d0b26'], ['#7bdff2', '#0d3a44'], ['#c8f169', '#2b3a0d'],
];

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export function Crest({ name, size }: { name: string; size: number }) {
  const [a, b] = PALETTES[hash(name) % PALETTES.length]!;
  const initials = name.split(' ').map((w) => w[0]).join('').slice(0, 3).toUpperCase();
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={name}>
      <defs>
        <linearGradient id={`g-${hash(name)}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <path d="M50 4 L92 20 L86 66 Q80 88 50 96 Q20 88 14 66 L8 20 Z" fill={`url(#g-${hash(name)})`} stroke="#fff" strokeOpacity=".5" strokeWidth="3" />
      <text x="50" y="58" textAnchor="middle" fontSize="26" fontWeight="900" fill="#fff" fontFamily="system-ui">{initials}</text>
    </svg>
  );
}

export function Portrait({ seed, size }: { seed: string; size: number }) {
  const [a, b] = PALETTES[hash(seed) % PALETTES.length]!;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Player portrait placeholder">
      <defs>
        <linearGradient id={`p-${hash(seed)}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} stopOpacity=".55" />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="14" fill={`url(#p-${hash(seed)})`} />
      <circle cx="50" cy="38" r="18" fill="#0a0f1f" opacity=".85" />
      <path d="M18 100 Q18 62 50 60 Q82 62 82 100 Z" fill="#0a0f1f" opacity=".85" />
    </svg>
  );
}
