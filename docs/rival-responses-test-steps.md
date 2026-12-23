# Test steps: computer teams answer student teams (rules 1.3)

**Merge only after the Dec 28 pilot is over, and after PR 49.** Suggested order: PR 48, then PR 49, then this one. It changes how computer teams play as soon as it's merged. Any class still playing uses the new rules from its next round. Finished rounds keep their scores.

## 1. Two-minute live check (after Vercel finishes deploying)
1. Open https://heart-race.vercel.app and sign in as the instructor.
2. Open the showcase class and click **Rebuild on current rules**. Wait for it to finish. The processed rounds should say **rules 1.3**.
3. Click a student team's name, then the **Event response** tab. At the top is **Computer teams that answered this team**, listing the round, the computer team, what your team did and how it was answered. If it says "None so far", try another team.
4. Go back to the class, click **View as student** on that same team, and open **Results** for one of the rounds in the list. Find **Rival moves in your markets**. It says which AI rivals changed a price or shifted promotion, with no dollar amounts and no reasons.

The showcase teams rarely cut prices, so you may see promotion answers but no price matches.

## 2. Paste-in prompt for the Claude in Chrome side panel
```
I'm checking a Heart Race update on https://heart-race.vercel.app. I'm signed in as the instructor. Open the showcase class and tell me which rules version is listed next to each processed round. Open each student team's page, click the Event response tab, and copy the table called "Computer teams that answered this team". Pick a team with at least one row. Go back to the class, click View as student on that team, open Results for the round in that row, and copy the section called "Rival moves in your markets". Tell me if that section shows any dollar amounts or says why a rival made its move (it should do neither). Don't change anything.
```

## 3. What Claude tested
- **Balance:** 200 full seasons per class size, market events on, normal difficulty, the same seasons with and without the answers. Student teams were played by a script. Run it with `npm run response-check`.

| Class | A computer team wins the season, before | After | Average student score, before | After |
|---|---|---|---|---|
| 2 student, 6 computer teams | 49% | 48% | 76.2 | 76.1 |
| 4 student, 4 computer teams | 19% | 19% | 72.5 | 72.4 |
| 6 student, 2 computer teams | 5% | 5% | 73.5 | 73.4 |

- **Effect of one answer:** a team cuts its prices 12% in Round 3 (4 student and 4 computer teams, 200 seasons). Where a computer team answered on price, the team had 12.8% more buyers in Round 4 if nobody answered, and 4.3% more with the answer.
- **Full class on real Postgres:** Practice to Final through the app. Student pages carry none of the computer teams' reasons or plans.
- 99 of 99 automated tests, the type check and the build pass.
