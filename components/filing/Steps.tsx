import clsx from "clsx";

import { rupees } from "@/lib/tax";
import { STEPS, useTaxReturn, workOut, type StepId } from "@/lib/taxReturn";

export const balanceText = (balance: number) => {
  if (balance < 0) return `${rupees(-balance)} back`;
  if (balance > 0) return `${rupees(balance)} to pay`;

  return "Nothing to pay";
};

// The step names double as a running tally of the return.
export function Steps({
  step,
  next,
  className,
  onGo,
}: {
  step: StepId;
  next: StepId; // the first step not done yet
  className?: string;
  onGo: (step: StepId) => void;
}) {
  const { taxReturn } = useTaxReturn();
  const { income, claimed, balance } = workOut(taxReturn);
  const tally = {
    income: rupees(income),
    claims: rupees(claimed),
    paid: rupees(taxReturn.tds),
    review: balanceText(balance),
  };

  return (
    <nav aria-label="Steps" className={className}>
      <ol className="border-b-2 border-current">
        {STEPS.map(({ id, name }, i) => {
          const done = taxReturn.done.includes(id);

          return (
            <li key={id} className="border-t-2 border-current">
              <button
                aria-current={id === step ? "step" : undefined}
                className={clsx(
                  "flex w-full items-baseline justify-between gap-4 py-3 text-left text-xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-current",
                  id === step
                    ? "font-extrabold"
                    : "font-medium enabled:hover:underline enabled:hover:underline-offset-4 disabled:opacity-60",
                )}
                disabled={!done && id !== next && id !== step}
                type="button"
                onClick={() => onGo(id)}
              >
                <span>
                  {i + 1}. {name}
                </span>
                {(done || id === step) && (
                  <span className="whitespace-nowrap">{tally[id]}</span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
