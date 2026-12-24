import { TaxResult, rupees } from "@/lib/tax";

const lakh = (n: number) => `₹${n / 100000}L`;
const percent = (rate: number) => `${Math.round(rate * 100)}%`;

// Width is income and height is rate, so the filled area is the tax.
export function Staircase({ tax }: { tax: TaxResult }) {
  const end = Math.max(3000000, tax.taxable);
  const share = (n: number) => `${(n / end) * 100}%`;

  return (
    <figure>
      <div
        aria-hidden
        className="relative h-[260px] border-b-2 border-current sm:h-[380px]"
      >
        {tax.slabs.map((slab) => {
          const to = Math.min(slab.to, end);
          const filled = slab.income / (to - slab.from);

          return (
            <div
              key={slab.from}
              className="group absolute inset-y-0 px-px"
              style={{ left: share(slab.from), width: share(to - slab.from) }}
            >
              <div
                className="absolute inset-x-px bottom-0 rounded-t-md bg-[--step] transition-colors group-hover:bg-[--step-hover]"
                style={{ height: `${slab.rate * 285}%` }}
              >
                <div
                  className="h-full rounded-t-md bg-[--tax]"
                  style={{ width: `${filled * 100}%` }}
                />
                <span className="absolute bottom-full left-0 pb-1 text-base font-bold sm:text-2xl">
                  {percent(slab.rate)}
                </span>
              </div>
              <div className="pointer-events-none absolute bottom-3 left-1/2 z-10 hidden w-max -translate-x-1/2 rounded-lg bg-seva-marigold px-3 py-2 text-seva-ink group-hover:block">
                <strong className="block text-lg">{rupees(slab.tax)}</strong>
                {percent(slab.rate)} of {rupees(slab.income)}
              </div>
            </div>
          );
        })}
      </div>
      <div aria-hidden className="relative h-8 text-sm sm:text-base">
        {tax.slabs.slice(1).map((slab) => (
          <span
            key={slab.from}
            className="absolute -translate-x-1/2 pt-2"
            style={{ left: share(slab.from) }}
          >
            {lakh(slab.from)}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>Tax in each slab</caption>
        <thead>
          <tr>
            <th>Slab starts at</th>
            <th>Rate</th>
            <th>Your income in it</th>
            <th>Tax</th>
          </tr>
        </thead>
        <tbody>
          {tax.slabs.map((slab) => (
            <tr key={slab.from}>
              <td>{rupees(slab.from)}</td>
              <td>{percent(slab.rate)}</td>
              <td>{rupees(slab.income)}</td>
              <td>{rupees(slab.tax)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
