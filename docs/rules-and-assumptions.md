# Heart Race: Rules and Assumptions (instructor reference)

Last updated Nov 30, 2026 (calibration changes: media reach, Customer needs, rules version). This is the single place that records how the simulation works and why. Exact numbers come from the code (`src/sim/config.ts` for rules students can see, `src/sim/market.ts` for hidden buyer behavior, `src/sim/engine.ts` for the math).

**Who can see what.** Following Victor's principle, Learn lessons teach the idea and what it means in the sim, never what to do, and exact numbers stay instructor-only. The exceptions are rules Victor chose to publish so students can find them if they look (marked **Students: Start here**). The rest is marked **Instructor only** (hidden numbers) or **Students: on screen** (shown where they make the decision).

**Status tags.** *Now* = how the code worked before Nov 27 and still works. *Built* = Victor approved and it's in the economics update pull request (live once merged).

---

## 1. The company and the money

| Rule | Value | Who sees it | Status |
|---|---|---|---|
| Company capital (engineering, production, capacity, entry fees) | $3,000,000 at the start, plus revenue minus operating costs each round | Students: on screen | Now |
| Marketing budget (promotion and research only) | $500K in Round 1, $500K in Round 2, $1M in Round 3 that teams pace through the Final round | Students: Start here | Now |
| Earned marketing top-up (from Round 2) | $50K + 10% of last round's revenue (not counting clearance sales of old stock). Minimum $50K, can't grow more than 50% over last round's top-up, maximum $1.5M | Students: Start here (as a rule), exact numbers instructor only | Now |
| Unspent marketing money | Carries over. Not counted as profit | Students: Start here | Now |
| Briefing wording | Say "$2M to start, then you earn more by selling." Firms typically spend $7M to $11M on marketing over the game | Students: briefing | Built |
| Per-round marketing cap | Promotion plus research in a round can't go over the greater of $500K or 20% of last round's revenue (not counting clearance sales). Shown as "This round's spending limit" | Students: on screen | Built |
| Running out of capital | Capital never goes below zero. If it would, Vibe Electronics HQ lends the difference at 3% interest per round (charged to profit). The loan is repaid automatically from capital above $500K. Shown on the money rail, Review, Results and Top concerns | Students: on screen | Built |
| Burn-rate warning | Shown from Round 3 if the marketing pot will run out before the Final round at the current pace | Students: on screen | Now |
| Overhead | $150K per round, plus $40K per region entered | Students: Start here | Now |
| Teams and joining | A student joins a team once with the class code. Only the instructor can move a student to another team (class screen) | Students: Join page | Now (Nov 28) |
| Carried-forward steps | From Round 2, a Decisions step nobody has changed or confirmed this round shows "Carried forward, review it" (not ✓). Untouched choices still carry forward at the deadline | Students: Decisions, Home | Now (Nov 28) |

**Why.** A new division of an electronics company launching 2 products. Round 1 is the tightest round (in testing the leanest firm got down to about $2.2M). Marketing runs about 9% to 17% of revenue, in line with real wearable brands (about 10% to 20%).

## 2. Products and costs

| Rule | Value | Who sees it | Status |
|---|---|---|---|
| Components and their unit costs | Chip, form factor, battery, display, materials, water resistance, privacy, sensors (see config). Assembly, packaging and app add $10 a unit | Students: on screen (quote) | Now |
| Development fee | $200K per product + $50K per advanced part. 1.5 times as much from Round 4 on | Students: on screen (quote) | Now |
| Lead time | 1 round. Products briefed in the practice round sell in Round 1 | Students: on screen | Now |
| Products | 2 at launch, a 3rd from the Round 4 window (briefed in Round 3) | Students: Start here | Now |
| Industry component prices | Fall 2% per round (was 3%) | Students: Start here ("How costs work"), plus one line under the quote | Built |
| Volume milestones | 5% of the starting cost off at 50,000, 150,000 and 300,000 total units made of that product (all rounds and regions), so the lowest is 85%. Replaced the old doubling curve (10% per doubling, down to 60%) | Students: Start here ("How costs work") | Built |
| Buyer price expectations | Stay flat all game. Prices fall only when teams cut them | Instructor only | Now (confirmed) |

**Why.** With the queued settings, late-round gross margins land at about 47% to 51% and operating margins at about 24% to 31%, close to real wearable makers. Today's settings let them reach about 65% and 45%.

## 3. Production and capacity

| Rule | Value | Who sees it | Status |
|---|---|---|---|
| Starting capacity | 70,000 units per round, shared across products and regions | Students: on screen | Now |
| Overtime | Up to 20% more, at 25% higher unit cost | Students: on screen | Now |
| Expansion | $12 per unit of capacity, online the next round. Paid in cash right away, but spread over 4 rounds for the Financial score (amortized) | Students: on screen | Built |
| Fixed capacity cost | $1.50 per unit of capacity per round, used or not | Students: Start here | Now |
| Holding cost | 5% of unit cost per round on unsold stock | Students: on screen | Now |
| Clearance | Stock unsold for 2 rounds is cleared at 50% of unit cost. Stock left after the Final round is cleared the same way (Nov 29, 2026). Clearance sales count as revenue and toward the revenue goal, but not toward the marketing top-up or the spending limit | Students: on screen | Now |
| Forecast gap warning | When production and forecast differ by more than 20% | Students: on screen | Now |
| Stockouts | Half of the buyers you couldn't serve go to rivals. Satisfaction dips. Buyers who switch count in the rival's demand too (shown on Results as "from rivals' stockouts") | Instructor only (the effect shows in results) | Queued Nov 28 (demand count) |
| Cost of goods sold | Capital pays for every unit when it's made. Profit counts a unit's cost only when it's sold or cleared; unsold units sit in inventory at what they cost to make (oldest sold first) | Students: on screen (P&L, Learn box) | Queued Nov 28 |
| Capital warnings | Products, Forecast and production, Review and the checklist warn when capital has run out, when an accepted quote's fee can't be paid (the product won't be developed; HQ's loan doesn't cover engineering fees), when expansion will be skipped, and when production costs more than the capital left | Students: on screen | Queued Nov 28 |

## 4. Markets, regions and channels

| Rule | Value | Who sees it | Status |
|---|---|---|---|
| Segments | 5 groups of buyers. Each has its own size, growth, expected price, price sensitivity, feature wants, channel habits, media habits, the benefits it cares about and the tone it likes | Instructor only (research reveals them in words or rounded numbers) | Now |
| Market size | About 770,000 buyers per round at the start, growing 3% to 6% a round, with seasonal peaks in Round 4 and the Final round | Instructor only (Market potential study) | Now |
| Regions | North America, Europe, Asia-Pacific, Latin America. Price levels 1.1, 1.05, 0.85 and 0.8 | Instructor only (studies) | Now |
| Region entry | Distributor $50K (partners take 5 extra points, slightly less reach), local partner $150K (2 extra points), own subsidiary $400K (no extra cut, most reach) | Students: on screen | Now |
| Region exit | One-time cost of half the entry fee ($25K, $75K, $200K). Ends that region's overhead. Leftover stock is cleared, awareness fades. Promotion still planned for a region the team doesn't sell in (left, or never entered) isn't spent or charged and is cleared from the plan (Nov 29, 2026). Re-entry pays the full entry and setup fees again | Students: on screen | Built |
| Channel setup | $10K to $50K per channel per region. Leaving a channel is free | Students: on screen | Now |
| Partner margins | Own website 0% (plus 8% fulfillment), marketplaces 15%, business distributors 20%, carriers 30%, mass and electronics retail 35%, pharmacies and specialty stores 40% | Students: on screen | Now |
| Volume discounts (leverage) | 20,000 / 50,000 / 100,000 total units through a channel in a region each cut that partner's margin 2 points (6 at most). Leaving a channel (or the region) and coming back resets it | Instructor only (Channel partner survey hints) | Built |

## 5. How buyers choose (demand model, instructor only)

- Each product gets an attractiveness score in each segment and region: **fit** (how well its components match what the segment wants, squared-plus so fit matters a lot) times **price response** times **awareness** times **ad claims** times **satisfaction**. Buyers split among the products they can reach, and some buy nothing (the "no thanks" option).
- **Price response.** Above the segment's expected price, demand falls off faster for price-sensitive segments. Below it there's a modest lift (at most 60%). **Hard ceiling (Nov 29):** nobody buys at or above the segment's maximum price, and demand tapers to zero as the price approaches it. (Before, a 1% demand floor still sold a few units above the ceiling.) The Price sensitivity study rounds ceilings down to the nearest $10, so a price under the shown ceiling is always under the real one.
- **Price follows value (rules 1.2, Dec 22).** The price buyers expect moves with how well the product gives that segment what it cares about: product fit divided by the best fit any buildable product reaches in the segment. Up to 92% of the best, buyers expect the segment's usual price. Above that it rises, to 10% more for the best product. Weaker products get no price penalty, because buyers already choose them less for the lower fit (a first version cut their expected price by up to 15%, which counted the same weakness twice). Features the segment doesn't care about earn nothing. The ceiling doesn't move. Satisfaction judges price against the same expected price.
- **Everyday Wellness trimmed (rules 1.2, Dec 22).** Starting buyers per round went from 190,000 to 161,000, usual price from $179 to $170 and ceiling from $380 to $360 (before regional price levels), because teams serving it won too often. It is still larger than Older Adults (125,000).
- **Budget enlarged (rules 1.2, Dec 22).** Starting buyers per round went from 275,000 to 350,000 (76,000 North America, 64,000 Europe, 140,000 Asia-Pacific, 70,000 Latin America), because Budget should be clearly the largest group and its teams won less than their fair share. The whole market starts at about 844,000 buyers a round.
- **Awareness (pull).** Digital, search and traditional ads build awareness per product, region and segment, with diminishing returns ($250K in a product-region gets half the maximum gain). 65% of awareness carries into the next round. Media reach differs by segment, and each segment has a clearly best and a clearly weak medium (widened Nov 30 so media choice matters: Budget digital 1.6 / search 1.0 / traditional 0.4; Wellness 1.6 / 0.8 / 0.6; Older Adults 0.4 / 1.0 / 2.0; Fitness 1.4 / 1.4 / 0.3; Businesses 0.6 / 1.0 / 1.0). In the Nov 30 test, a team that matches media to its segments gains about 1.4 season points over one that splits ad dollars evenly.
- **Trade promotion (push).** Pays partners for displays and staff push, which acts like awareness at the shelf and widens stocking. It lasts only the round it's paid for, with diminishing returns ($100K per channel gets half the maximum). Partners respond differently (mass retail and pharmacies the most, marketplaces and distributors the least, the own website not at all).
  - Built (segment-aware): partners stock less of a brand that gives them no trade support. With no trade money, a partner stocks (1 − 0.5 × its trade response, capped at 1) of its usual reach: mass retail, pharmacies, electronics, specialty and carriers about 50%, marketplaces 65%, business distributors 70%, the own website 100%. $100K of trade per product per region wins back half of the loss. The loss therefore scales with how much the target segment shops through partners. Replaced the old "trade lifts stocking up to 30%" rule.
- **Ad claims.** Up to 3 claims per product. True claims a segment cares about add 6% each. False claims add 3% now but hurt satisfaction.
- **Campaigns and creative.** The campaign tone works better in some segments. Each rubric point above or below 3 on the creative grade moves ad effectiveness 5%. A milestone's grades take effect for all teams together, from the first round processed after every team that turned work in has a grade; work not turned in counts as 1 out of 5 (-10%). A rerun keeps the effects the round first used (Nov 29, 2026). The Final round landing page has no later round, so it has no sim effect: it is a deliverable for the final board presentation (students are told this on the Creative tab and in the FAQ).
- **Satisfaction.** 40% fit, 25% price versus what buyers expected, 20% honesty of claims, 15% availability. Half carries over each round. It affects later demand only through that product's appeal (word of mouth and reputation) and the Customer score; the model doesn't track repeat buyers as cohorts. The Satisfaction survey's industry average is weighted by units sold last round (was a simple average of products).
- **Where buyers shop.** Each segment's channel mix is a share of all its buyers. If a region lacks a channel (only Latin America, which has no specialty fitness stores), those buyers can't be reached there. The Channel partner survey shows the same shares (it used to rescale them to the channels in the region).
- **Trade promotion units.** Trade money is set per product per region. Every partner channel the team is open in, in that region, responds to the same amount at its own rate.
- **Subscriptions.** A round is a quarter, so app plan subscribers pay 3 months per round (now said on the Products step).
- **Second product for the same buyers (added Nov 29).** In each segment and region, a firm's strongest product counts in full and its other products add only 25% of their pull (`siblingOverlap`), since they mostly compete for the same buyers. Stacking two products on one group of buyers still helps, but much less than a second segment does.
- **AI rivals.** Always 8 firms. Difficulty runs from about 4 early to 7.5 in the Final round. Rivals design from the true buyer preferences with noise that shrinks as difficulty rises, adjust prices (up 4% after a sellout, down 6% with excess stock) and never buy research. Since Nov 29: the premium rival plays its designs and prices at no less than difficulty 6, and rivals with two target segments open more channels (up to 6 at high difficulty) so both segments are covered.
- **AI rivals answer student teams (rules 1.3, Victor, Dec 22 2026).** Instructor only, except that students are told rivals may respond. Numbers are in `RIVAL_RESPONSE` in `src/sim/responses.ts`.
  - *What sets it off.* After a round is scored, a student team gained at least 5 points of share of the buyers in one segment and region (1 point if it cut its price 4% or more), and a computer team selling there lost at least half a point.
  - *Who answers.* Up to two computer teams per student team: after a price cut, rivals that answer on price go first; otherwise the ones that lost the most sales. Each computer team answers one team at a time. They act in the next round, using only scored results, never the open round. Computer teams don't answer each other.
  - *How.* Low-cost rivals cut their own price by 70% to 88% of the student team's cut (more as difficulty rises), at most 10% in a round and never below unit cost plus 10% after the partners' share. Premium rivals hold their price and promote harder there. Followers match a cut if the student team is now cheaper; otherwise they promote harder to that team's best customers. Promotion there gets 1.7 times its usual weight, with 5% more promotion in total.
  - *What it does to the student team.* While the answer is in force, buyers there compare the two brands directly: the team's appeal is multiplied by (matched price / usual price)^(0.5 x price sensitivity), by 0.97 for a promotion answer or by 0.93 for an answer aimed at its best customers, never below 0.75 in total.
  - *How it ends.* Promotion answers last one round. A matched price goes back up (at most 10% a round) once the student team raises its price 4% or stops selling there.
  - *Who sees what.* Students: "Rival moves in your markets" on Results (what changed, no amounts, no reasons) and "Rivals' moves" among the possible drivers. Instructor: who answered whom and why, on the team page's Event response tab.
  - *Test.* `npm run response-check` plays the same seasons with and without the answers.

## 6. Scoring (each round)

| Part | Weight | How it's calculated now | Status |
|---|---|---|---|
| Market | 30% | Share of units sold in each target cell the team ticks (one segment in one region), weighted by that cell's buyers, compared with the best firm. Cells not ticked don't count. Decisions without ticked cells (AI rivals, older classes) use every target segment in every target region, or in every region entered when none are named. The cell total includes the market-event entrant (Victor, Nov 29; was share of target segments across all regions). **Reach factor (Victor, Dec 2, rules 1.1):** that share is multiplied by (share of all buyers in the ticked cells)^0.4 before comparing with the best firm, so a small slice earns a small Market score. One segment in every region keeps about 0.41 (Businesses & Insurers) to 0.65 (Budget), two segments about 0.69, everything 1.00. Results show the share, the buyer share and the factor under the scorecard | Built |
| Customer | 15% (was 20% before Dec 2) | 40% product fit to target segments, 30% awareness in targets, 30% satisfaction, compared with the best firm | Now |
| Financial | 30% (was 20% before Dec 2) | Dollar profit before one-time costs (engineering, region entry and exit, channel setup) with expansion amortized over 4 rounds, compared with the best firm (Victor, Dec 2, rules 1.1: the 30% return-on-promotion part was dropped). A loss scores below 0 on the profit part, down to -100 points (a loss as big as the best firm's profit); queued Nov 28, was "a loss scores 0". (Was: operating profit and one-round return on promotion, scaled worst-to-best) | Built |
| Channel | 15% (was 20% before Dec 2) | Coverage of buyers in the target cells (target segments in target regions before Nov 29), judged against the most coverage those buyers allow (every channel open in the region, local partner, full stocking; added Nov 29 so segments that shop more on a brand's own site, which reaches fewer of them, aren't marked down), using the trade money actually paid after any budget cut (the same amount that set stocking in the market; fixed Nov 29, it used to use the amount requested), reduced only when the average partner margin runs above what's normal for the target segments' channels (each segment's channel mix times standard margins, weighted by size). (Was: penalty above a flat 15%) | Built |
| Goals and forecast | 10% | Half forecast accuracy, half closeness to the team's own goals: share by target segment (averaged into one), revenue, margin, awareness, satisfaction. A blank goal scores 0 | Built |

- **Scorecard rebalance (Victor, Dec 2; rules 1.1, built in the scorecard PR).** Weights become Market 30, Financial 30, Customer 15, Channel 15, Goals 10. Financial becomes 100% profit compared with the best firm (return on promotion dropped; the loss floor stays). Market share in the ticked cells is multiplied by a reach factor: (share of all buyers in the ticked cells)^0.4, so one segment in all regions keeps about 0.41 (Businesses & Insurers) to 0.65 (Budget), two segments about 0.69, everything 1.00. Why: a team serving a small slice should earn a small Market score. Fairness check: Heart Race/Specialist_Options_Dec2.md. Each stored round records the weights it was scored with. Classes that still had the old default weights (30/20/20/20/10) switch to the new ones on their next processed or re-run round; weights an instructor changed are kept.
- **Forecast accuracy (Nov 29).** Graded against demand: buyers who chose the product, before the team's own stock ran out. Buyers who came over from a rival's stockout are left out. Per product and region: 1 - |forecast - demand| / the larger of the two, averaged with the larger of the two as the weight. A region with forecast 0 and no buyers counts as correct; a team with nothing on sale scores 0. Example: forecast 10,000, made 6,000, 12,000 buyers = 83% (it was 60% against sales). Results, the debrief, the Review projection and the scores all use the same `forecastAccuracy` function in engine.ts. (Was: forecast vs units sold, so a team that made exactly its low forecast got 100%.)
- **Target breadth (V2, Victor Nov 29):** naming more target segments makes the Market score harder. Kept as is on purpose. With target cells (Nov 29), the same holds for regions: ticking more cells makes the score harder, and a team that serves one segment in a few regions isn't marked down for regions it skips.
- **Target cells (Victor, Nov 29):** teams tick segment-by-region cells on Decisions step 1 and set one share goal per cell (each counts equally in Goal accuracy). Customer awareness averages over the ticked cells. Students see every firm's share in every cell on the Market tab after each round, and the Debrief deck has the same charts.
- Targets can change each round. Products still sell in dropped segments and count toward profit, but stop counting toward share. Victor decided this is fine (Nov 27).
- **Grade.** Round weights: practice 0, Rounds 1 and 2 at 10% each, Rounds 3 to 6 at 15% each, Final 20%. The export shows each team's weighted score as a percent of the best student team's, then bands A 90+, B 80+, C 70+, D 60+. AI firms are ranked but never take a band. **Strategic Improvement Bonus (added Nov 29, renamed from most-improved bonus):** once the Final round is scored, a team whose average score in Round 5, Round 6 and the Final beats its average in Rounds 1 to 3 gets 0.25 points per point of improvement, up to 3 points, added to its season score (export columns `improvement` and `improvement_bonus`).

- **Research timing** (Nov 28): Competitor benchmark, Awareness tracking, Satisfaction survey and How buyers see you can be bought from Round 2, since they report on products already on sale. The other paid studies open in Round 1, and the market survey is free in Practice only.

## 7. Market events (instructor only)

Built Nov 27, 2026, made stronger Nov 28 at Victor's request (market events pull request). Code: `src/sim/events.ts` (effects and sizes, server only) and `src/sim/eventSchedule.ts` (names and default rounds). Students see only a Market news item on Home when the round opens, with no numbers. The instructor can move or turn off each event under Market events until its round opens.

A Learn lesson, "Market events: responding to shocks" (added Nov 28), opens for students once the first event is announced. It teaches the principles (cost pass-through, scarce-input allocation, responses to a new entrant, tariffs) with no event sizes. Its instructor note points here rather than repeating the numbers, because lesson text reaches the student's browser. The new rival's name is Orvane (renamed from Zenra on Nov 28: a live US trademark for ZENRA exists in entertainment).

| Event | When (default) | What changes | Students see |
|---|---|---|---|
| Chip shortage | Rounds 4 and 5, flagged when Round 3 opens | Advanced chips +150% of their listed cost ($18 to about $45), mid chips +30%. Each firm's advanced-chip allocation is 35% of the advanced-chip units it sold in Round 3 (at least 4,000). Production beyond the allocation isn't built | News item; unit cost on Products includes the higher chip prices; a note if production was cut |
| New rival launch | Round 5 on | "Orvane" (placeholder name), a newcomer outside the 8 firms. It targets one of the two segments where student teams sell the most, mainly in the region where they sell the most of it, and sells online elsewhere at 70% strength. Fit 0.95, awareness 90% in the main region (rising 8 points a round), reach 95%, never out of stock, priced 5% under the segment's expected price. **Price depends on the segment:** in feature-driven segments it matches cuts down to 78% of the expected price; in value segments (price sensitivity 1.8 or more: Budget, Businesses & Insurers) it only goes down to 92%, and buyers compare prices with it directly (attractiveness x (rival price / your price) ^ (1.5 x sensitivity), within 0.5 to 1.8). **Weakness:** one benefit the segment cares about that students' products there can truthfully claim; a true claim about it counts +1.0 (instead of +0.06). **Shelf squeeze:** partners in the main region drop up to 80% of reach to make room; $120K of trade promotion per product wins back half | News item naming the segment, the region and the weakness, and hinting whether Orvane can follow price cuts |
| Tariff on imported parts | Round 6 on | 70% duty on the parts share of unit cost (everything except the $10 for assembly, packaging and the app), on every unit built, wherever it's sold | News item; unit cost on Products includes the tariff |

- **AI rivals react to cost events.** The round a cost event starts, each AI rival passes on 80% to 120% (sharper rivals more) of its extra cost per unit, in dollars.
- **The rival in reports.** Orvane shows up in the segment panels on Results as "Orvane (new entrant)".
- **No separate event score.** Results do the grading. The instructor's team page has an **Event response** tab listing the responses each team used.
- **What the testing showed** (`npm run event-check`: test team plus 7 AI rivals, 3 team styles x 4 market draws; average round score over the event's rounds, out of 100):

| Event | Ignore | Partial | Strong | Notes |
|---|---|---|---|---|
| Chip shortage | 78.9 | 79.5 | 82.6 | Teams with advanced-chip products: 75.9 / 76.7 / 81.5 (strong +5.6). Strong = price for the chips you can get, plan within the allocation, shift promotion to other products, build some stock in Round 3. Partial = small price increase only |
| New rival | 78.3 | 82.2 (claim the weak spot only) | 83.5 (+5.2) | Strong = claim the weak spot, more trade support in the main region, plus an 8% cut in value segments. More ads only: 78.6. Value segments: ignore 80.0, 8% cut 80.8, 20% cut 81.2, strong 85.0. Other segments: ignore 76.0, 8% cut 76.7, 20% cut 77.2, strong 81.3. Price cuts cost profit everywhere. Cutting the forecast hurt (stockouts) |
| Tariff | 74.0 | 75.3 (flat 5%) | 78.1 | Value and mid-market teams: 73.8 / 75.3 / 80.6 (strong +6.8). Strong = pass on about 80% of the extra cost in dollars and keep production matched to demand. Premium teams barely move whatever they do (a small flat increase did best), because a cost event mainly moves the Financial part of the score (20%) |

## 7b. Student-facing wording fixed Nov 29 (ChatGPT review)

- **Budget releases (F6).** Round 2 now says another fixed $500K comes now and a last $1M in Round 3. Round 3 says it is the last fixed release, and new money after that comes only from the earned top-up. The Round focus text reads the amounts from the real schedule in config.ts.
- **Market potential (F7).** Names the exact round (the round being decided; Round 1 when bought in Practice), says it counts every buyer in the segment, not the team's sales, and says figures are rounded to 1,000 with up to 4% random variation, so small markets can be off more in percentage terms.
- **Capacity cost (F8).** The live "$2" was rounding of $1.50. The Forecast and production step now shows $1.50 and the cost of the team's current capacity per round. Engine, pro forma and P&L all use $1.50.
- **Competitor benchmark (F10).** Share of units now includes the new entrant (Orvane) in the denominator, the same as the scorecard, with an entrant row. Each column adds to 100%.
- **Promotion wording (F11).** "Promotion results: modeled contribution of your spending", "What changed: possible drivers", and "gross profit per promotion dollar" (an efficiency ratio, not incremental ROI) in Start here and the FAQ.
- **Satisfaction, awareness, positioning (F12).** Satisfaction survey explains what the index is built from and what it affects. Awareness tracking says it counts ad awareness only (shelf exposure from trade isn't included). The reality check is labeled a product and price map (positions come from components and prices, not a buyer survey).
- **How buyers see you (Dec 22, paid study, Victor's choice).** $30,000, from Round 2, about the last round processed. The free product and price map on Results stays. The study's map shows, on any two of the ten criteria, three spots per product: where the team placed it, what its components and price suggest, and how buyers in the team's target boxes see it. Rival products show only how buyers see them. Buyers' picture = the product, blurred toward the middle when few buyers know it (with a small price cue: a high price makes people assume a bit more), sharper when a true ad claim mentions the strength, pulled toward the promise by a false claim, and moved up or down by satisfaction. Buyers read the price itself mostly right. Positions are rounded to the nearest twentieth. It doesn't feed sales, scores or grades, so `RULES_VERSION` doesn't change (like any study, its cost comes out of the marketing budget and counts as an expense), and it works for rounds already played. Computer teams don't buy it. Settings: `src/sim/buyerView.ts` (server only). The new entrant in Round 5 isn't on the map.
- **Costs (F14).** The 2% industry decline applies to the whole quoted unit cost (the sum of component costs), compounding from the round the product was briefed; volume milestone cuts multiply on top. "How costs work" now has a worked example ($40 quoted in Round 1, past 50,000 units by Round 4 = $35.77).
- **Research methods notes (E2).** Every study's "More about this study" now has: what was measured, buyers and period, how precise, and the decision it supports.

## 7c. Research and rules version (Nov 30, calibration check)

- **Customer needs** gives feature-by-feature ratings, ad claims and tones. It no longer includes a one-line "ideal product", so teams must turn the ratings into a design and weigh component costs themselves.
- Studies that overlap free reports (Media preferences, Awareness tracking, Satisfaction survey, Competitor benchmark, Channel partner survey) say on the Research tab what they add beyond the free reports.
- Measured value of research (season points lost by skipping, Nov 30): Customer needs about 8, Market potential about 1 (mostly Round 1), Price about 0.7, Media about 1.4 after the reach change. Buying a study costs about 0 to 0.3 points. Report: Heart Race/Calibration_Report_Nov30.md.
- **Rules version.** Each processed round stores `rulesVersion` (`RULES_VERSION` in `src/sim/config.ts`, now "1.3"). The class page lists it next to each processed round, and the scores export has a `rules_version` column. Raise the version whenever a change alters scoring or market behavior. A change applies only to rounds processed after it (or a rerun of the last round). Finished rounds keep their stored scores.

## 8. Testing notes

- After the Nov 27 economics update (simulated class, 8 firms): late-round gross margin about 48-54%, operating margin about 25-34%, Round 1 operating margin about -2% (a realistic launch), leanest firm's capital about $1.7M. Moving all trade money into ads now costs about 5 points of the weighted score (was 1), and putting everything into trade costs about 7. Leaving goals blank now lowers the score.

- No single strategy wins. In testing, pricing 30% low lost money and ranked near last, cutting promotion 90% ranked near last, and doubling promotion added nothing.
- Test method: `npm run balance`, plus one firm playing variations of the AI's own decisions against 7 rivals over 3 market draws.

## 9. Peer evaluation (built Nov 28)

| Rule | Value | Who sees it |
|---|---|---|
| Windows | Early check-in (after Round 2, optional, not graded), Peer evaluation 1 (after board meeting 1, 40%), Peer evaluation 2 (after the final board meeting, 60%). The instructor sets open and close times, or clicks Open now (5 days) | Students: Peer evaluation page |
| Items | Shows up and meets deadlines; Does a fair share of the analysis and decisions; Quality of ideas and preparation; Communicates and works well with others; Follows the team charter. Scale 1 to 10 (1 not at all, 4 sometimes, 7 usually, 10 always) | Students |
| Comments | One thing done well and one thing to improve per teammate (required). Optional private note to the instructor | Students |
| Self-rating | Required, shown next to the teammates' average, never counted | Students |
| Score | Average from teammates x 10 (0 to 100), minus 10 for not submitting. Instructor can override any score | Students see their own after release |
| Grade | Peer score = 40% evaluation 1 + 60% evaluation 2 (whichever exist). Student sim score = 80% team part (percent of best team, capped at 100) + 20% peer score, in the Final scores CSV | Instructor (CSV) |
| Anonymity | Students see their own averages and comments without names, only after the instructor releases. Instructor can hide a comment | Instructor sees all |
| Flags | Average under 6, self-rating 2+ points above teammates' average, same score for every teammate on every item, not submitted. Shown with each student's change log edit count | Instructor only |
