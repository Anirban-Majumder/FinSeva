import { BUTTON } from "@/components/styles";
import DefaultLayout from "@/layouts/default";

const INCLUDE = [
  "Your yearly salary",
  "Each deduction and its amount",
  "The figure FinSeva showed",
  "The figure you expected",
];

const NEW_ISSUE = `https://github.com/Anirban-Majumder/FinSeva/issues/new?body=${encodeURIComponent(
  INCLUDE.map((line) => `${line}:\n`).join("\n"),
)}`;

export default function Contact() {
  return (
    <DefaultLayout
      band={
        <div className="grid gap-x-20 gap-y-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <ul className="border-b-2 border-seva-ink">
            {INCLUDE.map((line) => (
              <li
                key={line}
                className="border-t-2 border-seva-ink py-4 text-3xl font-bold leading-none tracking-[-0.02em] sm:py-6 sm:text-5xl"
              >
                {line}
              </li>
            ))}
          </ul>
          <div>
            <p className="text-2xl font-bold leading-snug">
              Issues are public. Leave out your name, PAN, Aadhaar and anything
              else that identifies you.
            </p>
            <a className={`${BUTTON} mt-7`} href={NEW_ISSUE}>
              Open an issue
            </a>
            <p className="mt-6 text-xl leading-snug">
              You need a free GitHub account. For anything other than a wrong
              figure, say what you did and what happened.
            </p>
          </div>
        </div>
      }
      headline={
        <>
          Found a wrong figure?
          <br />
          Show us the numbers.
        </>
      }
      intro="FinSeva takes reports as issues on GitHub. Put these four things in yours, so the sum can be checked."
      title="Contact"
    />
  );
}
