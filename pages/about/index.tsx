import Link from "next/link";

import { Section, TEXT_LINK } from "@/components/pages/Section";
import DefaultLayout from "@/layouts/default";
import { RULES, rupees, type Regime } from "@/lib/tax";
import { CLAIMS } from "@/lib/taxReturn";

const REPO = "https://github.com/Anirban-Majumder/FinSeva";

const TEAM = [
  { name: "Anirban Majumder", github: "Anirban-Majumder" },
  { name: "Aishik Mondal", github: "AishikMondal" },
  { name: "Archisha Upadhyaya", github: "Archisha-Upadhyaya" },
  { name: "TANKominator5", github: "TANKominator5" },
];

export default function About() {
  return (
    <DefaultLayout
      headline={
        <>
          India has two tax regimes.
          <br />
          FinSeva finds your cheaper one.
        </>
      }
      intro="It works out your tax under both from your salary, interest and deductions, and prepares your return for FY 2025-26 (AY 2026-27). It doesn’t submit the return. You do that yourself with the Income Tax Department."
      title="About"
    >
      <section className="pb-14 sm:pb-20">
        <h2 className="text-4xl font-bold leading-none tracking-[-0.02em] sm:text-6xl">
          These are the rules it uses.
        </h2>
        <p className="mb-12 mt-6 max-w-[38rem] text-xl leading-relaxed">
          The rates come from the{" "}
          <a
            className={TEXT_LINK}
            href="https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1"
          >
            Income Tax Department
          </a>
          . They sit in{" "}
          <a className={TEXT_LINK} href={`${REPO}/blob/main/lib/tax.ts`}>
            one file
          </a>
          , and these charts are drawn from it. Taxable income runs left to
          right in lakhs, and each step is the rate on that slice.
        </p>
        <div className="grid gap-x-16 gap-y-14 lg:grid-cols-2">
          <Rates name="New regime" regime="new">
            The {rupees(RULES.new.standardDeduction)} standard deduction comes
            off your salary first. The deductions listed below don’t count. A
            salary up to{" "}
            {rupees(RULES.new.rebateLimit + RULES.new.standardDeduction)} pays
            no tax, and just above that the tax is never more than the extra you
            earned, before cess.
          </Rates>
          <Rates name="Old regime" regime="old">
            The {rupees(RULES.old.standardDeduction)} standard deduction comes
            off your salary first, then your own deductions. If{" "}
            {rupees(RULES.old.rebateLimit)} or less is left, you pay no tax.
          </Rates>
        </div>
        <p className="mt-10 text-xl leading-relaxed">
          Both add 4% cess on top of the tax.
        </p>
      </section>

      <Section title="Deductions it knows">
        <ul className="space-y-2">
          {CLAIMS.map(({ id, label, cap }) => (
            <li key={id}>
              <strong>{id}</strong> {label}
              {cap < Infinity && `, up to ${rupees(cap)}`}
            </li>
          ))}
        </ul>
        <p>
          You enter each amount. FinSeva applies the limits, but it doesn’t work
          out your HRA exemption for you.
        </p>
      </Section>

      <Section title="What it leaves out">
        <p>If any of these apply to you, the figures may be wrong.</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>Income above ₹50 lakh, where surcharge starts.</li>
          <li>People aged 60 or over, and non-residents.</li>
          <li>
            Income other than salary and interest, such as rent, a business or
            profit from selling shares or property.
          </li>
          <li>Any deduction that isn’t in the list above.</li>
          <li>Late fees, and interest on tax paid late.</li>
          <li>Any year other than FY 2025-26.</li>
        </ul>
      </Section>

      <Section title="What’s real, and what isn’t">
        <p>
          <strong>The tax figures are real.</strong> They are worked out from
          the rules above, but they are estimates and not tax advice.
        </p>
        <p>
          <strong>Your return is really saved.</strong> The{" "}
          <Link className={TEXT_LINK} href="/privacypolicy">
            privacy page
          </Link>{" "}
          says what is stored and where.
        </p>
        <p>
          <strong>The assistant is a real AI model.</strong> It can still give
          wrong answers.
        </p>
        <p>
          <strong>The eCAs are samples.</strong> The people and fees are made
          up, and nobody can be booked.
        </p>
        <p>
          <strong>Nothing gets submitted.</strong> FinSeva is a portfolio
          project and has no connection to the tax department.
        </p>
      </Section>

      <section className="border-t-2 border-current pt-10 sm:pt-14">
        <h2 className="mb-8 text-4xl font-bold leading-none tracking-[-0.02em] sm:text-6xl">
          Four people made it.
        </h2>
        <ul className="border-b-2 border-current">
          {TEAM.map(({ name, github }) => (
            <li key={github}>
              <a
                className="grid items-baseline gap-x-10 gap-y-2 border-t-2 border-current py-6 transition-colors hover:bg-seva hover:text-seva-ink focus-visible:bg-seva focus-visible:text-seva-ink focus-visible:outline-none lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]"
                href={`https://github.com/${github}`}
              >
                <span className="text-3xl font-bold leading-none tracking-[-0.02em] sm:text-5xl">
                  {name}
                </span>
                <span className="text-xl">github.com/{github}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-xl">
          The code is{" "}
          <a className={TEXT_LINK} href={REPO}>
            on GitHub
          </a>
          .
        </p>
      </section>
    </DefaultLayout>
  );
}

const END = 3000000;
const percent = (rate: number) => `${Math.round(rate * 100)}%`;

// Width is income, height is the rate. Both charts share one scale.
function Rates({
  name,
  regime,
  children,
}: {
  name: string;
  regime: Regime;
  children: React.ReactNode;
}) {
  const steps = RULES[regime].slabs.map(([from, rate], i, all) => ({
    from,
    to: all[i + 1]?.[0] ?? END,
    rate,
  }));

  return (
    <div>
      <h3 className="mb-10 text-3xl font-bold leading-none">{name}</h3>
      <div
        aria-hidden
        className="flex h-[220px] items-end border-b-2 border-current sm:h-[280px]"
      >
        {steps.map(({ from, to, rate }) => (
          <div
            key={from}
            className="flex h-full flex-col justify-end px-px"
            style={{ width: `${((to - from) / END) * 100}%` }}
          >
            <span className="text-base font-bold sm:text-2xl">
              {percent(rate)}
            </span>
            <div
              className="rounded-t-md bg-seva"
              style={{ height: `${rate * 285}%` }}
            />
          </div>
        ))}
      </div>
      <div aria-hidden className="relative h-9 text-base font-medium">
        {steps.slice(1).map(({ from }) => (
          <span
            key={from}
            className="absolute -translate-x-1/2 pt-2"
            style={{ left: `${(from / END) * 100}%` }}
          >
            {from / 100000}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>{name} rates</caption>
        <thead>
          <tr>
            <th>Taxable income above</th>
            <th>Rate</th>
          </tr>
        </thead>
        <tbody>
          {steps.map(({ from, rate }) => (
            <tr key={from}>
              <td>{rupees(from)}</td>
              <td>{percent(rate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-6 max-w-[38rem] text-xl leading-relaxed">{children}</p>
    </div>
  );
}
