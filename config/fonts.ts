import {
  Baloo_2 as FontBaloo,
  Fira_Code as FontMono,
  Inter as FontSans,
} from "next/font/google";

export const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const fontMono = FontMono({
  subsets: ["latin"],
  variable: "--font-mono",
});

// The rupee sign lives in latin-ext.
export const fontBaloo = FontBaloo({
  subsets: ["latin", "latin-ext"],
  variable: "--font-baloo",
});
