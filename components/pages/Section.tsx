import type { ReactNode } from "react";

import clsx from "clsx";

import { LINK } from "@/components/styles";

export const TEXT_LINK = clsx(LINK, "font-semibold underline decoration-2");

// One topic: big heading on the left, plain words on the right.
export const Section = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <section className="grid gap-x-16 gap-y-6 border-t-2 border-current py-10 first:border-t-0 first:pt-0 last:pb-0 sm:py-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
    <h2 className="text-balance text-4xl font-bold leading-none tracking-[-0.02em] sm:text-5xl">
      {title}
    </h2>
    <div className="max-w-[38rem] space-y-5 text-xl leading-relaxed">
      {children}
    </div>
  </section>
);
