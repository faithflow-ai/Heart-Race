# Test steps: three fixes from the Dec 28 pilot

**Merge last, after PRs 48, 49, 50 and 51.** Display and wording only. The rules version doesn't change, and finished rounds keep the results they have. The price concern shows from the next round a class scores.

## 1. The live check (about 4 minutes, after Vercel finishes deploying)
Use a demo class, not a class people are playing. On **Your classes**, click **Create demo class** if you don't have one. It opens at Round 3.

**You: sign in as a fake student**
1. Open the demo class. Copy the shared password, click **Show fake student logins** and copy the email of a student on the team **ValueFit**.
2. Click **Sign out**, then sign in with that email and password in your regular Chrome window.

**Claude in Chrome: does the clicking**

3. Open the Claude side panel and paste the prompt from section 2. Wait for its report.

**You: close the round and look at Results**

4. Sign out, sign back in as yourself, open the demo class and click **Close and score Round 3 now**.
5. Click **View as student** next to ValueFit, then open **Results**.
6. The **Top concern** in the dark card at the top should say "The price of ValueFit One is too high for buyers you target", and name Budget & First-Time Buyers. It should not say what price would work.

## 2. Paste-in prompt for the Claude in Chrome side panel
```
I'm checking an update to Heart Race on https://heart-race.vercel.app. I'm signed in as a fake student in a demo class, so changing values is fine. Please do this and report exactly what you see.

A. Open Decisions, step 3 (Markets and channels). In each region the team has entered, copy the Setup fee column for all channels. Ticked channels should say "Already paid" and the others should show a dollar amount.

B. Untick one channel that says "Already paid". It should still say "Already paid". Tick it again and wait for "All changes saved".

C. Open step 4 (Price and promotion). Set the price of the product ValueFit One to 500 in every region. Wait for "All changes saved".

D. Open Start here and go to the last step, Quick check. Choose the middle answer for all 5 questions and click "Check my answers". It should say 1 of 5 right. Then pick the correct answers and check again. Tell me which position (first, middle or last) was right for each question. Don't click the Finish button.

Finish with a list: A, B, C and D, each pass or fail, with what you saw. Don't sign out, and don't change anything else.
```

## 3. What changed
- **Markets and channels:** a channel the team already has open in a region says "Already paid" instead of the fee. The charge itself was always right. A channel that was dropped in an earlier round shows its fee again, because reopening it does cost the fee.
- **Top concerns:** price now comes first when it's the problem, with the product, the buyer group and the region. There are two cases:
  - Nobody in a target group will pay the price.
  - The team raised a price and lost at least a quarter of its share with a target group, and price was the biggest reason the game can see. This one says the increase "may have" cost buyers.
  - It never gives the ceiling or the expected price. Those stay in the paid Price willing to pay study. A premium product isn't flagged for a group that the team's other product serves.
- **Quick check:** the right answers are now last, first, last, middle, first. The questions and wording are the same.

## 4. What Claude tested (not the live site)
All of this ran on a test copy with PRs 48, 49, 50, 51 and this one merged in that order, with no conflicts.
- 115 of 115 automated tests, the type check and the build pass.
- A demo class on real Postgres, through the real screens: steps A, B and D above, then ValueFit One's price tripled and the round scored. The price concern came first on Results.
- 40 full seasons with 8 computer teams: the concern showed for about 1 team in 7 each round.
