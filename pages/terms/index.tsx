import Link from "next/link";

import { Section, TEXT_LINK } from "@/components/pages/Section";
import DefaultLayout from "@/layouts/default";

export default function Terms() {
  return (
    <DefaultLayout
      headline={
        <>
          It’s free.
          <br />
          It’s not tax advice.
        </>
      }
      intro={
        <>
          These are the terms for using FinSeva, in plain words.
          <span className="mt-3 block font-semibold">
            Last updated 25 December 2026
          </span>
        </>
      }
      title="Terms"
    >
      <Section title="What you get">
        <p>
          FinSeva is a portfolio project. It works out your income tax for{" "}
          <span className="whitespace-nowrap">FY 2025-26</span> under both
          regimes and helps you prepare a return. There is nothing to pay for.
        </p>
      </Section>
      <Section title="You submit your own return">
        <p>
          FinSeva doesn’t send anything to the Income Tax Department. When your
          figures are ready, you submit the return yourself on the department’s
          own site. A return that’s finished here hasn’t been filed.
        </p>
        <p>
          The eCAs are sample profiles. The people are made up and nobody can be
          booked.
        </p>
      </Section>
      <Section title="Check the figures">
        <p>
          They are estimates for salaried residents under 60 with income up to
          ₹50 lakh.{" "}
          <Link className={TEXT_LINK} href="/about">
            The About page
          </Link>{" "}
          lists the rules used and what is left out.
        </p>
        <p>
          Check them before you file or pay anything. What you file is your
          decision and your responsibility.
        </p>
      </Section>
      <Section title="The assistant can be wrong">
        <p>
          Its answers come from an AI model and nobody checks them first. Don’t
          rely on one without looking it up.
        </p>
      </Section>
      <Section title="Keep your password to yourself">
        <p>Anyone who has it can read, change or delete your return.</p>
      </Section>
      <Section title="It comes as is">
        <p>
          FinSeva may have mistakes, and it may change or go offline. Keep your
          own copy of anything you need.
        </p>
      </Section>
      <Section title="Your details stay out of ads">
        <p>
          FinSeva doesn’t sell what you enter or use it for marketing. The{" "}
          <Link className={TEXT_LINK} href="/privacypolicy">
            privacy page
          </Link>{" "}
          says what is stored, where, and how to delete it.
        </p>
      </Section>
    </DefaultLayout>
  );
}
