import { useRouter } from "next/router";
import { useContext } from "react";

import { supabase } from "@/lib/supabaseClient";
import { SessionContext } from "@/lib/usercontext";

export function useLogOut() {
  const session = useContext(SessionContext);
  const router = useRouter();

  return async () => {
    if (
      session?.user.is_anonymous &&
      !window.confirm(
        "You're using FinSeva without an account, so logging out loses this return for good. Log out?",
      )
    )
      return;
    // Leave first, or the page we're on sends signed-out people to sign up.
    await router.push("/");
    await supabase.auth.signOut();
  };
}
