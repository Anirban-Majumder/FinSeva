import clsx from "clsx";
import { useEffect, useRef, useState } from "react";

import { AnswerBand, AnswerHeadline, answer } from "@/components/filing/Answer";
import {
  ClaimQuestions,
  IncomeQuestions,
  PaidQuestions,
} from "@/components/filing/Questions";
import { Comparison, HandOver } from "@/components/filing/Review";
import { Steps } from "@/components/filing/Steps";
import { HEADLINE, LINK, PAPER_BUTTON } from "@/components/styles";
import DefaultLayout from "@/layouts/default";
import { SURCHARGE_FROM } from "@/lib/tax";
import { STEPS, useTaxReturn, workOut, type StepId } from "@/lib/taxReturn";

export default function FileItYourself() {
  const { taxReturn, status, saveState, update } = useTaxReturn();
  const { salary, done } = taxReturn;
  const [first, setFirst] = useState<StepId>();
  const [opened, setOpened] = useState<StepId>();
  const [salaryMissing, setSalaryMissing] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);

  // Without a salary there is nothing to work out, whatever was done before.
  const next = salary
    ? (STEPS.find((s) => !done.includes(s.id))?.id ?? "review")
    : "income";

  // Fixed once the return loads, so typing can't switch the step.
  if (status === "ready" && !first) setFirst(next);

  const step = opened ?? first ?? next;
  const at = STEPS.findIndex((s) => s.id === step);
  const reviewing = step === "review";
  const worked = workOut(taxReturn);

  useEffect(() => {
    if (!opened) return;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView();
  }, [opened]);

  const finish = (id: StepId) => {
    if (!done.includes(id)) update({ done: [...done, id] });
  };

  const go = (to: StepId) => {
    if (step === "income" && to !== "income" && !salary) {
      setSalaryMissing(true);
      form.current?.querySelector<HTMLInputElement>("[inputmode]")?.focus();

      return;
    }
    setOpened(to);
  };

  const saved = (
    <p className="text-lg font-medium print:hidden" role="status">
      {saveState === "saving" && "Saving"}
      {saveState === "saved" &&
        (salary ? (
          <>
            Saved
            <span className="sr-only">. {answer(step, worked).join(" ")}</span>
          </>
        ) : (
          "Saves as you type"
        ))}
    </p>
  );

  const back = at > 0 && (
    <button
      className={clsx(LINK, "py-2 text-xl font-semibold print:hidden")}
      type="button"
      onClick={() => go(STEPS[at - 1].id)}
    >
      Back
    </button>
  );

  const surcharge = worked.income > SURCHARGE_FROM && (
    <p className="mt-8 max-w-[38rem] text-xl font-bold leading-snug print:mt-3 print:text-sm">
      These figures leave out surcharge, which starts above ₹50 lakh of income.
      Your real tax can be higher.
    </p>
  );

  return (
    <DefaultLayout
      needsAccount
      band={<AnswerBand step={step} worked={worked} />}
      headline={<AnswerHeadline step={step} worked={worked} />}
      title="Your return"
    >
      {/* Print is black on white, without the green band the layout draws. */}
      <style global jsx>{`
        @page {
          margin: 16mm;
        }
        @media print {
          main > :first-child {
            display: none;
          }
          .bg-seva,
          .landing-paper {
            background: #fff !important;
            color: #000 !important;
            --step: #fff !important;
          }
          .landing-paper > div {
            padding: 0 !important;
          }
        }
      `}</style>

      <div className="grid items-start gap-x-24 gap-y-16 sm:-mt-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] print:mt-0 print:block">
        <div>
          <h2
            ref={heading}
            className={clsx(
              HEADLINE,
              "scroll-mt-24 text-4xl sm:scroll-mt-32 focus:outline-none sm:text-5xl [@media(min-width:1024px)_and_(min-height:800px)]:scroll-mt-[75vh] print:hidden",
            )}
            tabIndex={-1}
          >
            {at + 1}. {STEPS[at].name}
          </h2>

          {reviewing ? (
            <>
              <Comparison />
              {surcharge}
            </>
          ) : (
            <form
              ref={form}
              noValidate
              className="[&_input]:scroll-mt-32"
              onSubmit={(e) => {
                e.preventDefault();
                if (salary) finish(step);
                go(STEPS[at + 1].id);
              }}
            >
              {step === "income" && (
                <IncomeQuestions salaryMissing={salaryMissing} />
              )}
              {step === "claims" && <ClaimQuestions />}
              {step === "paid" && <PaidQuestions />}
              {surcharge}
              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
                {back}
                <button className={PAPER_BUTTON} type="submit">
                  Continue
                </button>
                {saved}
              </div>
            </form>
          )}
        </div>
        <Steps
          className="lg:sticky lg:top-28 print:hidden"
          next={next}
          step={step}
          onGo={go}
        />
        {reviewing && (
          <div className="lg:col-span-full">
            <HandOver
              onPrint={() => {
                finish("review");
                window.print();
              }}
            />
            <div className="mt-12 flex items-center gap-8">
              {back}
              {saved}
            </div>
          </div>
        )}
      </div>

      {saveState === "failed" && (
        <div
          className="fixed inset-x-0 bottom-0 z-20 bg-[--error] text-[--button-text] print:hidden"
          role="alert"
        >
          <p className="mx-auto max-w-[1500px] px-5 py-4 pr-24 text-xl font-semibold leading-snug sm:px-10">
            Your last change didn&apos;t save. Check your connection, then{" "}
            <button
              className={clsx(LINK, "underline")}
              type="button"
              onClick={() => update({})}
            >
              save again
            </button>
            .
          </p>
        </div>
      )}
    </DefaultLayout>
  );
}
