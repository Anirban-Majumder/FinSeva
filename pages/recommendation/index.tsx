import clsx from "clsx";
import Link from "next/link";
import { useContext, useState, type ReactNode } from "react";

import { MoneyField } from "@/components/app/Fields";
import { Coins } from "@/components/dashboard/Coins";
import { BUTTON, HEADLINE } from "@/components/styles";
import DefaultLayout from "@/layouts/default";
import { RULES, SURCHARGE_FROM, rupees } from "@/lib/tax";
import {
  CLAIMS,
  EMPTY_RETURN,
  useTaxReturn,
  workOut,
  type TaxReturn,
} from "@/lib/taxReturn";
import { SessionContext } from "@/lib/usercontext";

const COIN = 10000;

function findTips(r: TaxReturn) {
  const now = workOut(r);
  const claim = (claims: TaxReturn["claims"]) =>
    workOut({ ...r, claims: { ...r.claims, ...claims } });
  // Once the old regime's tax hits zero, putting in more does nothing.
  const enough = (amount: number, saved: number) =>
    saved > 0
      ? Math.min(amount, now.oldTax.taxable - RULES.old.rebateLimit)
      : amount;

  const tips = CLAIMS.map(({ id, label, cap }) => {
    const claimed = Math.min(r.claims[id] ?? 0, cap);
    const room = cap - claimed;
    // With no cap there is no "rest" to use, so try one more coin.
    const more = room === Infinity ? COIN : room;
    const saved = now.best.total - claim({ [id]: claimed + more }).best.total;

    return { id, label, cap, claimed, room, saved, putIn: enough(more, saved) };
  });
  const capped = tips
    .filter((t) => t.cap < Infinity)
    .sort(
      (a, b) =>
        b.saved - a.saved || Number(a.room === 0) - Number(b.room === 0),
    );
  const room = capped.reduce((sum, t) => sum + t.room, 0);
  const full = claim(Object.fromEntries(capped.map((t) => [t.id, t.cap])));
  const saved = now.best.total - full.best.total;

  // How much more it takes, to the next ₹1,000, before the old regime wins.
  let gap = 0;

  if (now.newTax.total > 0)
    while (
      claim({ "80E": (r.claims["80E"] ?? 0) + gap }).oldTax.total >=
      now.newTax.total
    )
      gap += 1000;

  return {
    now,
    full,
    room,
    saved,
    putIn: enough(room, saved),
    gap,
    tips: [...capped, ...tips.filter((t) => t.cap === Infinity)],
  };
}

type Tips = ReturnType<typeof findTips>;
type Tip = Tips["tips"][number];

export default function Recommendation() {
  const session = useContext(SessionContext);
  const { taxReturn, status } = useTaxReturn();
  const [salary, setSalary] = useState(1800000);

  const waiting =
    session === undefined || (session !== null && status === "loading");
  const hasReturn = taxReturn.salary > 0;
  const found = findTips(hasReturn ? taxReturn : { ...EMPTY_RETURN, salary });
  const { now, tips } = found;

  if (waiting)
    return (
      <DefaultLayout headline="Working out what you could save." title="Tips" />
    );

  const [headline, intro] = answer(found);
  const shown = now.income > 0 && now.income <= SURCHARGE_FROM;
  const widest = Math.max(...tips.flatMap((t) => [t.putIn, t.saved]));
  const together = shown && found.room > 0 && now.best.total > 0;

  return (
    <DefaultLayout
      band={
        <>
          {together && (
            <div className="mb-12 [--button-text:#37B50C] [--button:#fff]">
              <InAndBack
                putIn={found.putIn}
                saved={found.saved}
                widest={Math.max(found.putIn, found.saved)}
              />
            </div>
          )}
          <div
            className={clsx(
              "flex max-w-[44rem] flex-col items-start gap-6 sm:flex-row",
              hasReturn && "sm:items-center",
            )}
          >
            {!hasReturn && (
              <MoneyField
                className="w-full"
                hint={
                  status === "error"
                    ? "Your saved return didn't load, so these tips use the salary you type here."
                    : session &&
                      "Only for these tips. Your return stays as it is."
                }
                label="Yearly salary"
                value={salary}
                onChange={setSalary}
              />
            )}
            <Link
              className={clsx(BUTTON, "shrink-0", !hasReturn && "sm:mt-8")}
              href={session ? "/fileityourself" : "/signup"}
            >
              {hasReturn ? "Change your deductions" : "Start your return"}
            </Link>
            {hasReturn && (
              <p>Worked out on the {rupees(now.income)} in your return.</p>
            )}
          </div>
        </>
      }
      headline={headline}
      intro={intro}
      title="Tips"
    >
      {shown && (
        <>
          <h2 className={clsx(HEADLINE, "text-[clamp(2.1rem,4.9vw,5rem)]")}>
            What goes in, and what comes back.
          </h2>
          <p className="mb-12 mt-5 max-w-[38rem] text-xl leading-snug">
            Every coin is ₹10,000. The top row is what you&apos;d put in, the
            gold one under it is the tax you&apos;d save.{" "}
            {found.saved > 0 && tips.every((t) => t.saved === 0)
              ? "Alone, each of these saves nothing. They only work together."
              : "Each deduction is worked out on its own."}
          </p>
          <ul>
            {tips.map((tip) => (
              <TipRow key={tip.id} tip={tip} widest={widest} />
            ))}
          </ul>
          {found.gap > 0 && <Gap found={found} />}
        </>
      )}
    </DefaultLayout>
  );
}

function answer({ now, full, room, saved, putIn }: Tips): ReactNode[] {
  if (now.income === 0)
    return [
      "What do you earn in a year?",
      "Type your salary before tax, and see what each deduction would really save you.",
    ];
  if (now.income > SURCHARGE_FROM)
    return [
      "These tips stop at ₹50 lakh.",
      "A surcharge starts above that, and FinSeva doesn't work it out.",
    ];
  if (now.best.total === 0)
    return [
      "You pay no tax, so there's nothing to save.",
      `On ${rupees(now.income)} your tax is already ₹0. No deduction below can lower it.`,
    ];
  if (room === 0)
    return [
      "You've filled every deduction that has a cap.",
      now.saving === 0
        ? "Both regimes cost you the same."
        : now.best.regime === "old"
          ? `They're working: the old regime costs you ${rupees(now.saving)} less than the new one.`
          : `The new regime still costs you ${rupees(now.saving)} less, and it doesn't count any of them.`,
    ];
  if (saved === 0)
    return [
      <>
        Putting in {rupees(putIn)}
        <br />
        would save you nothing.
      </>,
      `That's the most you can still put into deductions with a cap. Only the old regime counts them, and ${
        full.saving === 0
          ? "it would just draw level with the new one."
          : `the new regime would still cost you ${rupees(full.saving)} less.`
      }`,
    ];

  return [
    <>
      Putting in {rupees(putIn)}
      <br />
      would save you {rupees(saved)}.
    </>,
    "That's the most tax you can still save with the deductions that have a cap. Only count money you'd spend or save anyway.",
  ];
}

function TipRow({ tip, widest }: { tip: Tip; widest: number }) {
  const { label, cap, claimed, room, saved, putIn } = tip;
  const claim = claimed > 0 && `You claim ${rupees(claimed)}. `;

  return (
    <li className="grid gap-x-10 gap-y-6 border-t-2 border-current py-9 last:border-b-2 lg:grid-cols-[minmax(0,4fr)_minmax(0,9fr)]">
      <div>
        <h3 className="text-3xl font-bold leading-none tracking-[-0.02em]">
          {label}
        </h3>
        <p className="mt-3 max-w-[28rem] text-xl leading-snug">
          {room === Infinity ? (
            <>
              {claim}There&apos;s no cap, so this is what ₹10,000 more would do.
            </>
          ) : room === 0 ? (
            `You claim the full ${rupees(cap)}. There's no room left.`
          ) : claim ? (
            `${claim}${rupees(room)} is left under the ${rupees(cap)} cap.`
          ) : (
            `You can claim up to ${rupees(cap)}.`
          )}
        </p>
      </div>
      {room > 0 && <InAndBack putIn={putIn} saved={saved} widest={widest} />}
    </li>
  );
}

// Coins put in, and under them the coins of tax that saves.
function InAndBack({
  putIn,
  saved,
  widest,
}: {
  putIn: number;
  saved: number;
  widest: number;
}) {
  return (
    <div className="grid content-start gap-2 text-2xl font-bold [--label:4px] sm:[--label:13rem]">
      <p className="flex flex-wrap items-center gap-y-1">
        <Coins amount={putIn} widest={widest} />
        <span className="ml-3">{rupees(putIn)} in</span>
      </p>
      <p className="flex flex-wrap items-center gap-y-1">
        <Coins saved amount={saved} widest={widest} />
        <span className="ml-3 first:ml-0">{rupees(saved)} saved</span>
      </p>
    </div>
  );
}

function Gap({ found: { gap, room } }: { found: Tips }) {
  return (
    <section className="mt-24 sm:mt-32">
      <h2 className={clsx(HEADLINE, "text-[clamp(2.1rem,4.9vw,5rem)]")}>
        The old regime wins once you claim {rupees(gap)} more.
      </h2>
      <p className="mt-5 max-w-[38rem] text-xl leading-snug">
        Until then, no deduction lowers your tax.{" "}
        {room > 0
          ? `The ones with a cap have ${rupees(room)} of room, so `
          : "The ones with a cap are full, so "}
        {gap > room
          ? "the rest would have to be house rent or education loan interest. Count those if you already pay them. They aren't worth starting for the tax."
          : "filling them gets you there."}
      </p>
    </section>
  );
}
