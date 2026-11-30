# PR 37 test steps: calibration changes (about 5 minutes)

After the merge, wait about 2 minutes for Vercel to deploy, then click **Rebuild on current rules** on the showcase class.

## 1. Two-minute live check (you, signed in as instructor)

1. Open your class page. Under **Processed rounds**, each round now ends with "· rules before 1.0" (rounds processed before this PR). After the next round processes, or after the showcase rebuild, those rounds read "· rules 1.0".
2. Click **Export** for the scores by round. The CSV has a new last column, `rules_version`.
3. Use **View as student** on a team and open the **Research** tab. Under Media preferences, click **More about this study**. You should see a new line, **Beyond the free reports:**. Awareness tracking, Satisfaction survey, Competitor benchmark and Channel partner survey have one too.
4. Still as the student, open a **Customer needs** report the team has already bought (or buy one in a demo class). The last table, "Ideal product, in one line", is gone. The feature ratings tables are still there.

## 2. Paste-in prompt for the Claude in Chrome side panel

> I'm signed in to https://heart-race.vercel.app as the instructor. Please check four things and report pass or fail for each. (1) Open my class page. In "Processed rounds", does each round line end with "rules 1.0" or "rules before 1.0"? (2) Open the Research tab in View as student. Expand "More about this study" for Media preferences, Awareness tracking, Satisfaction survey, Competitor benchmark and Channel partner survey. Does each show a line starting "Beyond the free reports:"? Copy one of them. (3) For Customer needs, does the "What's in it" text no longer mention an ideal product? (4) If the team has bought Customer needs, open that report. Is there no table titled "Ideal product, in one line"? Don't buy anything or change any decisions.

Paste the results back in the thread.

## What changed that you can't see

Media reach gaps are doubled. For example, Older Adults is now Traditional 2.0 and Digital 0.4, and Fitness is now Traditional 0.3. The Media preferences study shows the new numbers. Students see the effect in the Promotion results report: cost per awareness point now differs more between media.
