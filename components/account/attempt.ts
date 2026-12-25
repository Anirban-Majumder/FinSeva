import { isAuthRetryableFetchError, type AuthError } from "@supabase/supabase-js";
import { useRouter } from "next/router";
import { useContext, useEffect, useRef, useState } from "react";

import { SessionContext } from "@/lib/usercontext";

export type Way = "email" | "guest";

type Call = () => Promise<{ error: AuthError | null }>;

// One attempt at a time. After a success it stays busy, because the page is
// about to change.
export function useAttempt() {
  const [working, setWorking] = useState<Way>();
  const [problem, setProblem] = useState<{ way: Way; error: AuthError }>();

  const run = async (way: Way, call: Call) => {
    setWorking(way);
    setProblem(undefined);
    const { error } = await call();

    if (!error) return;
    setProblem({ way, error });
    setWorking(undefined);
  };

  return { working, problem, run };
}

export function useWayIn() {
  const signedIn = !!useContext(SessionContext);
  const router = useRouter();
  const { working, problem, run } = useAttempt();
  const destination = useRef("/dashboard");

  // The only redirect on these pages, so "just signed up" can't race with
  // "was already signed in".
  useEffect(() => {
    if (signedIn) router.replace(destination.current);
  }, [signedIn, router]);

  return {
    working,
    problem,
    run: (way: Way, goTo: string, call: Call) => {
      destination.current = goTo;

      return run(way, call);
    },
  };
}

export const emailTaken = (error: AuthError) =>
  error.code === "user_already_exists" || error.code === "email_exists";

export function explain(error: AuthError) {
  if (isAuthRetryableFetchError(error))
    return "FinSeva can't be reached. Check your connection and try again.";

  switch (error.code) {
    case "invalid_credentials":
      return "That email and password don't match an account. Check both and try again.";
    case "user_already_exists":
    case "email_exists":
      return "That email already has an account.";
    case "weak_password":
      return "That password is too short or too easy to guess. Use at least 6 characters.";
    case "email_address_invalid":
    case "validation_failed":
      return "That email address doesn't look right. Check it and try again.";
    default:
      return "That didn't work. Wait a minute, then try again.";
  }
}
