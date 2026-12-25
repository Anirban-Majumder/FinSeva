import Link from "next/link";
import { useContext } from "react";

import { Section, TEXT_LINK } from "@/components/pages/Section";
import DefaultLayout from "@/layouts/default";
import { rupees } from "@/lib/tax";
import { CLAIMS, STEPS, useTaxReturn } from "@/lib/taxReturn";
import { SessionContext } from "@/lib/usercontext";

export default function Privacy() {
  const session = useContext(SessionContext);
  const { taxReturn, status } = useTaxReturn();
  const mine = session && status === "ready";

  const stored = [
    {
      name: "Email",
      value: session?.user.is_anonymous
        ? "None, you’re a guest"
        : session?.user.email,
    },
    {
      name: "Name",
      value: taxReturn.name || session?.user.user_metadata.name,
    },
    { name: "Yearly salary", value: rupees(taxReturn.salary) },
    { name: "Interest", value: rupees(taxReturn.interest) },
    {
      name: "Deductions",
      value: CLAIMS.filter((c) => taxReturn.claims[c.id])
        .map((c) => `${c.id} ${rupees(taxReturn.claims[c.id]!)}`)
        .join(", "),
    },
    { name: "Tax already paid", value: rupees(taxReturn.tds) },
    {
      name: "Steps you’ve finished",
      value: STEPS.filter((s) => taxReturn.done.includes(s.id))
        .map((s) => s.name)
        .join(", "),
    },
  ];

  return (
    <DefaultLayout
      headline={
        <>
          Your return is saved.
          <br />
          It’s never sold.
        </>
      }
      intro={
        <>
          FinSeva keeps what you type so you can come back to it. It goes to an
          AI company only if you ask the chat assistant something.
          <span className="mt-3 block font-semibold">
            Last updated 25 December 2026
          </span>
        </>
      }
      title="Privacy"
    >
      <section className="pb-14 sm:pb-20">
        <h2 className="text-4xl font-bold leading-none tracking-[-0.02em] sm:text-6xl">
          {mine ? "This is what’s saved about you." : "This is what it saves."}
        </h2>
        <p className="mb-10 mt-6 max-w-[38rem] text-xl leading-relaxed">
          {mine
            ? "These are your own details, as they are stored now."
            : session && status === "error"
              ? "Your own details didn’t load. Reload the page to try again."
              : "Once you log in, your own details show up in this list."}
        </p>
        <dl className="border-b-2 border-current">
          {stored.map(({ name, value }) => (
            <div
              key={name}
              className="grid grid-cols-1 items-baseline gap-x-16 gap-y-1 border-t-2 border-current py-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
            >
              <dt
                className={
                  mine
                    ? "text-xl"
                    : "text-2xl font-bold leading-tight sm:text-3xl"
                }
              >
                {name}
              </dt>
              {mine && (
                <dd className="break-words text-2xl font-bold leading-tight sm:text-3xl">
                  {value || "Nothing yet"}
                </dd>
              )}
            </div>
          ))}
        </dl>
        <p className="mt-6 max-w-[38rem] text-xl leading-relaxed">
          Supabase, the company that runs the login, also holds your password,
          the name you signed up with and a record of when you logged in.
          FinSeva never keeps your password. Guests have no email or password.
        </p>
      </section>

      <Section title="Where it’s kept">
        <p>
          In a Supabase database, where your login can only reach your own
          return. Whoever runs FinSeva can open the database itself, so use
          made-up figures if you would rather they didn’t see yours.
        </p>
        <p>
          Your browser keeps your login session and your light or dark choice.
          It also keeps temporary copies of pages, for when your connection
          drops. Clearing this site’s data in your browser removes them.
        </p>
      </Section>
      <Section title="What the assistant sees">
        <p>
          While you’re logged in, each question you ask is sent with your whole
          return, including your name. It passes through a private server on
          its way to Google, the company that runs the AI model. FinSeva
          doesn’t save the chat.
        </p>
        <p>
          If you don’t want that, don’t use the assistant. Nothing goes to
          Google until you send a message. Its answers can be wrong.
        </p>
        <p>
          CopilotKit, the toolkit behind the chat window, sometimes reports to
          its makers that it was used. That report leaves out your question and
          your return.
        </p>
      </Section>
      <Section title="What it’s not used for">
        <p>
          There are no ads and no tracking scripts. Your details aren’t sold or
          used for marketing, and nothing is sent to the Income Tax Department.
        </p>
      </Section>
      <Section title="How to delete it">
        <p>
          Choose “Delete my return” on{" "}
          <Link className={TEXT_LINK} href="/profile">
            your account page
          </Link>{" "}
          and it’s removed from the database at once.
        </p>
        <p>
          If you’re a guest, do that before you log out. Logging out cuts you
          off from the return but doesn’t delete it.
        </p>
        <p>
          Your login stays after that, along with the name you signed up with.
          FinSeva has no button to remove those yet.
        </p>
      </Section>
    </DefaultLayout>
  );
}
