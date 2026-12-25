<div align="center">

<a href="docs/finseva-brag.mp4"><img src="docs/finseva-brag.webp" alt="FinSeva launch video: a salary slider pours rupee coins into a pile, the coins stack into two towers comparing tax regimes, ticking deductions makes the old regime cheaper, and the coins end as the tick in FinSeva" width="100%"></a>

# FinSeva

See what income tax takes from your salary, find the regime that costs less, and file.

[Live site](https://fin-seva.vercel.app) &nbsp;&nbsp; [Watch with sound](docs/finseva-brag.mp4) &nbsp;&nbsp; [Run it locally](#run-it-locally)

</div>

## The landing page is the calculator

Drag your salary and every headline updates to answer for that number. Each coin is ₹10,000.

<a href="docs/finseva.mp4"><img src="docs/finseva.webp" alt="Screen recording of the FinSeva landing page: the salary slider, the regime towers, the tax staircase and the coin tick" width="100%"></a>

<sub>The live page, recorded as you'd scroll it. [Watch in 1080p](docs/finseva.mp4)</sub>

| | |
|---|---|
| **The pile** | Up to 500 coins with real physics. The dark ones go to tax. Push them around with your cursor. |
| **The towers** | Scroll, and the coins stack into new regime against old. Tick your deductions and watch the old tower shrink. Marigold coins are what the dearer regime costs on top. |
| **The staircase** | Income runs across, rates go up, and the filled area is your tax, so you can see why a 20% top rate isn't 20% of everything. |
| **The tick** | The same coins form the ✓ in Se✓a. *Seva* means service. |

The page also works with a keyboard, with reduced motion, in dark mode, on a phone, and without WebGL.

Tax figures use FY 2025-26 (AY 2026-27) rates for salaried residents under 60 earning up to ₹50 lakh. They include the standard deduction, the 87A rebate with marginal relief, and 4% cess. The rules live in [`lib/tax.ts`](lib/tax.ts). They are estimates, not tax advice.

## What's in the app

FinSeva is a portfolio project. It prepares a return, it never submits one.

| Page | What it does |
|---|---|
| `/` | Tax and regime calculator, no account needed |
| `/signup`, `/login` | Email and password, or try it without an account |
| `/fileityourself` | Income, deductions and tax already paid, with the answer updating as you type. Saves as you go and ends in a regime comparison you can print |
| `/dashboard` | What you keep, your refund or what's left to pay, and the steps left |
| `/recommendation` | What each deduction would really save you, worked out from your own numbers |
| `/profile` | Turn a guest return into an account, change your name, delete your return |
| `/eca` | Sample accountant profiles. The people are made up and can't be booked |
| Chat assistant | On every page. Answers only on the deployed site, see below |

## Built with

- [Next.js 14](https://nextjs.org) (pages router), React 18 and TypeScript
- [Three.js](https://threejs.org) and [Rapier](https://rapier.rs) for the coins
- [Tailwind CSS](https://tailwindcss.com) and [NextUI](https://nextui.org)
- [Supabase](https://supabase.com) for accounts and data
- [CopilotKit](https://copilotkit.ai) and the [AI SDK](https://ai-sdk.dev) with Gemini 3.5 Flash-Lite for the assistant

## Run it locally

You need Node.js 22 and [pnpm](https://pnpm.io). On Node 24 the chat assistant crashes.

```bash
git clone https://github.com/Anirban-Majumder/FinSeva.git
cd FinSeva
pnpm install
```

Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-key
```

In a new [Supabase](https://supabase.com) project:

1. Run [`supabase/schema.sql`](supabase/schema.sql) in the SQL editor. It makes one table, where people can only reach their own row.
2. Under Authentication, allow anonymous sign-ins and turn off "Confirm email".

To see only the landing page, placeholder Supabase values are enough.

The chat assistant reaches Gemini through a private gateway that checks for this project's Vercel identity, so it won't answer in your copy. To use your own [Gemini API key](https://aistudio.google.com/apikey), change `createGoogle` in [`pages/api/copilotkit.ts`](pages/api/copilotkit.ts): remove `baseURL` and set `apiKey` to your key.

```bash
pnpm dev
```

Then open [localhost:3000](http://localhost:3000).

## Where things live

```
pages/                  one folder per route, index.tsx is the landing page
layouts/default.tsx     the green band and paper every other page sits on
components/app/         header, footer, form fields and the coin roll
components/landing/     landing page parts
lib/tax.ts              slabs, rebates, cess
lib/taxReturn.tsx       the saved return: loading, saving and working it out
lib/coinScene.ts        the 3D coins: physics, towers and tick
supabase/schema.sql     the database
```

## Team

[Anirban Majumder](https://github.com/Anirban-Majumder), [Aishik Mondal](https://github.com/AishikMondal), [Archisha Upadhyaya](https://github.com/Archisha-Upadhyaya) and [TANKominator5](https://github.com/TANKominator5)

## License

[MIT](LICENSE)

The launch video's music is "Happy Beats / Business Moves Vol. 1". Music: Sascha Ende, [ende.app](https://ende.app/en) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), trimmed to fit.
