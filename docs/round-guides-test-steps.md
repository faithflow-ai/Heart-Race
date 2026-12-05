# PR 45 check: round guides, Learn order, round indicator, bigger boxes, guest note (about 6 minutes)

Merge PR 45, then wait about 2 minutes for Vercel to deploy. **No showcase rebuild is needed**: nothing about scoring changed (rules stay 1.1).

## 2-minute live check (do this first)

1. As yourself, open **SHOWCASE: class in progress** and click **View as student** next to the first team.
2. Look under the main menu. Expected: it reads **"You are in: Round 2 of 6"**, and the rounds show as dots on a thin line (not boxes). Hovering over them doesn't turn the pointer into a hand.
3. Click **Start here**. Under the 5 steps there's a **Round guides** row: Practice, R1, R2 · now, R3 ... Final. Click **R1**. Expected: "Round 1: Launch", with what the round is about, what opens and a red **Read the Round 1 lesson on Learn** button.
4. Click that button. Expected: Learn opens with lessons in round order (Practice at the top), and the Round 1 lesson is open.
5. Click **Decisions**, then **1. Strategy and goals**. Expected: Mission, Positioning and Team charter boxes run the full width of the middle of the page and are several lines tall. (You can't type here as the instructor; the guest check below tries typing.)
6. Click **Back to class screen**.

## Side panel prompt (paste into Claude in Chrome)

> On heart-race.vercel.app, I'm signed in as the instructor. Do these and report PASS or FAIL for each, with what you saw:
> 1. On the class screen of "SHOWCASE: class in progress", click "View as student" next to the first team. Under the top menu, check the strip reads "You are in: Round 2 of 6" and the rounds are dots on a line, not buttons.
> 2. Open "Start here". Under the steps, find "Round guides". List the buttons. Expected: Practice, R1, R2 · now, R3, R4, R5, R6, Final. Click R1 and report the heading and the two section titles.
> 3. Click "Read the Round 1 lesson on Learn". Report the lesson titles in order and which one is open. Expected: Practice first, Round 1 open.
> 4. On Learn, find the "Jump to:" row and click "Practice". Report whether the Practice lesson opened.
> 5. Open Decisions, step 1 Strategy and goals. Report roughly how wide and how tall the Mission, Positioning and Team charter boxes are compared with the page.
> 6. Click "Back to class screen". Then on the same class screen click "Decisions & results" next to the first team. Report whether any blue note about "To try typing" appears (expected: none, it's guest-only).

## As the showcase guest (private window), about 2 minutes

1. Sign in with the guest login and open **SHOWCASE: class in progress**.
2. Click **Decisions & results** next to any team. Expected: a blue note at the top: "This page shows what the team entered, read-only. To try typing Round 2 yourself, go back to the class screen and click View as student next to a team, then open Decisions."
3. Go back, click **View as student** next to a team, then **Decisions**, step **1. Strategy and goals**. Press Enter about 10 times in the Mission box. Expected: the box gets taller instead of showing a scroll bar. Reload to clear it.
4. Go back, open the **finished** showcase class, click **View as student** on any team, then **Start here**. Expected: all 8 round guides (Practice to Final). **Learn** shows all 8 lessons, Practice first.

## As a demo student, about 1 minute

1. Sign in as any demo student in a class at Round 1 or 2.
2. **Start here**: the Round guides show only Practice up to the open round.
3. **Learn**: only those lessons, Practice first, this round's open, no gray Instructor only boxes.

Anything that fails is a bug fix.
