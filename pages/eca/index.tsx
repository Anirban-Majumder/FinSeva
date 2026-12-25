import clsx from "clsx";
import Link from "next/link";
import { useState } from "react";

import { HEADLINE, PAPER_BUTTON } from "@/components/styles";
import DefaultLayout from "@/layouts/default";
import { ECAS } from "@/lib/data";
import { rupees } from "@/lib/tax";

// Small enough that every fee is a whole number of coins.
const COIN = 50;
const HIGHEST = Math.max(...ECAS.map((e) => e.fee));

const LANGUAGES = ["Any", "English", "Hindi"] as const;
const ORDERS = ["Lowest first", "Highest first"] as const;

export default function HireAnECA() {
  const [language, setLanguage] = useState<(typeof LANGUAGES)[number]>("Any");
  const [order, setOrder] = useState<(typeof ORDERS)[number]>("Lowest first");

  const shown = ECAS.filter(
    (e) => language === "Any" || e.languages.includes(language),
  ).sort((a, b) => (order === "Lowest first" ? a.fee - b.fee : b.fee - a.fee));
  const lowest = Math.min(...shown.map((e) => e.fee));

  return (
    <DefaultLayout
      band={
        <div className="flex flex-wrap gap-x-16 gap-y-6">
          <Choice
            legend="Language"
            options={LANGUAGES}
            value={language}
            onChange={setLanguage}
          />
          <Choice
            legend="Fee"
            options={ORDERS}
            value={order}
            onChange={setOrder}
          />
        </div>
      }
      headline={
        <span aria-live="polite">
          {language === "Any"
            ? `Here are ${shown.length} sample eCAs.`
            : `${shown.length} sample eCAs speak ${language}.`}
          <br />
          The lowest fee is {rupees(lowest)}.
        </span>
      }
      intro="These people are made up. They show how hiring a chartered accountant online could look, and nobody here can be booked."
      title="Hire an eCA"
    >
      <p className="mb-8 text-xl">
        On this page a coin is {rupees(COIN)}. Everywhere else it’s ₹10,000.
      </p>
      <ul>
        {shown.map(({ name, fee, languages }) => (
          <li key={name} className="border-t-2 border-current pb-10 pt-7">
            <div className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-3 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)_minmax(0,3fr)]">
              <h2 className="col-span-2 text-4xl font-bold leading-none tracking-[-0.02em] sm:text-6xl lg:col-span-1">
                {name}
              </h2>
              <p className="text-xl">Speaks {languages.join(" and ")}</p>
              <p className="text-3xl font-bold leading-none tracking-[-0.02em] sm:text-6xl lg:text-right">
                {rupees(fee)}
              </p>
            </div>
            <div
              aria-hidden
              className="mt-6 h-10 rounded-[3px] sm:h-14"
              style={{
                width: `${(fee / HIGHEST) * 100}%`,
                // The same roll as CoinRoll: light from above, a stripe per coin.
                backgroundImage:
                  "linear-gradient(#0002, #fff5 22%, #0000 45%, #0005), linear-gradient(90deg, #37B50C 72%, #1d6b08 72%)",
                backgroundSize: `100% 100%, ${(COIN / fee) * 100}% 100%`,
              }}
            />
          </li>
        ))}
      </ul>

      <section className="border-t-2 border-current pt-14 sm:pt-20">
        <h2
          className={clsx(
            HEADLINE,
            "text-balance text-[clamp(2.3rem,6.6vw,7rem)]",
          )}
        >
          Do it yourself for ₹0.
        </h2>
        <p className="mb-8 mt-6 max-w-[38rem] text-xl leading-snug">
          Enter your salary, deductions and tax already paid. FinSeva works out
          your tax under both regimes and saves your return as you go. You
          submit it yourself.
        </p>
        <Link className={PAPER_BUTTON} href="/fileityourself">
          File it yourself
        </Link>
      </section>
    </DefaultLayout>
  );
}

function Choice<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-xl font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option} className="relative cursor-pointer">
            <input
              checked={option === value}
              className="peer sr-only"
              name={legend}
              type="radio"
              onChange={() => onChange(option)}
            />
            <span className="block rounded-full border-2 border-seva-ink px-5 py-2 text-xl font-semibold transition-colors peer-checked:bg-seva-ink peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-4 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-seva-ink">
              {option}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
