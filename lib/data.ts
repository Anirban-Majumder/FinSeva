export type Language = "English" | "Hindi";

export type ECA = { name: string; fee: number; languages: Language[] };

// Invented people. Nobody here can be booked.
export const ECAS: ECA[] = [
  { name: "Ashok Ghosh", fee: 3000, languages: ["English"] },
  { name: "Rohit Mukherjee", fee: 2900, languages: ["Hindi"] },
  { name: "Priya Sharma", fee: 3250, languages: ["English"] },
  { name: "Partha Pramanik", fee: 3500, languages: ["English"] },
  { name: "Ayesha Patel", fee: 2700, languages: ["Hindi"] },
  { name: "Debashis Basu", fee: 4200, languages: ["English", "Hindi"] },
];
