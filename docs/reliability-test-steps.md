# Test steps: save safety, stuck rounds, final CSV (PR 46)

Rules stay 1.1. No scores or market rules change. No need to rebuild the showcase.

## 1. Two-minute live check (after Vercel finishes deploying)
1. Open https://heart-race.vercel.app, sign in as the instructor and open any class that has played at least Round 1 (the showcase works).
2. On the class screen, click **Final weighted scores and grade bands**. The CSV should download (it used to fail when a team's score was negative).
3. Open the CSV. The column headers should include `game_performance_pct_of_best_team`, `game_performance_band`, `peer_score`, `peer_missing`, `estimate_performance_80_peer_20` and `estimate_band`. Student rows with no peer score show `peer_missing` = yes.
4. In View as student, open **Learn**. The board meeting lesson says "A 30-minute slot: 15 minutes presenting and 15 minutes of board questions" for both meetings. The Round 4 lesson's instructor note says warranty, support and loyalty "aren't in this version of the game yet".
5. Make a sample class (Create demo class), sign in as one of its students, change the mission on Decisions step 1 and wait for "Saved". Reload: the change is still there.

## 2. Paste-in prompt for the Claude in Chrome side panel
> I'm checking a Heart Race update on https://heart-race.vercel.app. I'm signed in as the instructor. Open my class list, open the showcase class, and download "Final weighted scores and grade bands". Tell me whether it downloaded, and list its column headers. Then click View as student on any team, open Learn, and quote the lines about the board meeting slot length and the Round 4 instructor note about warranty and support. Don't change anything.

## 3. What Claude tested (real Postgres, not the live site)
- Five people on one team saving different fields at the same moment, 10 times: old code lost 39 of 50 edits; new code lost 0.
- A research purchase at the same moment as five edits: old code lost the purchase and 4 edits; new code kept all of them.
- A round left marked "processing" 10 minutes ago: old code never retried it; new code processed it on the next page load. A round marked processing 1 minute ago (still running) is left alone.
- Final CSV for a class where every student team missed launch (score -3.7): no failure; the percent-of-best columns stay blank. Demo class: normal bands, `peer_missing` = yes.
- All 88 automated tests pass; the build passes.
