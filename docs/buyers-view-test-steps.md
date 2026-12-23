# "How buyers see you" study: test steps (about 5 minutes)

**Don't merge before the Monday, Dec 28 pilot is over.** Merge order: PR 48, then PR 49, then this one, then the computer-teams-respond pull request.

After merging, wait about 2 minutes for Vercel, then click **Rebuild on current rules** on the showcase and let it finish. The rebuild adds a positioning map and this study to each showcase team.

## 2-minute live check (do this first)

1. Open the **finished** showcase class and click **View as student** next to **Pulse Peak**.
2. Click **Research**. Under **Your reports**, click **How buyers see you**. Expected: a map with red rings (where the team placed its products), diamonds (what the product and price suggest), red dots (how buyers see them) and grey circles with two letters (rivals).
3. Look at the table under the map. Expected: a **Gap: meant vs. seen** column with labels such as "Close match" or "Wide gap: seen lower", and a plain reason on each row.
4. Change **Up (bottom to top)** to **Design and comfort**. Expected: the dots move, the rings disappear, and the table says "Not placed" for design. The team only placed itself on the two criteria from its own map.
5. Click **Results**, choose **Round 3** and scroll to **Reality check**. Expected: the free map is still there, now with diamonds labeled "What the product and price suggest".
6. Click **Back to class screen**.

## Side panel prompt (paste into Claude in Chrome)

```
On heart-race.vercel.app, I'm signed in as the instructor. Don't buy, change or delete anything. Do these and report PASS or FAIL for each, with what you saw:
1. On the class screen of the finished SHOWCASE class, click "View as student" next to Pulse Peak. Open Research. Find "How buyers see you" in the list of studies. Expected: it costs $30,000 and has a Preview button.
2. Under "Your reports", click "How buyers see you". Expected: a map, two dropdowns above it, a legend with "Where you placed it", "What the product and price suggest" and "How buyers see it", and a list of 7 rival teams.
3. Read the table under the map. Report the "Gap: meant vs. seen" value on each row. Expected: every row has a gap label and a reason in words, with no percentages or decimals.
4. Change the second dropdown to "Design and comfort". Expected: the map changes, and the design rows say "Not placed".
5. Open Results, Round 3, and scroll to "Reality check". Expected: the legend says "What the product and price suggest", not "Where buyers put it".
6. Click "Back to class screen".
```

## Buying it as a student (about 2 minutes, optional)

1. In your regular Chrome window, sign in as a student in a class where Round 2 or later is open.
2. Click **Research**, then **Buy** next to **How buyers see you**, and confirm. Expected: the report opens, and the marketing budget left drops by $30,000.
3. In Practice or Round 1 the button is replaced by "Available from Round 2".

## What was tested before this pull request

A full showcase class (Practice to Final) on real Postgres, a demo student buying the study in Round 2 (budget fell by exactly $30,000, a second purchase was refused, and the instructor preview was refused for students), and all automated tests.
