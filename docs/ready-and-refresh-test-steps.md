# Test steps: "Edited since marked ready" and faster side panels

**Merge after the Dec 28 pilot.** The second change touches the code that saves decisions, so the live site stays as it is until the pilot is over.

Rules stay 1.1. No scores or market rules change. No need to rebuild the showcase.

## 1. The live check (about 3 minutes)
Merge first and give Vercel a couple of minutes. Use a demo class that is open at Round 2 or later. If you deleted the last one, create a new one.

**You: sign in as a fake student**
1. On https://heart-race.vercel.app, open the demo class. Copy the shared password, click **Show fake student logins** and copy one email of a student who is on a team. Note which team.
2. Click **Sign out**, then sign in with that email and password.

**Claude in Chrome: does the clicking**

3. Open the Claude side panel and paste the prompt from section 2. Wait for its report.

**You: check the class screen**

4. Sign out, sign back in as yourself and open the class.
5. In that team's row, under **This round**, you should see **✓ Team says ready** and next to or under it **Edited since marked ready**.

Paste Claude's report into the project and say what step 5 showed.

## 2. Paste-in prompt for the Claude in Chrome side panel
> I'm checking an update to Heart Race on https://heart-race.vercel.app. I'm signed in as a fake student in a demo class, so changing values is fine. Please do all of this and report exactly what you see. Don't reload the page unless I say so.
>
> A. Open Decisions, step 3 (Markets and channels). Is there a yellow "Carried forward from last round" note? If so, tick or untick one channel and watch the bar at the bottom. When it says "All changes saved", is the yellow note gone at the same moment? If there is no note, say so and go on.
>
> B. Open step 4 (Price and promotion). Write down the "planned" amount in the money panel on the right. Add 20,000 to the first promotion box in the first row, then click an empty part of the page. When the bar says "All changes saved", has the "planned" amount gone up by about $20K at the same moment, or does it take longer? Roughly how many seconds?
>
> C. Open step 6 (Review and ready). If the team is already marked ready, click "Mark not ready" first. Click "Mark our team ready" and wait for "All changes saved".
>
> D. Go back to step 4, change the first price by 1 and wait for "All changes saved". Open step 6 again. Does it still say Ready? It should.
>
> Finish with a list: A, B, C and D, each pass or fail, with what you saw. Don't sign out, and don't change anything else.

## 3. What changed
- **Class screen:** a team that marked itself ready and then changed something now shows "Edited since marked ready". The ready mark stays on. Clicking "Looks right, keep it" doesn't count as a change. Marking ready again clears the note. The class screen shows how things stood when it loaded, so reload it to see the latest.
- **Decisions:** the "Carried forward" note, the step list, the marketing budget figures and the over-budget warnings now update with each save. Before, they waited for a check that runs every 20 seconds.

## 4. What Claude tested (real Postgres, not the live site)
- Before: the budget figures and the "Carried forward" note caught up about 19 seconds after "All changes saved". After: they are right at the moment it appears.
- Ready, then a teammate's price change: the note shows. "Looks right, keep it" alone: no note. Not ready, then ready again: the note clears. Next round: back to "Not marked ready".
- Typing quickly across four boxes, then reloading: all four kept. Two teammates saving at the same moment: both edits kept.
- All 88 automated tests, the type check and the build pass.
