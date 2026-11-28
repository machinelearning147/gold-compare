# Gold Compare

Generic gold jewellery price calculator and **peer scenario comparison** dashboard. All vendor names, rates, making charges, and discounts are configurable. Nothing is tied to a real jeweller brand.

**Live app:** [https://gold-compare-phi.vercel.app](https://gold-compare-phi.vercel.app)  
Repo and hosting use the **machinelearning147** GitHub account. Auto-deploy setup: [docs/VERCEL_GIT.md](docs/VERCEL_GIT.md).

**Source:** [github.com/machinelearning147/gold-compare](https://github.com/machinelearning147/gold-compare)

Sibling project: GoldWise in the parent repo (full quotation workflow with BIS checks and extra charges).

## Run locally

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (default port 5173).

## Deploy

Static Vite build. On [Vercel](https://vercel.com), import the GitHub repo with build command `npm run build` and output directory `dist`, or run:

```bash
npx vercel --prod
```

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run test` | Vitest calculation tests |
| `npm run preview` | Preview production build |

## Features

- Global weight (with presets), GST %, currency, optional reference gold rate
- Unlimited pricing scenarios: percent or per-gram making, discounts on making
- Live comparison table (metrics × scenarios), Recharts visualizations, insights
- CSV / PDF export and clipboard summary
- Browser `localStorage` persistence

Sample scenarios are labeled as illustrative examples only.