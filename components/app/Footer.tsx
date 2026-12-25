import Link from "next/link";

import { LINK } from "@/components/styles";

export const Footer = () => (
  <footer className="relative z-10 bg-seva-ink text-white print:hidden">
    <div className="mx-auto grid max-w-[1500px] gap-8 px-5 py-12 sm:px-10 lg:grid-cols-2">
      <p className="max-w-[36rem] text-base leading-snug">
        Figures are estimates for salaried residents under 60, at FY 2025-26
        rates. They are not tax advice. FinSeva is a portfolio project: it
        prepares a return but does not submit it.
      </p>
      <nav
        aria-label="Footer"
        className="flex flex-wrap gap-x-8 gap-y-3 pr-16 text-lg font-semibold lg:justify-end"
      >
        <Link className={LINK} href="/about">
          About
        </Link>
        <Link className={LINK} href="/Contact">
          Contact
        </Link>
        <Link className={LINK} href="/terms">
          Terms
        </Link>
        <Link className={LINK} href="/privacypolicy">
          Privacy
        </Link>
        <a
          className={LINK}
          href="https://github.com/Anirban-Majumder/FinSeva"
        >
          GitHub
        </a>
      </nav>
    </div>
  </footer>
);
