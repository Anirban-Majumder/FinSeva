import clsx from "clsx";
import Link from "next/link";

import { EmailForm } from "@/components/account/EmailForm";
import { GuestDoor } from "@/components/account/GuestDoor";
import { emailTaken, explain, useWayIn } from "@/components/account/attempt";
import { LINK } from "@/components/styles";
import DefaultLayout from "@/layouts/default";
import { supabase } from "@/lib/supabaseClient";

const UNDERLINED = clsx(LINK, "font-semibold underline");

export default function SignUp() {
  const wayIn = useWayIn();
  const { working, problem, run } = wayIn;

  return (
    <DefaultLayout
      band={
        <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
          <GuestDoor {...wayIn} />
          <section>
            <h2 className="mb-6 text-4xl font-bold leading-none tracking-[-0.02em]">
              Create an account
            </h2>
            <EmailForm
              askName
              newPassword
              button="Create account"
              disabled={!!working}
              note={
                <>
                  By creating an account you accept the{" "}
                  <Link className={UNDERLINED} href="/terms">
                    Terms
                  </Link>{" "}
                  and{" "}
                  <Link className={UNDERLINED} href="/privacypolicy">
                    Privacy policy
                  </Link>
                  .
                </>
              }
              problem={
                problem?.way === "email" && (
                  <>
                    {explain(problem.error)}{" "}
                    {emailTaken(problem.error) && (
                      <Link className={UNDERLINED} href="/login">
                        Log in instead
                      </Link>
                    )}
                  </>
                )
              }
              working={working === "email"}
              workingButton="Creating account"
              onSubmit={({ name, email, password }) =>
                run("email", "/fileityourself", () =>
                  supabase.auth.signUp({
                    email,
                    password,
                    options: { data: { name } },
                  }),
                )
              }
            />
            <p className="mt-8">
              Already have an account?{" "}
              <Link className={UNDERLINED} href="/login">
                Log in
              </Link>
            </p>
          </section>
        </div>
      }
      headline="Start with three details, or none."
      title="Sign up"
    />
  );
}
