# FluxP — Wealth, in perspective

A premium fintech & investment management dashboard built with Next.js (App Router, JavaScript), Tailwind CSS v4, GSAP + ScrollTrigger, Framer Motion, Recharts, Lenis and Lucide.

> **Demonstration product.** All prices, balances, transactions and insights are simulated and stored only in your browser (localStorage). No trades are executed and no money moves.

## Run

```bash
npm install
npm run dev
```

## Structure

```
app/                     Routes (dashboard, portfolio, investments/[symbol], markets, watchlist,
                         analytics, transactions, ai-insights, reports, settings, help)
components/
  layout/                AppShell (providers, preloader, shell)
  navigation/            Sidebar, Topbar, MobileNav, CommandMenu (Ctrl/⌘+K), NotificationPanel
  dashboard/             Overview cards
  portfolio/             Holdings table, asset drawer
  investments/           Investment cards, watchlist
  transactions/          Transaction rows + detail modal
  charts/                PerformanceChart, DonutChart, BarSeries, MultiLineChart, StackedAreaChart, Sparkline
  animations/            Preloader, PageTransition (+ScrollTrigger reveals), SmoothScroll, AmbientBackground
  modals/                Add funds / withdraw / trade / report (all simulated)
  ai/                    Insight chat UI
  ui/                    Design-system primitives
data/                    Asset universe, demo holdings, generated transactions, notifications
lib/                     Deterministic price series, portfolio maths, formatting, search, reports, AI engine
hooks/                   Data, motion and utility hooks
```

## Data model

Every figure is derived, not hard-coded: each asset has a deterministic simulated daily series ending at its demo price;
portfolio value history = Σ(quantity × price) + cash; allocation, returns, risk metrics and reports are computed from those.

## AI insights

`lib/ai/engine.js` exposes `getInsightProvider()` with a `respond(question, context)` method that streams text.
The bundled provider is rule-based and labelled as demo. Swap it for an API-backed provider to connect a real model.
