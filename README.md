<div align="center">

<a href="docs/finseva.mp4"><img src="docs/finseva.webp" alt="FinSeva landing page: rupee coins fall into a pile, sort into two towers comparing tax regimes, then form the tick in the FinSeva logo" width="100%"></a>

# FinSeva

See what income tax takes from your salary, find the regime that costs less, and file.

[Live site](https://fin-seva.vercel.app) &nbsp;&nbsp; [Watch in 1080p](docs/finseva.mp4) &nbsp;&nbsp; [Run it locally](#run-it-locally)

</div>

## The landing page is the calculator

Drag your salary and every headline updates to answer for that number. Each coin is ₹10,000.

| | |
|---|---|
| **The pile** | Up to 500 coins with real physics. The dark ones go to tax. Push them around with your cursor. |
| **The towers** | Scroll, and the coins stack into new regime against old. Tick your deductions and watch the old tower shrink. Marigold coins are what the dearer regime costs on top. |
| **The staircase** | Income runs across, rates go up, and the filled area is your tax, so you can see why a 20% top rate isn't 20% of everything. |
| **The tick** | The same coins form the ✓ in Se✓a. *Seva* means service. |

The page also works with a keyboard, with reduced motion, in dark mode, on a phone, and without WebGL.

Tax figures use FY 2025-26 (AY 2026-27) rates for salaried residents under 60 earning up to ₹50 lakh. They include the standard deduction, the 87A rebate with marginal relief, and 4% cess. The rules live in [`lib/tax.ts`](lib/tax.ts). They are estimates, not tax advice.

## What's in the app

| Feature | Where | State |
|---|---|---|
| Tax and regime calculator | `/` | Works, no account needed |
| Tax saving tips | `/recommendation` | Works |
| Sign up and log in, by email or Google | `/signup`, `/login` | Needs Supabase |
| Profile and income details | `/profile`, `/userInfo` | Needs Supabase |
| File it yourself | `/fileityourself` | Saves your return to Supabase. Does not submit to the Income Tax Department |
| Chat assistant | Every page | Needs a Groq API key |
| Hire an eCA | `/eca` | Sample profiles, booking isn't connected |
| Income tax summary | `/incometaxsummary` | Returns mock data |

## Built with

- [Next.js 14](https://nextjs.org) (pages router), React 18 and TypeScript
- [Three.js](https://threejs.org) and [Rapier](https://rapier.rs) for the coins
- [Tailwind CSS](https://tailwindcss.com) and [NextUI](https://nextui.org)
- [Supabase](https://supabase.com) for accounts and data
- [CopilotKit](https://copilotkit.ai) with Llama 3.3 70B on [Groq](https://groq.com) for the assistant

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
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
GROQ_API_KEY=your-groq-key
```

The Supabase project needs a `profiles` table and an `income_tax_returns` table, plus Google sign-in if you want it. To see only the landing page, placeholder Supabase values are enough.

```bash
pnpm dev
```

Then open [localhost:3000](http://localhost:3000).

## Where things live

```
pages/index.tsx         landing page
lib/coinScene.ts        the coins: physics, towers and tick
lib/tax.ts              slabs, rebates, deductions
components/landing/     landing page parts
pages/                  the rest of the app, one folder per route
pages/api/              assistant and summary endpoints
```

## Team

[Anirban Majumder](https://github.com/Anirban-Majumder), [Aishik Mondal](https://github.com/AishikMondal), [Archisha Upadhyaya](https://github.com/Archisha-Upadhyaya) and [TANKominator5](https://github.com/TANKominator5)

## License

[MIT](LICENSE)
