# Test steps: price follows value, new Budget and Wellness sizes (rules 1.2)

**Merge only after the Dec 28 pilot is over.** This changes how the market behaves, and it takes effect as soon as it's merged. Any class still playing uses the new rules from its next round. Finished rounds keep their scores.

## 1. Two-minute live check (after Vercel finishes deploying)
1. Open https://heart-race.vercel.app and sign in as the instructor.
2. Open the showcase class and click **Rebuild on current rules**. Wait for it to finish.
3. On the same page, the processed rounds should say **rules 1.2**.
4. Click **View as student** on any team, then open **Learn**. The lesson on the five buyer groups says Everyday Wellness has "About 160,000 buyers a round" and pays "around $170", and Budget & First-Time Buyers has "about 350,000 buyers a round". The regions lesson says Asia-Pacific prices are "almost a quarter below" North America's.
5. If the team bought the **Price willing to pay** study, open it on the Research tab. The introduction says buyers accept a somewhat higher price for a product that gives them more of what they care about.

## 2. Paste-in prompt for the Claude in Chrome side panel
```
I'm checking a Heart Race update on https://heart-race.vercel.app. I'm signed in as the instructor. Open the showcase class and tell me which rules version is listed next to each processed round. Then click View as student on any team and open Learn. Find the lesson about the five buyer groups and quote the Everyday Wellness lines about the number of buyers and the price they pay, and the Budget line about the number of buyers. Find the lesson about regions and quote the Asia-Pacific price line. Then open Research, and if the team has the Price willing to pay study, quote its introduction. Don't change anything.
```

## 3. What Claude tested (game engine only, not the live site)
The first table was run before Budget was enlarged: 1,200 new seasons per version with market events on. Eight teams each got a random pair of buyer groups, a random product level and a random price. Every group used the same price steps; the dollars shown are Everyday Wellness examples (usual price $170). A fair share is 12.5%.

| Product (cost to build) and price | Today (1.1) | First version | Softened (1.2) |
|---|---|---|---|
| Basic ($49) at $153 | 30% | 27% | 29% |
| Basic at $170 | 38% | 18% | 35% |
| Basic at $196 | 12% | 2% | 8% |
| Basic at $221 | 1% | 0% | 0% |
| Good ($57) at $170 | 47% | 50% | 45% |
| Good at $221 | 5% | 4% | 3% |
| Best ($80) at $170 | 9% | 12% | 8% |
| Best at $196 | 15% | 32% | 32% |
| Best at $221 | 3% | 11% | 9% |

- Why the first version hurt basic products: it lowered the price buyers expect for them (to about $158 in Everyday Wellness), so $170 counted as overpriced. Buyers already chose them less for the weaker features, so the same weakness counted twice.
- With events off (600 seasons), a basic product at $170 wins 22% today, 6% in the first version and 20% softened.
- With Budget at 350,000, 1,000 more seasons gave win shares of about 13% Budget, 15% Everyday Wellness, 17% Older Adults, 13% Fitness and 6% Businesses.
- No product sells at or above the ceiling in the Price study, however good it is.
- All 92 automated tests and the type check pass.
