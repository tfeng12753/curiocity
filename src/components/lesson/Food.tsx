// SVG food shares the hit-test coordinate system. Each region gets a clipped
// copy so toppings travel with their slice when the pieces separate.
export function Pizza({ id }: { id: string }) {
  return (
    <>
      <defs>
        <radialGradient id={id + 'bread'}>
          <stop offset=".82" stopColor="#c56525" />
          <stop offset=".91" stopColor="#ffcf70" />
          <stop offset="1" stopColor="#ed8e35" />
        </radialGradient>
        <radialGradient id={id + 'cheese'} cx=".37" cy=".32">
          <stop stopColor="#ffe798" />
          <stop offset="1" stopColor="#ffbd43" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="44" fill={'url(#' + id + 'bread)'} />
      <circle cx="50" cy="50" r="37.8" fill="#e45d2f" />
      <circle cx="50" cy="50" r="36.7" fill={'url(#' + id + 'cheese)'} />
      {Array.from({ length: 28 }, (_, i) => (
        <ellipse
          key={i}
          transform={'rotate(' + (i * 360) / 28 + ' 50 50)'}
          cx="50"
          cy={8.6 + (i % 3) * 0.7}
          rx={i % 2 ? 1.8 : 0.95}
          ry=".56"
          fill={i % 3 ? '#d98532' : '#fff0a4'}
          opacity=".76"
        />
      ))}
      {[
        [33, 28],
        [59, 24],
        [74, 42],
        [68, 67],
        [43, 76],
        [25, 58],
        [46, 48],
      ].map(([x, y], i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ') rotate(' + i * 54 + ')'}>
          <circle r="6.6" cy="1" fill="#d57526" />
          <circle r="6.4" fill="#ee5640" stroke="#c74429" strokeWidth=".7" />
          <path d="M-4 -2 Q-3 -5 1 -4" stroke="#ff9784" strokeWidth="1" fill="none" strokeLinecap="round" />
          <circle r=".85" cx="2" cy="2" fill="#c74429" />
          <circle r=".7" cx="-2" cy="1" fill="#c74429" />
        </g>
      ))}
      {[
        [46, 18],
        [30, 45],
        [61, 54],
        [39, 63],
        [71, 29],
        [56, 78],
        [20, 40],
        [77, 57],
      ].map(([x, y], i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ') rotate(' + i * 67 + ')'}>
          <path d="M0 0Q-7 -2 -3 -9Q4 -6 0 0" fill="#47a74a" />
          <path d="M0 0Q1 -7 7 -5Q7 1 0 0" fill="#78c447" />
          <circle r="1.7" cx="-5" cy="3" fill="#fff0a5" />
        </g>
      ))}
    </>
  );
}
export function Chocolate() {
  return (
    <>
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={'translate(' + (5 + 23 * (i % 4)) + ' ' + (5 + 27 * Math.floor(i / 4)) + ')'}>
          <rect rx="2" width="21" height="25" fill="#70381f" />
          <path d="M1 2 L20 2 17 6 4 6 4 20 1 23Z" fill="#d59468" />
          <rect x="3" y="4" rx="2" width="15" height="16" fill="#aa6241" />
          <path d="M6 6H15" stroke="#c98257" strokeWidth="1" strokeLinecap="round" />
        </g>
      ))}
    </>
  );
}
