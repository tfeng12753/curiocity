// SVG food shares the hit-test coordinate system. Each region gets a clipped
// copy so toppings travel with their slice when the pieces separate.
export function Pizza() {
  return (
    <>
      <circle cx="50" cy="50" r="44" fill="#ffa559" />
      <circle cx="50" cy="50" r="37.6" fill="#ffda61" stroke="#38252b" strokeWidth=".55" />
      {Array.from({ length: 18 }, (_, i) => (
        <ellipse
          key={i}
          transform={'rotate(' + (i * 360) / 18 + ' 50 50)'}
          cx="50"
          cy={8.6 + (i % 3) * 0.7}
          rx={i % 2 ? 1.8 : 0.95}
          ry=".56"
          fill={i % 3 ? '#b75525' : '#ffdd93'}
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
          <circle r="6.4" fill="#ff604d" stroke="#38252b" strokeWidth=".55" />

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
          <path d="M0 0Q-7 -2 -3 -9Q4 -6 0 0" fill="#139765" />
          <path d="M0 0Q1 -7 7 -5Q7 1 0 0" fill="#56c36b" />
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
          <rect rx="3" width="21" height="25" fill="#af6243" stroke="#301e2b" strokeWidth=".7" />
          <rect x="3" y="3" rx="2" width="15" height="19" fill="#c87b54" stroke="#672f28" strokeWidth=".55" />
          <path d="M10.5 7.4 L12 11 L15.5 12.5 L12 14 L10.5 17.6 L9 14 L5.5 12.5 L9 11Z" fill="#7a3b32" />
        </g>
      ))}
    </>
  );
}
