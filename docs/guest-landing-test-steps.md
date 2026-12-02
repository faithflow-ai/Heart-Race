# PR 39 test steps: guest landing in View as student

## 2-minute live check (after merging; wait about 2 minutes for Vercel)

1. Open https://heart-race.vercel.app and sign in with the showcase **guest** login.
2. Open the finished class (SHOWCASE: Heart Race full class). In the teams table, click **View as student** next to any team.
   - You land on **Results** (not Home).
   - A blue note at the top says "You're in guest view. Use the menus at the top to explore..."
3. Click **Decisions**. Under the step title there is a line "Past decisions by round: Practice · Round 1 · ... · Final". Click **Round 3**: the Past decisions page opens on Round 3.
4. Click **Back to class screen**, open the class in progress, and click **View as student** on any team.
   - You land on **Decisions**, with the same blue note.
   - The "Past decisions by round" line shows Practice and Round 1.
5. Click **Market**: the blue note is gone (it shows only on Results and Decisions).
6. Sign out, sign in as yourself, open any class and click **View as student**: you still land on Home, with no blue note.

## Paste-in prompt for the Claude in Chrome side panel

Sign in first with the showcase guest login, then paste:

> I'm signed in to https://heart-race.vercel.app as a read-only guest. Please check these and report pass or fail for each, with what you saw:
> 1. Go to /admin, open the class whose name starts "SHOWCASE: Heart Race full class". In the teams table, click the "View as student" link for the first team. Report the page address you end up on (it should end in /play/results) and whether a blue box at the top starts "You're in guest view."
> 2. Click "Decisions" in the top menu. Report the text of the line starting "Past decisions by round:". Click "Round 3" in that line and report the address (it should end in /play/history?round=3) and the round tab that's highlighted.
> 3. Click "Back to class screen", go back to /admin, open the other showcase class (in progress), and click "View as student" for the first team. Report the address (it should end in /play/decide), whether the "You're in guest view." box shows, and the "Past decisions by round:" line.
> 4. Click "Market" in the top menu and report whether the "You're in guest view." box is gone.
> Don't type in any fields.
# PR 41 test steps: guest box wording in the Round 2 class

## 2-minute live check (after merging; wait about 2 minutes for Vercel)

Signed in with the **showcase guest** login:
1. Open the class in progress (Round 2 open) and click **View as student** on any team. The blue box ends "You can type in Round 2 to try it; nothing is saved."
2. Click **Back to class screen**, open the finished class and click **View as student**. The blue box ends "Nothing you click changes anything."

## Paste-in prompt for the Claude in Chrome side panel

> I'm signed in to https://heart-race.vercel.app with the showcase guest login. Please report pass or fail:
> 1. Go to /admin, open the showcase class that is in progress (Round 2 open), click "View as student" for the first team, and report the last sentence of the blue box starting "You're in guest view." (expected: "You can type in Round 2 to try it; nothing is saved.")
> 2. Click "Back to class screen", go to /admin, open the class whose name starts "SHOWCASE: Heart Race full class", click "View as student" for the first team, and report the last sentence of the blue box (expected: "Nothing you click changes anything.")
> Don't type in any fields.
