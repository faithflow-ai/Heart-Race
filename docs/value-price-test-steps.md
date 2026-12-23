# Test steps: price follows value, lighter Wellness (rules 1.2)

**Merge only after the Dec 28 pilot is over.** This changes how the market behaves, and it takes effect as soon as it's merged. Any class still playing uses the new rules from its next round. Finished rounds keep their scores.

## 1. Two-minute live check (after Vercel finishes deploying)
1. Open https://heart-race.vercel.app and sign in as the instructor.
2. Open the showcase class and click **Rebuild on current rules**. Wait for it to finish.
3. On the same page, the processed rounds should say **rules 1.2**.
4. Click **View as student** on any team, then open **Learn**. The lesson on the five buyer groups says Everyday Wellness has "About 160,000 buyers a round" and pays "around $170".
5. If the team bought the **Price willing to pay** study, open it on the Research tab. The introduction says buyers accept a somewhat higher price for a product that gives them more of what they care about.

## 2. Paste-in prompt for the Claude in Chrome side panel
```
I'm checking a Heart Race update on https://heart-race.vercel.app. I'm signed in as the instructor. Open the showcase class and tell me which rules version is listed next to each processed round. Then click View as student on any team and open Learn. Find the lesson about the five buyer groups and quote the Everyday Wellness lines about the number of buyers and the price they pay. Then open Research, and if the team has the Price willing to pay study, quote its introduction. Don't change anything.
```

## 3. What Claude tested (game engine only, not the live site)
500 new seasons per setting, before and after. Eight teams each got a random pair of segments, a random product level and a random price level. A fair share is 12.5%.

| Team's product and price | Wins before | Wins after |
|---|---|---|
| Best product for its buyers, 15% above usual price (events on / off) | 4% / 5% | 22% / 28% |
| Good product at the usual price | 38% / 37% | 40% / 31% |
| Basic product at the usual price | 31% / 12% | 8% / 1% |
| Basic product, 15% above usual price | 3% / 0% | 0% / 0% |
| Teams serving Everyday Wellness | 21% / 20% | 18% / 17% |

- Clearly wrong products in Everyday Wellness (a budget band, a fitness watch) won none of their seasons, before or after, at any of five prices.
- No product sells at or above the ceiling in the Price study, however good it is.
- All 92 automated tests, the type check and the build pass.
