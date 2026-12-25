import { Field, MoneyField } from "@/components/app/Fields";
import { rupees } from "@/lib/tax";
import { CLAIMS, useTaxReturn, workOut, type ClaimId } from "@/lib/taxReturn";

const TEXT = "max-w-[38rem] text-xl leading-snug";
const FIELDS = "mt-8 grid items-start gap-x-8 gap-y-7 sm:grid-cols-2";

export function IncomeQuestions({ salaryMissing }: { salaryMissing: boolean }) {
  const { taxReturn, update } = useTaxReturn();

  return (
    <div className={FIELDS}>
      <Field
        autoComplete="name"
        hint="It goes at the top of your printed return."
        label="Your name"
        maxLength={80}
        value={taxReturn.name}
        onChange={(e) => update({ name: e.target.value })}
      />
      <MoneyField
        error={
          salaryMissing &&
          !taxReturn.salary &&
          "Type your yearly salary, then continue."
        }
        hint="The gross salary on your Form 16."
        label="Yearly salary before tax"
        value={taxReturn.salary}
        onChange={(salary) => update({ salary })}
      />
      <MoneyField
        hint="Add up the year's interest from every account."
        label="Interest from savings and FDs"
        value={taxReturn.interest}
        onChange={(interest) => update({ interest })}
      />
    </div>
  );
}

export function ClaimQuestions() {
  const { taxReturn, update } = useTaxReturn();
  const { claimed, best, saving } = workOut(taxReturn);
  const without = workOut({ ...taxReturn, claims: {} });
  const saved = without.best.total - best.total;

  const hint = (id: ClaimId, cap: number) => {
    if (id === "HRA") return "The exempt amount is on your Form 16.";
    if (cap === Infinity) return `Section ${id}. All of it counts.`;
    if ((taxReturn.claims[id] ?? 0) > cap)
      return (
        <strong>
          Section {id}. Only {rupees(cap)} of this counts.
        </strong>
      );

    return `Section ${id}. Up to ${rupees(cap)} counts.`;
  };

  return (
    <>
      <p className={`mt-4 ${TEXT}`}>
        These only count in the old regime. The new one ignores them and charges
        lower rates instead. Leave out what you don&apos;t have.
      </p>
      <div className={FIELDS}>
        {CLAIMS.map(({ id, label, cap }) => (
          <MoneyField
            key={id}
            hint={hint(id, cap)}
            label={label}
            value={taxReturn.claims[id] ?? 0}
            onChange={(amount) =>
              update({ claims: { ...taxReturn.claims, [id]: amount } })
            }
          />
        ))}
      </div>
      <div className="mt-10 border-t-2 border-current pt-5">
        <p className="flex flex-wrap items-baseline justify-between gap-x-6 text-2xl font-bold">
          <span>Counts in the old regime</span>
          <span>{rupees(claimed)}</span>
        </p>
        <p className={`mt-2 ${TEXT}`}>
          {claimed === 0
            ? "With no deductions, there is nothing for the old regime to count."
            : saved > 0
              ? `Your deductions cut your tax by ${rupees(saved)}, because they make the old regime the cheaper one.`
              : saving > 0
                ? `Your deductions change nothing so far. The new regime is still ${rupees(saving)} cheaper without them.`
                : "Your deductions change nothing so far. Both regimes cost the same."}
        </p>
      </div>
    </>
  );
}

export function PaidQuestions() {
  const { taxReturn, update } = useTaxReturn();

  return (
    <>
      <p className={`mt-4 ${TEXT}`}>
        Your employer and your bank usually take tax off before they pay you.
        That is TDS, and it comes off your bill here.
      </p>
      <div className={FIELDS}>
        <MoneyField
          hint="Add up the TDS on your Form 16 and Form 26AS, counting each amount once. Leave it empty if nothing was taken."
          label="Tax already taken off (TDS)"
          value={taxReturn.tds}
          onChange={(tds) => update({ tds })}
        />
      </div>
    </>
  );
}
