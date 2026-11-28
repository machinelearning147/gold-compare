# Vercel ↔ Git (machinelearning147)

Target: **machinelearning147/gold-compare** → **gold-compare** on Vercel, production branch **`main`**.

## One-time: GitHub App access

Vercel must see your GitHub repos. Until this is done, linking fails with `repo_not_found`.

1. Open **[Install Vercel GitHub App](https://github.com/apps/vercel/installations/new)** while logged into **machinelearning147**.
2. Choose **Only select repositories** → **gold-compare** (or all repos on that account).
3. In Vercel (log in as **machinelearning147**, e.g. “Continue with GitHub”):  
   [Project Git settings](https://vercel.com/shravans-projects-6a2ccc41/gold-compare/settings/git) → connect **machinelearning147/gold-compare**, production branch **main**.

Or from the repo root after step 1–2:

```bash
chmod +x scripts/link-vercel-git.sh
./scripts/link-vercel-git.sh
```

## Verify

```bash
npx vercel project inspect gold-compare
```

Under **Git**, you should see the repository connected (not “Not connected”).

## Test auto-deploy

```bash
git commit --allow-empty -m "chore: test Vercel git deploy"
git push origin main
```

Within 1–2 minutes: [Vercel deployments](https://vercel.com/shravans-projects-6a2ccc41/gold-compare) should show a new **Production** build.