import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/router";
import { useContext } from "react";

import { Logo } from "@/components/landing/Logo";
import { LINK } from "@/components/styles";
import { ThemeSwitch } from "@/components/theme-switch";
import { useLogOut } from "@/lib/useLogOut";
import { SessionContext } from "@/lib/usercontext";

const NAV = [
  { href: "/dashboard", name: "Dashboard" },
  { href: "/fileityourself", name: "Return" },
  { href: "/recommendation", name: "Tips" },
  { href: "/eca", name: "eCAs" },
];

export function Header() {
  const session = useContext(SessionContext);
  const router = useRouter();
  const logOut = useLogOut();

  return (
    <header className="mx-auto grid w-full max-w-[1500px] grid-cols-[1fr_auto] items-center gap-x-8 gap-y-4 px-5 py-5 text-lg font-semibold print:hidden sm:px-10 md:grid-cols-[auto_1fr_auto]">
      <Link className={clsx(LINK, "flex items-center gap-3")} href="/">
        <Logo />
        <span className="text-2xl font-bold">FinSeva</span>
      </Link>
      <nav
        aria-label="Main"
        className="order-last col-span-2 flex gap-5 sm:gap-7 md:order-none md:col-span-1"
      >
        {NAV.map(({ href, name }) => (
          <Link
            key={href}
            aria-current={router.pathname === href ? "page" : undefined}
            className={clsx(
              LINK,
              "aria-[current=page]:underline aria-[current=page]:decoration-[3px]",
            )}
            href={href}
          >
            {name}
          </Link>
        ))}
      </nav>
      <div className="flex items-center gap-5">
        <ThemeSwitch classNames={{ wrapper: "!text-seva-ink" }} />
        {session ? (
          <>
            <Link className={LINK} href="/profile">
              Account
            </Link>
            <button
              className={clsx(LINK, "hidden whitespace-nowrap sm:block")}
              type="button"
              onClick={logOut}
            >
              Log out
            </button>
          </>
        ) : (
          <Link className={LINK} href="/login">
            Log in
          </Link>
        )}
      </div>
    </header>
  );
}
