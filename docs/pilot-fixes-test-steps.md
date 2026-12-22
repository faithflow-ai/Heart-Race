# Test steps: number boxes and Pause (pilot fixes)

Rules stay 1.1. No scores or market rules change. No need to rebuild the showcase.

## 1. Two-minute live check (after Vercel finishes deploying)
1. On https://heart-race.vercel.app, sign in as the instructor and click **Create demo class**.
2. On its class screen, click **Show fake student logins**. Open a private browser window and sign in as one of those students.
3. Open **Decisions**, step 5 (Forecast and production). Click a forecast box, type 14000, press Tab, and type 14000 again. Both boxes should show 14,000, with no old digits left in.
4. Wait for "All changes saved", then refresh the page. Both numbers should still be 14,000.
5. In your own window, click **Close and score Round 3 now**. The status should be Running.
6. Click **Pause automatic processing**, then **Close and score Round 4 now**. The status should still say Paused.
7. Click **Delete demo class**.

## 2. Paste-in prompt for the Claude in Chrome side panel
> I'm checking a Heart Race update on https://heart-race.vercel.app. I'm signed in as a fake student in a demo class, so changing numbers is fine. Open Decisions, step 5. Click a sales forecast box, type 14000, press Tab, and type 14000 in the production box. Tell me exactly what both boxes show. Then do the same with a price and a promotion box on step 4. Reload and tell me whether the numbers stayed. Don't change anything else.

## 3. What Claude tested (real Postgres, not the live site)
- Real key presses in a browser. Before: Tab then typing turned 9,000 into 900,014,000, and one click then typing gave 140,009,000. After: Tab, one click, double-click, triple-click, drag and Ctrl+A all give 14,000.
- Pause, then close a round by hand. Before: Running. After: Paused. Closing Practice in a new class still turns the clock on.
- All 88 automated tests, the type check and the build pass.
