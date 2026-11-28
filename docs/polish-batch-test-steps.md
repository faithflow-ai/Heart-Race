# Test steps: PR 19 (3 rerun fixes + branded login, results reveal, empty screens, deadline warnings)

Use the Vercel preview link on the PR, or the live site after merging. A fresh **demo class** (Your classes → Create demo class) is the quickest way to test, since it already has scored rounds. To see a demo team as a student, use "View as student" on the class screen, or sign in as a test student.

## 1. Sign-in and join screens
1. Sign out (or open the site in a private window). The sign-in page now has a navy panel on the left with the Heart Race logo, one line of story and three bullets, and the form on the right.
2. Click **Create account**: the title changes to "Create your account".
3. Make the window narrow (or open it on a phone): the navy panel shrinks to a short band above the form.
4. Sign in as a student with no team and open **/join**: same look, titled "Join your class". Joining works as before.

## 2. "Results are in" card
1. Sign in as a student whose class has at least one scored round.
2. On the first page you open, a card pops up: "Round N results are in", your rank, whether you moved up or down, score, units sold, revenue, operating profit, the round's leader and how many concerns your report lists.
3. Click **Close**, then reload: the card doesn't come back.
4. On the class screen, click **Close and score Round N now**. Each student sees the card once more for the new round. Opening Results directly also counts as seeing it.
5. It never shows in View as student, try-it mode or the guest login.

## 3. Friendly empty screens
1. In a class before any round is scored, open **Results**, **Past decisions** and **Change log** as a student: each shows a short heading and a sentence saying what will appear there and when, instead of a bare "No results yet".
2. **Research** with no studies bought, and **Creative** with no products, show the same style.
3. As the instructor, **Your classes** with no classes, and **Peer eval** or **Creative** on a class with no teams, show it too.

## 4. Warnings before the deadline (in the app only)
1. On the class screen, under "Or set a one-off deadline for the open round", set a deadline about 2 hours from now.
2. As a student on a team with something still open, a red bar appears under the round tracker on every team screen: "Deadline soon: 1 hr 59 min left (time). Still open: 2 to check, 4 carried forward to review, your team isn't marked ready."
3. Set the deadline about 10 hours away: the bar turns amber. More than 24 hours away: no bar.
4. Click **Hide**: it goes away for this browser session, and comes back if it turns red.
5. Fix everything and mark the team ready: the bar goes away.

## 5. The 3 rerun fixes
1. **Top bar badge:** on a team in Round 2 or later with untouched steps, the chip at the right of the round tracker reads like "2 to check, 4 to review". Hover it for what "to review" means.
2. **Start here:** a student who hasn't finished Start here still lands on it in Practice and Round 1. From Round 2 on, Home opens as usual with a small "Finish Start here (2 of 5 done)" link under the heading.
3. **Clearance sales:** for a team that cleared old stock, revenue on Results still includes the clearance money, and so does the revenue goal. Next round's earned top-up and spending limit are based on revenue without it. On Decisions → Price and promotion, the spending limit line says "(not counting clearance sales of old stock)".
