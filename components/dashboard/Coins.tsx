const COIN = 10000;

// Money as ₹10,000 coins, for a flex-wrap parent. The last coin is cut to fit,
// so half a coin is ₹5,000. `widest` is the amount that fills one line, less
// the parent's --label. Coins never get too small to read: long rows wrap.
export function Coins({
  amount,
  widest,
  saved,
}: {
  amount: number;
  widest: number;
  saved?: boolean;
}) {
  const coins = amount / COIN;
  const size = `clamp(1.5rem, (100% - var(--label)) / ${widest / COIN}, 4.5rem)`;

  return (
    <>
      {Array.from({ length: Math.ceil(coins) }, (_, i) => {
        const part = Math.min(1, coins - i);

        return (
          <svg
            key={i}
            aria-hidden
            className="shrink-0"
            style={{ width: `calc(${size} * ${part})` }}
            viewBox={`0 0 ${part} 1`}
          >
            <g transform="translate(.5 .5) scale(.47)">
              <circle fill={saved ? "#FFB81C" : "var(--button)"} r="1" />
              {/* The rupee from coin.svg. */}
              <path
                d="M-.36-.44H.36M-.36-.2H.36M-.06-.44a.24.24 0 0 1 0 .48H-.36M-.2.04.2.5"
                fill="none"
                stroke={saved ? "#07230A" : "var(--button-text)"}
                strokeLinecap="round"
                strokeWidth=".15"
              />
            </g>
          </svg>
        );
      })}
    </>
  );
}
