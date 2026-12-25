import clsx from "clsx";

import { answer } from "@/components/filing/Answer";
import { balanceText } from "@/components/filing/Steps";
import { Staircase } from "@/components/landing/Staircase";
import { HEADLINE, LINK, PAPER_BUTTON } from "@/components/styles";
import { RULES, rupees, type TaxResult } from "@/lib/tax";
import { CLAIMS, useTaxReturn, workOut } from "@/lib/taxReturn";

const minus = (n: number) => (n > 0 ? `−${rupees(n)}` : rupees(0));

// Both regimes, line by line.
export function Comparison() {
  const { taxReturn } = useTaxReturn();
  const worked = workOut(taxReturn);
  const { income, claimed, newTax, oldTax, saving, best } = worked;
  const { name, salary, tds } = taxReturn;

  const lines: {
    name: string;
    value: (tax: TaxResult) => string;
    sum?: true;
  }[] = [
    { name: "Income", value: () => rupees(income) },
    {
      name: "Standard deduction",
      value: (t) => minus(Math.min(salary, RULES[t.regime].standardDeduction)),
    },
    {
      name: "Your deductions",
      value: (t) => minus(t.regime === "old" ? claimed : 0),
    },
    { name: "Taxable income", value: (t) => rupees(t.taxable), sum: true },
    { name: "Tax across the slabs", value: (t) => rupees(t.slabTax) },
    { name: "Rebate", value: (t) => minus(t.rebate) },
    { name: "Cess at 4%", value: (t) => rupees(t.cess) },
    { name: "Total tax", value: (t) => rupees(t.total), sum: true },
    { name: "Already paid", value: () => minus(tds) },
  ];

  const column = (tax: TaxResult) =>
    clsx(
      "px-2 text-right sm:px-6",
      saving > 0 && tax === best && "bg-[--step]",
    );

  return (
    <>
      <div className="mb-6 hidden print:block">
        <p className="text-3xl font-extrabold">
          {name.trim() || "Income tax return"}
        </p>
        <p>
          Income tax worked out for FY 2025-26 (AY 2026-27).{" "}
          {answer("review", worked).join(" ")}
        </p>
      </div>

      <table className="mt-8 w-full text-left text-base font-medium sm:text-xl print:mt-0 print:text-sm">
        <caption className="sr-only">
          Your tax under the new and the old regime
        </caption>
        <thead>
          <tr className="align-bottom">
            <td />
            {[newTax, oldTax].map((tax) => (
              <th
                key={tax.regime}
                className={clsx(
                  column(tax),
                  "rounded-t-xl pb-3 pt-4 text-lg font-bold leading-tight sm:text-2xl print:py-1 print:text-base",
                )}
                scope="col"
              >
                {saving > 0 && tax === best && (
                  <span className="mb-3 ml-auto block w-fit rounded-lg bg-seva-marigold px-2 py-1 text-base text-seva-ink sm:px-3 sm:text-xl print:mb-0 print:bg-transparent print:p-0 print:text-sm print:text-black">
                    Saves you {rupees(saving)}
                  </span>
                )}
                {tax.regime === "new" ? "New regime" : "Old regime"}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lines.map((line) => (
            <tr
              key={line.name}
              className={line.sum && "border-y-2 border-current font-extrabold"}
            >
              <th
                className="py-3 pr-2 [font-weight:inherit] leading-tight print:py-1"
                scope="row"
              >
                {line.name}
              </th>
              {[newTax, oldTax].map((tax) => (
                <td key={tax.regime} className={column(tax)}>
                  {line.value(tax)}
                </td>
              ))}
            </tr>
          ))}
          <tr className="border-y-2 border-current text-lg font-extrabold leading-none sm:text-3xl print:text-base">
            <th
              className="py-5 pr-2 [font-weight:inherit] print:py-2"
              scope="row"
            >
              Refund or left to pay
            </th>
            {[newTax, oldTax].map((tax) => (
              <td key={tax.regime} className={column(tax)}>
                {balanceText(tax.total - tds)}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </>
  );
}

// How the tax adds up, then what to do with it.
export function HandOver({ onPrint }: { onPrint: () => void }) {
  const { taxReturn } = useTaxReturn();
  const { income, best } = workOut(taxReturn);
  const { salary, interest, claims, tds } = taxReturn;
  const topRate = best.slabs.filter((s) => s.income > 0).pop()?.rate ?? 0;

  const entered = [
    ["Yearly salary before tax", rupees(salary)],
    ["Interest from savings and FDs", rupees(interest)],
    ...CLAIMS.filter((c) => claims[c.id]).map((c) => {
      const amount = claims[c.id]!;

      return [
        c.id === "HRA" ? c.label : `${c.label}, section ${c.id}`,
        amount > c.cap
          ? `${rupees(c.cap)} of ${rupees(amount)}`
          : rupees(amount),
      ];
    }),
    ["Tax already taken off (TDS)", rupees(tds)],
  ];

  return (
    <>
      {best.total > 0 && (
        <section className="mb-20 mt-4 sm:mb-28 sm:mt-12 print:hidden">
          <h2 className={clsx(HEADLINE, "text-[clamp(2.1rem,4.9vw,5rem)]")}>
            Your top rate is {Math.round(topRate * 100)}%.
            <br />
            You really pay {Number(((best.total / income) * 100).toFixed(1))}%.
          </h2>
          <p className="mb-14 mt-6 max-w-[38rem] text-xl leading-snug">
            The filled area is the {rupees(best.slabTax)} of tax across the
            slabs in the {best.regime} regime, before any rebate and cess.
            Income runs left to right and rates go up.
          </p>
          <Staircase tax={best} />
        </section>
      )}

      <section className="grid gap-x-20 gap-y-10 lg:grid-cols-2 print:mt-8 print:block">
        <div>
          <h2
            className={clsx(
              HEADLINE,
              "text-[clamp(2.1rem,4.9vw,5rem)] print:text-xl print:tracking-normal",
            )}
          >
            FinSeva doesn&apos;t submit this. You do.
          </h2>
          <p className="mt-6 max-w-[34rem] text-xl leading-snug print:mt-1 print:max-w-none print:text-sm">
            File your return yourself at{" "}
            <a
              className={clsx(LINK, "font-semibold underline")}
              href="https://www.incometax.gov.in"
              rel="noreferrer"
              target="_blank"
            >
              incometax.gov.in
            </a>
            . Keep this page beside you and check each figure against your Form
            16.
          </p>
          <button
            className={clsx(PAPER_BUTTON, "mt-8 print:hidden")}
            type="button"
            onClick={onPrint}
          >
            Print or save as PDF
          </button>
        </div>
        <div className="print:mt-6">
          <h3 className="mb-3 text-2xl font-bold print:mb-1 print:text-base">
            What you entered
          </h3>
          <dl className="border-b-2 border-current">
            {entered.map(([label, value]) => (
              <div
                key={label}
                className="flex items-baseline justify-between gap-6 border-t-2 border-current py-3 leading-tight print:border-t print:py-1 print:text-sm"
              >
                <dt>{label}</dt>
                <dd className="text-right font-bold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <p className="mt-6 hidden text-sm print:block">
        Estimates for a salaried resident under 60, prepared with FinSeva. Not
        tax advice, and not submitted to the tax department.
      </p>
    </>
  );
}
