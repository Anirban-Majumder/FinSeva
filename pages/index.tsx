import type { CoinScene } from "@/lib/coinScene";

import clsx from "clsx";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useContext, useEffect, useRef, useState } from "react";

import { Logo } from "@/components/landing/Logo";
import { Staircase } from "@/components/landing/Staircase";
import { ThemeSwitch } from "@/components/theme-switch";
import { fontBaloo } from "@/config/fonts";
import { Head } from "@/layouts/head";
import { DEDUCTIONS, computeTax, rupees } from "@/lib/tax";
import { SessionContext } from "@/lib/usercontext";

const Assistant = dynamic(() => import("@/components/landing/Assistant"), {
  ssr: false,
});

const MIN = 300000;
const MAX = 5000000;
const COIN = 10000;

const BUTTON =
  "inline-block rounded-full bg-seva-ink px-8 py-4 text-xl font-semibold text-white transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-seva-ink active:scale-95";
const LINK =
  "rounded underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current";
const HEADLINE = "font-extrabold leading-[0.92] tracking-[-0.03em]";

export default function Home() {
  const session = useContext(SessionContext);
  const [salary, setSalary] = useState(1800000);
  const [claimed, setClaimed] = useState(["80C"]);

  const deductions = DEDUCTIONS.filter((d) => claimed.includes(d.id));
  const newTax = computeTax(salary, "new");
  const oldTax = computeTax(
    salary,
    "old",
    deductions.reduce((sum, d) => sum + d.amount, 0),
  );
  const best = oldTax.total < newTax.total ? oldTax : newTax;
  const saving = Math.abs(oldTax.total - newTax.total);
  const topRate = best.slabs.filter((s) => s.income > 0).pop()?.rate ?? 0;

  const money = {
    coins: Math.round(salary / COIN),
    newTax: Math.round(newTax.total / COIN),
    oldTax: Math.round(oldTax.total / COIN),
  };

  const canvas = useRef<HTMLCanvasElement>(null);
  const regimes = useRef<HTMLElement>(null);
  const towerNew = useRef<HTMLDivElement>(null);
  const towerOld = useRef<HTMLDivElement>(null);
  const finale = useRef<HTMLElement>(null);
  const tick = useRef<HTMLSpanElement>(null);
  const scene = useRef<CoinScene>();
  const latestMoney = useRef(money);

  latestMoney.current = money;

  useEffect(() => {
    let gone = false;

    import("@/lib/coinScene")
      .then(({ createCoinScene }) =>
        createCoinScene(
          canvas.current!,
          {
            regimes: regimes.current!,
            towerNew: towerNew.current!,
            towerOld: towerOld.current!,
            finale: finale.current!,
            tick: tick.current!,
          },
          () => gone,
        ),
      )
      .then((created) => {
        scene.current = created;
        created?.setMoney(latestMoney.current);
      })
      // No WebGL: the page still works, just without the coins.
      .catch((error) => console.warn("Coins are off:", error));

    return () => {
      gone = true;
      scene.current?.dispose();
      scene.current = undefined;
    };
  }, []);

  useEffect(() => {
    scene.current?.setMoney(latestMoney.current);
  }, [money.coins, money.newTax, money.oldTax]);

  const start = session ? "/dashboard" : "/signup";

  const slider = (
    <label className="block">
      <span className="text-xl font-semibold">Yearly salary</span>
      <input
        aria-valuetext={rupees(salary)}
        className="coin-slider"
        max={MAX}
        min={MIN}
        step={50000}
        style={
          {
            "--filled": `${((salary - MIN) / (MAX - MIN)) * 100}%`,
          } as React.CSSProperties
        }
        type="range"
        value={salary}
        onChange={(e) => setSalary(Number(e.target.value))}
      />
      <span className="flex justify-between font-medium">
        <span>₹3 lakh</span>
        <span>₹50 lakh</span>
      </span>
    </label>
  );

  return (
    <div
      className={clsx(
        fontBaloo.variable,
        "relative overflow-x-clip bg-seva font-baloo text-lg text-seva-ink",
      )}
    >
      <Head />
      <canvas
        ref={canvas}
        aria-hidden
        className="pointer-events-none fixed inset-0 h-full w-full"
      />

      <header className="absolute inset-x-0 top-0 z-20 mx-auto flex max-w-[1500px] items-center justify-between px-5 py-5 sm:px-10">
        <Link className={clsx(LINK, "flex items-center gap-3")} href="/">
          <Logo />
          <span className="text-2xl font-bold">FinSeva</span>
        </Link>
        <nav className="flex items-center gap-5 text-lg font-semibold sm:gap-8">
          <ThemeSwitch classNames={{ wrapper: "!text-seva-ink" }} />
          <Link className={clsx(LINK, "hidden sm:block")} href="/Contact">
            Contact
          </Link>
          {session ? (
            <Link className={LINK} href="/dashboard">
              Dashboard
            </Link>
          ) : (
            <Link className={LINK} href="/login">
              Log in
            </Link>
          )}
        </nav>
      </header>

      <main>
        <section className="relative mx-auto min-h-[100svh] max-w-[1500px] px-5 pt-28 sm:px-10 sm:pt-32">
          <h1
            className={clsx(HEADLINE, "text-[clamp(3.2rem,8.1vw,8.6rem)]")}
          >
            You earn {rupees(salary)}.
            <br />
            You keep {rupees(salary - best.total)}.
          </h1>
          <div className="mt-8 grid items-start gap-8 lg:mt-10 lg:grid-cols-[minmax(0,34rem)_minmax(0,27rem)] lg:gap-20">
            {slider}
            <div>
              <p className="text-xl leading-snug">
                Every coin is ₹10,000 and the dark ones go to tax. FinSeva finds
                the regime that takes fewer of them, then helps you file.
              </p>
              <Link className={clsx(BUTTON, "mt-5")} href={start}>
                Start filing
              </Link>
            </div>
          </div>
        </section>

        <section ref={regimes} className="relative lg:h-[170svh]">
          <div className="top-0 mx-auto grid min-h-[100svh] max-w-[1500px] content-center items-center gap-8 lg:sticky px-5 py-10 sm:px-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,6fr)] lg:gap-16">
            <div>
              <h2
                className={clsx(HEADLINE, "text-[clamp(2.1rem,4.9vw,5rem)]")}
              >
                {/* Always two lines, so the checkboxes below stay put. */}
                {saving === 0 ? "Both regimes" : `The ${best.regime} regime`}
                <br />
                {saving === 0
                  ? "cost you the same."
                  : `saves you ${rupees(saving)}.`}
              </h2>
              <p className="mt-5 max-w-[34rem] text-xl leading-snug">
                The old regime lets you claim deductions. The new one drops most
                of them for lower rates. Tick what applies to you.
              </p>
              <ul className="mt-5 max-w-[34rem]">
                {DEDUCTIONS.map((d) => (
                  <li key={d.id}>
                    <label className="flex cursor-pointer items-center gap-4 py-2 text-lg font-medium sm:text-xl">
                      <input
                        checked={claimed.includes(d.id)}
                        className="peer sr-only"
                        type="checkbox"
                        onChange={() =>
                          setClaimed((ids) =>
                            ids.includes(d.id)
                              ? ids.filter((id) => id !== d.id)
                              : [...ids, d.id],
                          )
                        }
                      />
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/35 transition-colors peer-checked:bg-white peer-focus-visible:outline peer-focus-visible:outline-4 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-seva-ink peer-checked:[&>svg]:scale-100">
                        <svg
                          aria-hidden
                          className="h-6 w-6 scale-0 transition-transform"
                          fill="none"
                          stroke="#37B50C"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="4.5"
                          viewBox="0 0 24 24"
                        >
                          <path d="M5 12.5 10 19 20 3.5" />
                        </svg>
                      </span>
                      <span className="flex-1">{d.label}</span>
                      <span>{rupees(d.amount)}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-6">
              {[
                { ref: towerNew, tax: newTax, name: "New regime tax" },
                { ref: towerOld, tax: oldTax, name: "Old regime tax" },
              ].map(({ ref, tax, name }) => (
                <div key={name} className="flex flex-col text-center">
                  <div ref={ref} className="min-h-[34svh] flex-1 lg:min-h-[58svh]" />
                  <p className="pt-9 text-xl font-medium">{name}</p>
                  <p className="text-3xl font-extrabold sm:text-5xl">
                    {rupees(tax.total)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="relative z-10 landing-paper">
          <section className="mx-auto max-w-[1500px] px-5 py-24 sm:px-10 sm:py-36">
            <h2
              className={clsx(HEADLINE, "text-[clamp(2.3rem,6.6vw,7rem)]")}
            >
              {best.total === 0 ? (
                "You pay no tax at all."
              ) : (
                <>
                  Your top rate is {Math.round(topRate * 100)}%.
                  <br />
                  You really pay {Number(((best.total / salary) * 100).toFixed(1))}%.
                </>
              )}
            </h2>
            <p className="mb-16 mt-6 max-w-[38rem] text-xl leading-snug">
              Each rate only touches the slice of income inside its slab. Income
              runs left to right, rates go up, and the filled area is your tax
              under the {best.regime} regime.
            </p>
            <Staircase tax={best} />
            <p className="mt-10 text-xl leading-relaxed">
              {rupees(best.slabTax)} across the slabs
              {best.rebate > 0 && `, minus a ${rupees(best.rebate)} rebate`}, plus
              4% cess, comes to <strong>{rupees(best.total)}</strong>.
            </p>
          </section>

          <section className="pb-24 sm:pb-36">
            <h2
              className={clsx(
                HEADLINE,
                "mx-auto max-w-[1500px] px-5 pb-12 text-[clamp(2.3rem,6.6vw,7rem)] sm:px-10",
              )}
            >
              Do it yourself, or hand&nbsp;it&nbsp;over.
            </h2>
            <Way
              detail="One form for salary, deductions, TDS and tax already paid. Plans start at ₹0."
              href="/fileityourself"
              name="File it yourself"
              price="₹0"
            />
            <Way
              detail="Pick someone who works in English or Hindi and see their fee before you book. Fees run from ₹2,700 to ₹4,200."
              href="/eca"
              name="Hire an eCA"
              price="₹2,700+"
            />
            <Way
              detail="Ask about slabs, deductions or forms in plain words. It opens right here."
              name="Ask the assistant"
              price="Free"
              onClick={() =>
                document
                  .querySelector<HTMLElement>(".copilotKitButton")
                  ?.click()
              }
            />
          </section>
        </div>

        <section ref={finale} className="relative h-[230svh]">
          <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-end px-5 pb-[7svh] text-center">
            <p
              aria-label="Seva"
              className="whitespace-nowrap text-[min(36vw,54svh)] font-extrabold leading-[0.8] tracking-[-0.03em] text-white"
              role="img"
            >
              Se
              <span
                ref={tick}
                className="ml-[0.05em] inline-block h-[0.5em] w-[0.46em]"
              />
              a
            </p>
            <h2 className="mt-[7svh] text-3xl font-bold sm:text-5xl">
              Seva means service. Yours starts here.
            </h2>
            <Link className={clsx(BUTTON, "mt-7")} href={start}>
              Start filing
            </Link>
          </div>
        </section>
      </main>

      <footer className="relative z-10 bg-seva-ink text-white">
        <div className="mx-auto grid max-w-[1500px] gap-8 px-5 py-12 sm:px-10 lg:grid-cols-2">
          <p className="max-w-[36rem] text-base leading-snug">
            Figures are estimates for salaried residents under 60, at FY 2025-26
            rates. They are not tax advice.
          </p>
          <nav className="flex flex-wrap gap-x-8 gap-y-3 pr-16 text-lg font-semibold lg:justify-end">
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

      <Assistant />
    </div>
  );
}

type WayProps = {
  name: string;
  price: string;
  detail: string;
  href?: string;
  onClick?: () => void;
};

function Way({ name, price, detail, href, onClick }: WayProps) {
  const className =
    "group block w-full border-t-2 border-current text-left transition-colors last:border-b-2 hover:bg-seva hover:text-seva-ink focus-visible:bg-seva focus-visible:text-seva-ink focus-visible:outline-none";
  const row = (
    <span className="mx-auto grid max-w-[1500px] items-baseline gap-x-10 gap-y-3 px-5 py-8 sm:px-10 sm:py-11 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)_minmax(0,3fr)]">
      <span className="text-4xl font-bold leading-none tracking-[-0.02em] sm:text-6xl">
        {name}
      </span>
      <span className="max-w-[30rem] text-xl leading-snug">{detail}</span>
      <span className="text-4xl font-bold leading-none tracking-[-0.02em] sm:text-6xl lg:text-right">
        {price}
      </span>
    </span>
  );

  return href ? (
    <Link className={className} href={href}>
      {row}
    </Link>
  ) : (
    <button className={className} type="button" onClick={onClick}>
      {row}
    </button>
  );
}
