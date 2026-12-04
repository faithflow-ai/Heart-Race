# Scorecard rules 1.1: test steps

## 2-minute live check (after merge and deploy, on heart-race.vercel.app)
1. Sign in as yourself and open your showcase class. Click **Rebuild on current rules** and wait for it to finish.
2. On the class page, the rules version for the rebuilt rounds reads **1.1**.
3. Click **Market rules** (scorecard weights): they read Market 30, Customer 15, Financial 30, Channel 15, Goals 10.
4. Click **View as student** on any team, open **Results**, and look at the Scorecard panel:
   - Weights read 30%, 15%, 30%, 15%, 10%.
   - Under the table, a line reads "Market: your share in your target boxes was __%. Those boxes hold __% of all buyers, so the share counts × 0.__ (reach factor)."
   - Check the total: 0.3 × Market + 0.15 × Customer + 0.3 × Financial + 0.15 × Channel + 0.1 × Goals = Total (within 0.1).
5. Open **Start here**, step "How you're scored": Financial reads "Dollar profit before one-time costs…" with no promotion ratio, and the worked example totals 69.

## Paste-in prompt for the Claude in Chrome side panel
"I'm signed in to heart-race.vercel.app as the instructor. Open my showcase class, click 'View as student' for the first team, open Results, and report: (1) the five scorecard weights, (2) the five point values and the total, (3) whether 0.3×Market + 0.15×Customer + 0.3×Financial + 0.15×Channel + 0.1×Goals equals the total within 0.1, and (4) the exact text of the 'Market: your share in your target boxes…' line. Then open Start here, find the scoring table, and quote the Financial row and the worked example line. Don't change anything."

## What changed
- Market = share in the ticked target cells × reach factor, where reach = (share of all buyers in those cells)^0.4.
- Financial = 100% dollar profit vs the best firm (return on promotion dropped; a loss still scores below 0, down to -100).
- Default weights: Market 30, Customer 15, Financial 30, Channel 15, Goals 10. Classes still on the old defaults (30/20/20/20/10) switch on their next processed or re-run round; custom weights are kept.
- Each stored round now records the weights it was scored with; older rounds keep showing 30/20/20/20/10.
- RULES_VERSION 1.0 -> 1.1.
