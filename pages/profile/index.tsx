import clsx from "clsx";
import Link from "next/link";
import { useContext, useState } from "react";

import { EmailForm } from "@/components/account/EmailForm";
import { emailTaken, explain, useAttempt } from "@/components/account/attempt";
import { Field } from "@/components/app/Fields";
import { LINK, PAPER_BUTTON } from "@/components/styles";
import DefaultLayout from "@/layouts/default";
import { supabase } from "@/lib/supabaseClient";
import { rupees } from "@/lib/tax";
import { useTaxReturn, workOut } from "@/lib/taxReturn";
import { useLogOut } from "@/lib/useLogOut";
import { SessionContext } from "@/lib/usercontext";

const COLUMNS = "grid gap-x-10 px-5 sm:px-10 lg:grid-cols-2";
const ROW = clsx(COLUMNS, "gap-y-3 py-8 sm:py-11");
const ROW_BUTTON = clsx(
  ROW,
  "w-full items-baseline border-t-2 border-current text-left transition-colors hover:bg-seva hover:text-seva-ink focus-visible:bg-seva focus-visible:text-seva-ink focus-visible:outline-none",
);
const UNDERLINED = clsx(LINK, "font-semibold underline");
const ROW_NAME =
  "text-4xl font-bold leading-none tracking-[-0.02em] sm:text-6xl";
const ROW_DETAIL = "max-w-[34rem] text-xl leading-snug";

export default function Account() {
  const user = useContext(SessionContext)?.user;
  const { taxReturn, saveState, update, clear } = useTaxReturn();
  const { working, problem, run } = useAttempt();
  const logOut = useLogOut();
  const [typedName, setTypedName] = useState<string>();
  const [deletion, setDeletion] = useState<
    "asking" | "deleting" | "deleted" | "failed"
  >();

  const guest = user?.is_anonymous;
  const name: string = taxReturn.name || user?.user_metadata.name || "";
  const { income } = workOut(taxReturn);

  const deleteReturn = async () => {
    setDeletion("deleting");
    const deleted = await clear();

    if (deleted) setTypedName(undefined);
    setDeletion(deleted ? "deleted" : "failed");
  };

  return (
    <DefaultLayout
      needsAccount
      band={
        guest && (
          <EmailForm
            newPassword
            button="Keep this return"
            disabled={!!working}
            problem={
              problem &&
              `${explain(problem.error)} ${emailTaken(problem.error) ? "Use a different one to keep this return." : ""}`
            }
            working={!!working}
            workingButton="Keeping this return"
            onSubmit={({ email, password }) =>
              run("email", () => supabase.auth.updateUser({ email, password }))
            }
          />
        )
      }
      headline={
        guest ? (
          "Log out and this return is gone."
        ) : name.trim() ? (
          <span className="[overflow-wrap:anywhere]">You&apos;re {name}.</span>
        ) : (
          "You haven't told us your name."
        )
      }
      intro={
        <span className="[overflow-wrap:anywhere]" role="status">
          {guest
            ? "You're using FinSeva without an account. Add an email and password to keep the return and open it on any device."
            : `You log in with ${user?.email}. Your return is saved to this account.`}
        </span>
      }
      title="Account"
    >
      {/* Cancels the page margin, so the rows run edge to edge. */}
      <div className="-mx-5 -my-14 border-b-2 border-current sm:-mx-10 sm:-my-20">
        <div className={ROW}>
          <h2 className={ROW_NAME}>Change my name</h2>
          <Field
            autoComplete="name"
            className="max-w-[34rem]"
            error={
              saveState === "failed" &&
              "Your name didn't save. Check your connection and type it again."
            }
            hint={saveState === "saving" ? "Saving." : "Saved as you type."}
            label="Your name"
            maxLength={80}
            value={typedName ?? name}
            onChange={(e) => {
              setTypedName(e.target.value);
              update({ name: e.target.value });
            }}
          />
        </div>

        <button className={ROW_BUTTON} type="button" onClick={logOut}>
          <span className={ROW_NAME}>Log out</span>
          <span className={ROW_DETAIL}>
            {guest
              ? "Without an account there is no way back to this return."
              : "Your return stays saved for when you log back in."}
          </span>
        </button>

        <button
          aria-expanded={!!deletion}
          className={ROW_BUTTON}
          type="button"
          onClick={() => setDeletion("asking")}
        >
          <span className={ROW_NAME}>Delete my return</span>
          <span className={ROW_DETAIL}>
            {income > 0
              ? `Erases the ${rupees(income)} of income and everything else you entered.`
              : "Erases everything you entered."}
          </span>
        </button>
        {deletion && (
          <div className={COLUMNS}>
            <div className="max-w-[34rem] space-y-6 pb-11 pt-6 text-xl leading-snug lg:col-start-2">
              {deletion === "deleted" ? (
                <p role="status">
                  Your return is deleted.{" "}
                  <Link className={UNDERLINED} href="/fileityourself">
                    Start a new one
                  </Link>
                </p>
              ) : (
                <>
                  <p>
                    There is no way to get it back.
                    {!guest && " Your account stays."}
                  </p>
                  {deletion === "failed" && (
                    <p className="font-semibold text-[--error]" role="alert">
                      Your return wasn&apos;t deleted. Check your connection and
                      try again.
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
                    <button
                      className={PAPER_BUTTON}
                      disabled={deletion === "deleting"}
                      type="button"
                      onClick={deleteReturn}
                    >
                      {deletion === "deleting"
                        ? "Deleting my return"
                        : "Yes, delete my return"}
                    </button>
                    <button
                      className={UNDERLINED}
                      disabled={deletion === "deleting"}
                      type="button"
                      onClick={() => setDeletion(undefined)}
                    >
                      Keep it
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </DefaultLayout>
  );
}
