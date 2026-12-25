import clsx from "clsx";
import Link from "next/link";

import { EmailForm } from "@/components/account/EmailForm";
import { GuestDoor } from "@/components/account/GuestDoor";
import { explain, useWayIn } from "@/components/account/attempt";
import { LINK } from "@/components/styles";
import DefaultLayout from "@/layouts/default";
import { supabase } from "@/lib/supabaseClient";

export default function LogIn() {
  const wayIn = useWayIn();
  const { working, problem, run } = wayIn;

  return (
    <DefaultLayout
      band={
        <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
          <section>
            <h2 className="mb-6 text-4xl font-bold leading-none tracking-[-0.02em]">
              Log in
            </h2>
            <EmailForm
              button="Log in"
              disabled={!!working}
              problem={problem?.way === "email" && explain(problem.error)}
              working={working === "email"}
              workingButton="Logging in"
              onSubmit={({ email, password }) =>
                run("email", "/dashboard", () =>
                  supabase.auth.signInWithPassword({ email, password }),
                )
              }
            />
            <p className="mt-8">
              No account yet?{" "}
              <Link
                className={clsx(LINK, "font-semibold underline")}
                href="/signup"
              >
                Create an account
              </Link>
            </p>
          </section>
          <GuestDoor {...wayIn} />
        </div>
      }
      headline="Your return is where you left it."
      title="Log in"
    />
  );
}
