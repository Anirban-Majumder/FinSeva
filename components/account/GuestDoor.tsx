import clsx from "clsx";

import { explain, type useWayIn } from "./attempt";

import { HEADLINE } from "@/components/styles";
import { supabase } from "@/lib/supabaseClient";

export function GuestDoor({
  working,
  problem,
  run,
}: ReturnType<typeof useWayIn>) {
  const opening = working === "guest";

  return (
    <div className="flex flex-col">
      <button
        className="group flex min-h-[19rem] w-full flex-1 flex-col rounded-[2rem] bg-seva-ink p-6 text-left text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-seva-ink sm:p-10"
        disabled={!!working}
        type="button"
        onClick={() =>
          run("guest", "/fileityourself", () =>
            supabase.auth.signInAnonymously(),
          )
        }
      >
        <span
          className={clsx(HEADLINE, "text-[clamp(2.6rem,5.8vw,5.6rem)]")}
        >
          {opening ? "Opening your return" : "Try it without an account"}
        </span>
        <span className="mt-5 max-w-[30rem] text-xl leading-snug">
          You get an empty return to fill in, saved as you go. Add an email and
          password later if you want to keep it.
        </span>
        <span
          aria-hidden
          className="relative mt-auto block h-24 border-b-2 border-current sm:h-32 lg:h-40"
        >
          <img
            alt=""
            className={clsx(
              "absolute bottom-0 h-14 w-14 transition-[left,transform] duration-700 ease-in-out motion-reduce:transition-none sm:h-20 sm:w-20 lg:h-28 lg:w-28",
              opening
                ? "left-full -translate-x-full rotate-[360deg]"
                : "left-0 group-hover:left-full group-hover:-translate-x-full group-hover:rotate-[360deg] group-focus-visible:left-full group-focus-visible:-translate-x-full group-focus-visible:rotate-[360deg]",
            )}
            src="/coin.svg"
          />
        </span>
      </button>
      {problem?.way === "guest" && (
        <p
          className="mt-4 font-semibold leading-snug text-[--error]"
          role="alert"
        >
          {explain(problem.error)}
        </p>
      )}
    </div>
  );
}
