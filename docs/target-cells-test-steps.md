# Target cells, Market tab and Debrief share slides (test steps)

## 2-minute live check (right after merging)

1. Wait about 2 minutes after merging. Open heart-race.vercel.app and sign in as yourself.
2. Open the showcase full class and click **Rebuild on current rules**. Wait until it finishes. Old rounds were scored under the old rule, and the new entrant's sales by region weren't saved before.
3. Click **Debrief (project in class)**, pick **Round 5**, and step through the slides. You should see 5 new **Share:** slides (one per segment), each with a big "All regions" donut and 4 smaller region donuts with tables. After them come **Scorecard by area** (every firm's 5 area points) and **Financials**.
4. Untick **Show AI rivals**. AI rows leave the tables, and the shares stay shares of the whole market.
5. Go back to the class screen, click **View as student** on any team, and open the new **Market** tab in the top menu. You should see:
   - **Where you rank**: 5 segments by All regions plus 4 regions, with your share and rank in each box. Target boxes are outlined.
   - **Share by segment and region**: click a segment, then a region such as Asia-Pacific. The donut and table update.
   - **Standings** with all 5 areas, and the **Financial comparison**.
6. In the class in progress, open **Decisions, step 1**. "Target segments by region" is now a grid of checkboxes, and the Goals box shows one share goal per ticked box.

Paste-in prompt for the Claude in Chrome side panel:
"On heart-race.vercel.app (I'm signed in as the instructor), open the SHOWCASE full class and click Rebuild on current rules, then wait for it to finish. Open Debrief (project in class), choose Round 5 and list every slide title. Open 'Share: Fitness Enthusiasts & Athletes' and report the leader and its share in All regions and in each of the 4 regions. Then go back to the class, click View as student on the first team, open the Market tab and report: the outlined (target) boxes in 'Where you rank', the team's share and rank in each one, and whether the donut changes when you click Asia-Pacific. Finally open Decisions step 1 and say whether you see a grid of segment-by-region checkboxes. Report any error messages or blank sections."

## What changed
- **Target cells.** Decisions step 1 replaces the separate segment and region checkboxes with a 5 by 4 grid. Each ticked box gets its own share goal. The Market score is the team's share in each ticked box, weighted by that box's buyers. Customer awareness and Channel coverage use the same boxes. Teams that never tick a box (AI rivals, older classes, the showcase) are scored on every target segment in every target region, as before plus regions.
- **Market tab** for students after each scored round, with AI rivals and the Orvane entrant shown the same way everywhere (grey shades for AI, dark slate for the entrant). Prices, products, budgets and promotion spending aren't sent to the browser.
- **Debrief:** 5 share slides, Scorecard by area, Financials. The discussion questions only ask, never answer.
- Wording in Start here, the quiz, the Learn lesson, the briefing and the rules reference.

## Checked before the PR (real Postgres, like the live site)
- Showcase class built from scratch. Market tab works for Rounds 1, 5 and the Final. The Round 5 debrief shows Orvane. No page errors.
- The Market API response has no price, promotion, budget, capital, plan or product fields.
- Demo class, signed in as a student: unticked the boxes, ticked Fitness in North America and Europe, and set goals of 15% and 20%. The boxes saved, the segment and region lists followed, and the change log reads "target segments by region from none to Fitness Enthusiasts & Athletes in North America, ...".
- After the round was scored, the goals table showed one row per box (goal 15, actual 10.4; goal 20, actual 17.5). The Market score's raw share (14.2%) sits between the two box shares, weighted by buyers.
- 77 automated tests pass, 7 of them new (cell scoring, buyer weighting, older decisions, goal rows, refusing unknown boxes, market view totals of 100%, entrant by region).

## Note
PR 25 (balance changes) also edits the Channel score lines. Whichever PR merges second needs a small merge. The fairness thread will rerun its test on the two together.
