import clsx from "clsx";
import Link from "next/link";
import { useContext } from "react";

import { CoinRoll } from "@/components/app/CoinRoll";
import { Coins } from "@/components/dashboard/Coins";
import { BUTTON, HEADLINE, LINK, PAPER_BUTTON } from "@/components/styles";
import DefaultLayout from "@/layouts/default";
import { SURCHARGE_FROM, rupees } from "@/lib/tax";
import {
  STEPS,
  useTaxReturn,
  workOut,
  type StepId,
  type TaxReturn,
} from "@/lib/taxReturn";
import { SessionContext } from "@/lib/usercontext";

const SECTION = "mt-20 border-t-2 border-current pt-14 sm:mt-28 sm:pt-20";
const SECTION_HEADLINE = clsx(HEADLINE, "text-[clamp(2.1rem,4.9vw,5rem)]");
const UNDERLINED = clsx(LINK, "text-xl font-semibold underline");

const TO_HAND: Record<StepId, string> = {
  income: "Your yearly salary before tax, and any interest you earned.",
  claims: "What you put into savings, insurance, NPS, rent or loan interest.",
  paid: "The tax already taken from your salary.",
  review: "Nothing new. You check the numbers one last time.",
};

export default function Dashboard() {
  const session = useContext(SessionContext);
  const { taxReturn } = useTaxReturn();
  const { income, kept, saving, best } = workOut(taxReturn);
  const { salary, done } = taxReturn;
  const guest = session?.user.is_anonymous && <Guest />;

  if (salary === 0)
    return (
      <DefaultLayout
        needsAccount
        band={
          <Link className={BUTTON} href="/fileityourself">
            Start your return
          </Link>
        }
        headline="Start with your salary."
        intro="Type it in and this page shows what you keep, which regime costs you less, and whether tax comes back to you."
        title="Dashboard"
      >
        <h2 className={SECTION_HEADLINE}>Four steps, saved as you go.</h2>
        <ol className="mt-12">
          {STEPS.map(({ id, name }, i) => (
            <li
              key={id}
              className="grid items-baseline gap-x-10 gap-y-2 border-t-2 border-current py-7 last:border-b-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
            >
              <h3 className="text-3xl font-bold leading-none tracking-[-0.02em] sm:text-5xl">
                {i + 1}. {name}
              </h3>
              <p className="max-w-[30rem] text-xl leading-snug">
                {TO_HAND[id]}
              </p>
            </li>
          ))}
        </ol>
        {guest}
      </DefaultLayout>
    );

  const soFar = !done.includes("income") || !done.includes("claims");

  return (
    <DefaultLayout
      needsAccount
      band={<CoinRoll kept={kept} saved={saving} tax={best.total} />}
      headline={`${soFar ? "So far, you" : "You"} keep ${best.total === 0 ? "all " : ""}${rupees(kept)}.`}
      intro={`Every coin is ₹10,000 of the ${rupees(income)} you earned in FY 2025-26.`}
      title="Dashboard"
    >
      <div className="grid gap-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-20">
        <Balance taxReturn={taxReturn} />
        <Progress taxReturn={taxReturn} />
      </div>
      <Regimes taxReturn={taxReturn} />
      {guest}
    </DefaultLayout>
  );
}

function Balance({ taxReturn }: { taxReturn: TaxReturn }) {
  const { best, balance, income } = workOut(taxReturn);
  const { done, tds } = taxReturn;
  const missing = STEPS.filter(
    ({ id }) => id !== "review" && !done.includes(id),
  ).map((s) => `“${s.name}”`);
  const known = tds > 0 || done.includes("paid");

  return (
    <section>
      {known ? (
        <h2 className={HEADLINE}>
          <span className="block text-4xl tracking-[-0.02em] sm:text-5xl">
            {missing.length > 0 ? "As it stands, you " : "You "}
            {balance < 0 ? "get back" : balance > 0 ? "still owe" : "owe"}
          </span>
          <span className="mt-3 block text-[clamp(3.25rem,10.5vw,10rem)]">
            {balance === 0 ? "nothing." : `${rupees(Math.abs(balance))}.`}
          </span>
        </h2>
      ) : (
        <h2 className={clsx(HEADLINE, "text-[clamp(2.8rem,6.6vw,6.5rem)]")}>
          {best.total === 0
            ? "Any tax you've paid comes back."
            : `Refund or bill? ${missing.length === 1 ? "One number decides it." : "Too early to say."}`}
        </h2>
      )}
      <p className="mt-6 max-w-[34rem] text-xl leading-snug">
        {known
          ? tds > 0
            ? `You've paid ${rupees(tds)} and your tax is ${rupees(best.total)}.`
            : best.total > 0
              ? `Your tax is ${rupees(best.total)} and none of it is paid yet.`
              : "There's no tax on your income, and you haven't paid any."
          : `Your tax is ${rupees(best.total)}${missing.length > 1 ? " so far" : ""}. Add what was already taken from your salary to see ${
              best.total === 0 ? "how much that is" : "which it is"
            }.`}
        {known &&
          missing.length > 0 &&
          ` This isn't final until you finish the ${missing.join(" and ")} step${missing.length > 1 ? "s" : ""}.`}
        {income > SURCHARGE_FROM &&
          " Income above ₹50 lakh also pays a surcharge, which these figures leave out."}
      </p>
    </section>
  );
}

function Progress({ taxReturn }: { taxReturn: TaxReturn }) {
  const { income, claimed } = workOut(taxReturn);
  const { done, tds } = taxReturn;
  const left = STEPS.filter((s) => !done.includes(s.id));
  const entered: Record<StepId, string> = {
    income: rupees(income),
    claims: claimed > 0 ? rupees(claimed) : "None",
    paid: tds > 0 ? rupees(tds) : "None",
    review: "Checked",
  };

  return (
    <section>
      <h2 className={clsx(HEADLINE, "text-4xl sm:text-5xl")}>
        {
          [
            "Your return is ready.",
            "One step left.",
            "Two steps left.",
            "Three steps left.",
            "Four steps to go.",
          ][left.length]
        }
      </h2>
      <ol className="mt-7">
        {STEPS.map(({ id, name }, i) => {
          const next = left[0]?.id === id;

          return (
            <li
              key={id}
              aria-current={next ? "step" : undefined}
              className={clsx(
                "flex flex-wrap items-center gap-x-4 gap-y-3 border-t-2 border-current py-3 text-xl last:border-b-2",
                next &&
                  "-mx-4 border-b-2 bg-seva px-4 font-bold text-seva-ink [&+li]:border-t-0",
              )}
            >
              {done.includes(id) ? (
                <svg
                  aria-label="Done"
                  className="h-6 w-6 shrink-0"
                  fill="none"
                  role="img"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="4.5"
                  viewBox="0 0 24 24"
                >
                  <path d="M5 12.5 10 19 20 3.5" />
                </svg>
              ) : (
                <span className="w-6 shrink-0 text-center font-bold">
                  {i + 1}
                </span>
              )}
              <span className="flex-1">{name}</span>
              {done.includes(id) && (
                <span className="font-bold">{entered[id]}</span>
              )}
              {next && (
                <div className="basis-full pb-2 pl-10">
                  <Link className={BUTTON} href="/fileityourself">
                    Continue your return
                  </Link>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {left.length === 0 && (
        <>
          <Link className={clsx(PAPER_BUTTON, "mt-8")} href="/fileityourself">
            Review your return
          </Link>
          <p className="mt-5 max-w-[30rem] text-lg leading-snug">
            FinSeva prepares your return but doesn&apos;t submit it.
          </p>
        </>
      )}
    </section>
  );
}

function Regimes({ taxReturn }: { taxReturn: TaxReturn }) {
  const { income, claimed, newTax, oldTax, best, saving } = workOut(taxReturn);
  const { done } = taxReturn;
  const worst = Math.max(newTax.total, oldTax.total);

  return (
    <section className={SECTION}>
      <h2 className={SECTION_HEADLINE}>
        {saving > 0
          ? `The ${best.regime} regime wins by ${rupees(saving)}.`
          : best.total === 0
            ? "Neither regime takes any tax."
            : "Both regimes cost you the same."}
      </h2>
      <p className="mt-5 max-w-[38rem] text-xl leading-snug">
        {claimed > 0
          ? `Only the old regime counts your ${rupees(claimed)} of deductions.`
          : `Only the old regime counts deductions, and you haven't ${done.includes("claims") ? "claimed any" : "added yours yet"}.`}
      </p>
      {best.total > 0 && (
        <p className="mt-3">
          <Link className={UNDERLINED} href="/recommendation">
            See what claiming more would do
          </Link>
        </p>
      )}
      {saving > 0 && (
        <dl className="mt-12 grid gap-8">
          {[newTax, oldTax].map((tax) => (
            <div key={tax.regime}>
              <dt className="text-xl font-medium">
                {tax.regime === "new" ? "New" : "Old"} regime tax
              </dt>
              <dd>
                <span className="text-3xl font-extrabold sm:text-5xl">
                  {rupees(tax.total)}
                </span>
                {income <= SURCHARGE_FROM && (
                  <span className="mt-3 flex flex-wrap gap-y-1 [--label:4px]">
                    <Coins amount={tax.total} widest={worst} />
                    {tax === best && (
                      <Coins saved amount={saving} widest={worst} />
                    )}
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

function Guest() {
  return (
    <section className={SECTION}>
      <h2 className={SECTION_HEADLINE}>
        Only this browser can open your return.
      </h2>
      <p className="mt-5 max-w-[38rem] text-xl leading-snug">
        You&apos;re using FinSeva without an account.{" "}
        <Link className={UNDERLINED} href="/profile">
          Add an email
        </Link>{" "}
        and you can open it anywhere.
      </p>
    </section>
  );
}
