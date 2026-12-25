import clsx from "clsx";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { useContext, useEffect, type ReactNode } from "react";

import { Head } from "./head";

import { Footer } from "@/components/app/Footer";
import { Header } from "@/components/app/Header";
import { BUTTON, HEADLINE } from "@/components/styles";
import { fontBaloo } from "@/config/fonts";
import { useTaxReturn } from "@/lib/taxReturn";
import { SessionContext } from "@/lib/usercontext";

const Assistant = dynamic(() => import("@/components/landing/Assistant"), {
  ssr: false,
});

type Props = {
  title: string; // browser tab
  headline: ReactNode;
  intro?: ReactNode;
  band?: ReactNode; // sits on the green, under the headline
  needsAccount?: boolean; // waits for the saved return, sends signed-out people to sign up
  children?: ReactNode; // sits on paper; without it the page stays green
};

export default function DefaultLayout({
  title,
  headline,
  intro,
  band,
  needsAccount,
  children,
}: Props) {
  const session = useContext(SessionContext);
  const { status } = useTaxReturn();
  const router = useRouter();
  const signedOut = needsAccount && session === null;

  useEffect(() => {
    if (signedOut) router.replace("/signup");
  }, [signedOut, router]);

  const waiting = needsAccount && status !== "ready";
  const failed = waiting && status === "error";

  return (
    <div
      className={clsx(
        fontBaloo.variable,
        "relative flex min-h-screen flex-col overflow-x-clip bg-seva font-baloo text-lg text-seva-ink",
      )}
    >
      <Head title={title} />
      <Header />
      <main className="flex flex-1 flex-col">
        <div className="mx-auto w-full max-w-[1500px] px-5 pb-12 pt-8 sm:px-10 sm:pb-16 sm:pt-12">
          <h1 className={clsx(HEADLINE, "text-[clamp(2.6rem,6.2vw,6rem)]")}>
            {failed
              ? "Your return didn't load."
              : waiting
                ? "Getting your return."
                : headline}
          </h1>
          {failed && (
            <button
              className={clsx(BUTTON, "mt-8")}
              type="button"
              onClick={() => router.reload()}
            >
              Try again
            </button>
          )}
          {!waiting && intro && (
            <p className="mt-6 max-w-[38rem] text-xl leading-snug">{intro}</p>
          )}
          {!waiting && band && <div className="mt-10">{band}</div>}
        </div>
        {!waiting && children && (
          <div className="landing-paper flex-1">
            <div className="mx-auto max-w-[1500px] px-5 py-14 sm:px-10 sm:py-20">
              {children}
            </div>
          </div>
        )}
      </main>
      <Footer />
      <div className="print:hidden">
        <Assistant />
      </div>
    </div>
  );
}
