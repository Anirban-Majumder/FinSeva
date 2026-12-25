import clsx from "clsx";
import { useEffect, useRef, useState } from "react";

import { CoinRoll } from "@/components/app/CoinRoll";
import { HEADLINE } from "@/components/styles";
import { rupees } from "@/lib/tax";
import { workOut, type StepId } from "@/lib/taxReturn";

type Worked = ReturnType<typeof workOut>;

const settle = (balance: number) => {
  if (balance < 0) return `You get ${rupees(-balance)} back.`;
  if (balance > 0) return `You have ${rupees(balance)} to pay.`;

  return "You have nothing left to pay.";
};

// Two sentences. The second is the answer and also stands on its own.
export function answer(step: StepId, worked: Worked): [string, string] {
  const { income, kept, best, saving, balance } = worked;

  if (income === 0)
    return ["Let's see what you keep.", "Start with your salary."];
  if (step === "income")
    return [`You earn ${rupees(income)}.`, `You keep ${rupees(kept)}.`];
  if (step === "claims")
    return [
      `Your tax is ${rupees(best.total)}.`,
      saving === 0
        ? "Both regimes cost the same."
        : `The ${best.regime} regime wins by ${rupees(saving)}.`,
    ];
  if (step === "paid")
    return [`Your tax is ${rupees(best.total)}.`, settle(balance)];

  return [
    saving === 0 ? "Pick either regime." : `Pick the ${best.regime} regime.`,
    settle(balance),
  ];
}

// Room for the longest answer, so typing never moves the form below.
export const AnswerHeadline = ({
  step,
  worked,
}: {
  step: StepId;
  worked: Worked;
}) => {
  const [first, second] = answer(step, worked);

  return (
    <span
      className={clsx(
        "block min-h-[1.84em]",
        step === "claims" && "max-lg:text-[0.9em]",
      )}
    >
      <span className="hidden sm:block">{first} </span>
      {second}
    </span>
  );
};

export function AnswerBand({ step, worked }: { step: StepId; worked: Worked }) {
  const { income, kept, best, saving } = worked;
  const [first, second] = answer(step, worked);
  const top = useRef<HTMLDivElement>(null);
  const [headlineGone, setHeadlineGone] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setHeadlineGone(
        !entry.isIntersecting && entry.boundingClientRect.top < 0,
      ),
    );

    observer.observe(top.current!);

    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-[11.75rem] sm:min-h-40 lg:min-h-[7.5rem]">
      <div ref={top} />
      {income > 0 ? (
        <CoinRoll kept={kept} saved={saving} tax={best.total} />
      ) : (
        <p className="flex h-14 items-center rounded-[3px] bg-white/35 px-4 font-medium leading-tight sm:h-20 sm:text-xl">
          Your year lands here, one coin for every ₹10,000.
        </p>
      )}

      <div
        aria-hidden
        className={clsx(
          "fixed inset-x-0 top-0 z-20 bg-seva transition-transform duration-200 motion-reduce:transition-none print:hidden",
          !headlineGone && "invisible -translate-y-full",
        )}
      >
        <div className="mx-auto max-w-[1500px] px-5 py-4 sm:px-10">
          <p
            className={clsx(
              HEADLINE,
              "whitespace-nowrap text-[1.3rem] sm:text-3xl",
            )}
          >
            <span className="hidden lg:inline">{first} </span>
            {second}
          </p>
          {income > 0 && (
            <div className="mt-2 flex h-2 gap-[3px]">
              <span className="bg-white" style={{ flexGrow: kept - saving }} />
              <span className="bg-seva-marigold" style={{ flexGrow: saving }} />
              <span className="bg-seva-ink" style={{ flexGrow: best.total }} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
