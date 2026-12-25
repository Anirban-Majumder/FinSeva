// Income tax for a salaried resident under 60, FY 2025-26 (AY 2026-27).
// Valid up to SURCHARGE_FROM.
// Rates: https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1

export const SURCHARGE_FROM = 5000000;

export type Regime = "new" | "old";

export const RULES = {
  new: {
    slabs: [
      [0, 0],
      [400000, 0.05],
      [800000, 0.1],
      [1200000, 0.15],
      [1600000, 0.2],
      [2000000, 0.25],
      [2400000, 0.3],
    ],
    standardDeduction: 75000,
    rebateLimit: 1200000,
    marginalRelief: true,
  },
  old: {
    slabs: [
      [0, 0],
      [250000, 0.05],
      [500000, 0.2],
      [1000000, 0.3],
    ],
    standardDeduction: 50000,
    rebateLimit: 500000,
    marginalRelief: false,
  },
};

export const DEDUCTIONS = [
  { id: "80C", label: "PPF, EPF, ELSS or life insurance", amount: 150000 },
  { id: "80D", label: "Health insurance", amount: 25000 },
  { id: "80CCD(1B)", label: "Extra NPS contribution", amount: 50000 },
  { id: "24(b)", label: "Home loan interest", amount: 200000 },
  { id: "HRA", label: "House rent (HRA), say", amount: 300000 },
];

export function computeTax(gross: number, regime: Regime, deductions = 0) {
  const rules = RULES[regime];
  const claimed = regime === "old" ? deductions : 0;
  const taxable = Math.max(0, gross - rules.standardDeduction - claimed);

  const slabs = rules.slabs.map(([from, rate], i) => {
    const to = rules.slabs[i + 1]?.[0] ?? Infinity;
    const income = Math.max(0, Math.min(taxable, to) - from);

    return { from, to, rate, income, tax: income * rate };
  });
  const slabTax = slabs.reduce((sum, slab) => sum + slab.tax, 0);

  let afterRebate = slabTax;

  if (taxable <= rules.rebateLimit) afterRebate = 0;
  else if (rules.marginalRelief)
    afterRebate = Math.min(slabTax, taxable - rules.rebateLimit);

  const cess = afterRebate * 0.04;

  return {
    regime,
    taxable,
    slabs,
    slabTax,
    rebate: slabTax - afterRebate,
    cess,
    total: Math.round(afterRebate + cess),
  };
}

export type TaxResult = ReturnType<typeof computeTax>;

export const rupees = (n: number) =>
  "₹" + Math.round(n).toLocaleString("en-IN");
