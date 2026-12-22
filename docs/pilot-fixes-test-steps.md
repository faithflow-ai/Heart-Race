# Test steps: number boxes and Pause (pilot fixes)

Rules stay 1.1. No scores or market rules change. No need to rebuild the showcase.

## 1. The live check (about 3 minutes, one time)
This covers both fixes and saving, so there is nothing separate to check for PR 46. It uses your class **DEMO: Sample class Dec 22**, open at Round 3 and paused. Merge first and give Vercel a couple of minutes.

**You: sign in as a fake student**
1. On https://heart-race.vercel.app, open that class. Copy the shared password, click **Show fake student logins** and copy one email of a student who is on a team.
2. Click **Sign out**, then sign in with that email and password.

**Claude in Chrome: does the clicking**

3. Open the Claude side panel and paste the prompt from section 2. Wait for its report.

**You: check Pause (3 clicks)**

4. Sign out, sign back in as yourself and open the class. Status should say **Paused**.
5. Click **Close and score Round 3 now** and confirm. Status should still say **Paused**. Before the fix it changed to Running.
6. Click **Final weighted scores and grade bands**. A file should download.

Paste Claude's report into the project and say what steps 5 and 6 showed.

## 2. Paste-in prompt for the Claude in Chrome side panel
> I'm checking an update to Heart Race on https://heart-race.vercel.app. I'm signed in as a fake student in a demo class, so changing values is fine. Please do all of this and report exactly what you see. Type with real key presses, and don't clear a box before typing in it.
>
> A. Open Decisions, step 5 (Forecast and production). In the first product's table, click the first Sales forecast box, type 14000, press Tab, and type 14000 in the Production box. Click an empty part of the page. What do both boxes show? They should show 14,000.
>
> B. Open step 4 (Price and promotion). In the first row, click the List price box, type 150, press Tab, and type 60000. Click an empty part of the page. What do the two boxes show? They should show 150 and 60,000.
>
> C. Open step 1 (Strategy and goals). Replace the Mission text with "Live check of saving". Wait until the bar at the bottom says "All changes saved".
>
> D. Reload the page. Is the mission still "Live check of saving"? Open steps 4 and 5 again: are the numbers still 150, 60,000, 14,000 and 14,000?
>
> Finish with a list: A, B, C and D, each pass or fail, with what you saw. Don't sign out, and don't change anything else.

## 3. What Claude tested (real Postgres, not the live site)
- Real key presses in a browser. Before: Tab then typing turned 9,000 into 900,014,000, and one click then typing gave 140,009,000. After: Tab, one click, double-click, triple-click, drag and Ctrl+A all give 14,000.
- Pause, then close a round by hand. Before: Running. After: Paused. Closing Practice in a new class still turns the clock on.
- All 88 automated tests, the type check and the build pass.
