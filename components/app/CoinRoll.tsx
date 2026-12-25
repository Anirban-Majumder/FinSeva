import { rupees } from "@/lib/tax";

const COIN = 10000;

// A year's income as a roll of ₹10,000 coins seen from the side.
export function CoinRoll({
  kept,
  saved = 0,
  tax,
}: {
  kept: number;
  saved?: number; // the part of `kept` that picking the cheaper regime saved
  tax: number;
}) {
  const total = kept + tax;
  const parts = [
    { name: "yours to keep", amount: kept - saved, face: "#ffffff", edge: "#a9d79a" },
    { name: "saved by the cheaper regime", amount: saved, face: "#FFB81C", edge: "#b97c00" },
    { name: "goes to tax", amount: tax, face: "#07230A", edge: "#2f6b33" },
  ].filter((p) => p.amount > 0);

  return (
    <figure>
      <div aria-hidden className="flex h-14 gap-[3px] sm:h-20">
        {parts.map(({ name, amount, face, edge }) => (
          <div
            key={name}
            className="rounded-[3px] transition-[width] duration-300 motion-reduce:transition-none"
            style={{
              width: `${(amount / total) * 100}%`,
              // Light from above rounds the roll, then one stripe per coin.
              backgroundImage: `linear-gradient(#0002, #fff5 22%, #0000 45%, #0005), linear-gradient(90deg, ${face} 72%, ${edge} 72%)`,
              backgroundSize: `100% 100%, ${100 / Math.max(1, Math.round(amount / COIN))}% 100%`,
            }}
          />
        ))}
      </div>
      <figcaption className="mt-3 flex flex-wrap gap-x-8 gap-y-1 text-lg font-medium">
        {parts.map(({ name, amount, face }) => (
          <span key={name} className="flex items-center gap-2">
            <span
              aria-hidden
              className="h-4 w-4 rounded-full border-2 border-current"
              style={{ background: face }}
            />
            {rupees(amount)} {name}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
