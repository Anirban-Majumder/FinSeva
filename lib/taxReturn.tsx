import type { Session } from "@supabase/supabase-js";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { supabase } from "@/lib/supabaseClient";
import { RULES, computeTax, type Regime } from "@/lib/tax";

export const CLAIMS = [
  { id: "80C", label: "PPF, EPF, ELSS or life insurance", cap: 150000 },
  { id: "80D", label: "Health insurance premium", cap: 25000 },
  { id: "80CCD(1B)", label: "Extra NPS contribution", cap: 50000 },
  { id: "24(b)", label: "Home loan interest", cap: 200000 },
  { id: "HRA", label: "House rent allowance (HRA) exemption", cap: Infinity },
  { id: "80E", label: "Education loan interest", cap: Infinity },
] as const;

export type ClaimId = (typeof CLAIMS)[number]["id"];

export const STEPS = [
  { id: "income", name: "Income" },
  { id: "claims", name: "Deductions" },
  { id: "paid", name: "Tax already paid" },
  { id: "review", name: "Review" },
] as const;

export type StepId = (typeof STEPS)[number]["id"];

export type TaxReturn = {
  name: string;
  salary: number;
  interest: number;
  claims: Partial<Record<ClaimId, number>>;
  tds: number;
  done: StepId[];
};

export const EMPTY_RETURN: TaxReturn = {
  name: "",
  salary: 0,
  interest: 0,
  claims: {},
  tds: 0,
  done: [],
};

export function workOut(r: TaxReturn) {
  const claimed = CLAIMS.reduce(
    (sum, c) => sum + Math.min(r.claims[c.id] ?? 0, c.cap),
    0,
  );
  // The standard deduction only comes off salary, never off interest.
  const tax = (regime: Regime) =>
    computeTax(
      Math.max(r.salary, RULES[regime].standardDeduction) + r.interest,
      regime,
      claimed,
    );
  const newTax = tax("new");
  const oldTax = tax("old");
  const best = oldTax.total < newTax.total ? oldTax : newTax;
  const income = r.salary + r.interest;

  return {
    income,
    claimed,
    newTax,
    oldTax,
    best,
    saving: Math.abs(oldTax.total - newTax.total),
    kept: income - best.total,
    // Positive: still to pay. Negative: refund.
    balance: best.total - r.tds,
  };
}

type Value = {
  taxReturn: TaxReturn;
  status: "loading" | "ready" | "error";
  saveState: "saved" | "saving" | "failed";
  update: (patch: Partial<TaxReturn>) => void;
  clear: () => Promise<boolean>;
};

const Context = createContext<Value | null>(null);

export const useTaxReturn = () => useContext(Context)!;

export function TaxReturnProvider({
  session,
  children,
}: {
  session: Session | null | undefined;
  children: ReactNode;
}) {
  const userId = session?.user.id;
  const [taxReturn, setTaxReturn] = useState(EMPTY_RETURN);
  const [status, setStatus] = useState<Value["status"]>("loading");
  const [saveState, setSaveState] = useState<Value["saveState"]>("saved");
  const latest = useRef(taxReturn);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  const show = (next: TaxReturn) => {
    latest.current = next;
    setTaxReturn(next);
  };

  useEffect(() => {
    let gone = false;

    show(EMPTY_RETURN);
    setStatus("loading");
    setSaveState("saved");

    if (userId)
      supabase
        .from("returns")
        .select("data")
        .eq("user_id", userId)
        .maybeSingle()
        .then(({ data, error }) => {
          if (gone) return;
          if (error) return setStatus("error");
          show({ ...EMPTY_RETURN, ...data?.data });
          setStatus("ready");
        });

    return () => {
      gone = true;
      clearTimeout(timer.current);
    };
  }, [userId]);

  // Ask before closing the tab in the moment before a change is saved.
  useEffect(() => {
    if (saveState !== "saving") return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();

    window.addEventListener("beforeunload", warn);

    return () => window.removeEventListener("beforeunload", warn);
  }, [saveState]);

  const update = (patch: Partial<TaxReturn>) => {
    const next = { ...latest.current, ...patch };

    show(next);
    setSaveState("saving");
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const { error } = await supabase
        .from("returns")
        .upsert({ user_id: userId, data: next });

      if (latest.current === next) setSaveState(error ? "failed" : "saved");
    }, 500);
  };

  const clear = async () => {
    clearTimeout(timer.current);
    const { error } = await supabase
      .from("returns")
      .delete()
      .eq("user_id", userId);

    if (!error) show(EMPTY_RETURN);

    return !error;
  };

  return (
    <Context.Provider value={{ taxReturn, status, saveState, update, clear }}>
      {children}
    </Context.Provider>
  );
}
