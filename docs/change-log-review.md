# Heart Race: Change Log (screen-by-screen review)

**App:** https://heart-race.vercel.app
**Reviewed by:** Victor Wang, with Claude (read-only walkthrough; no decisions submitted, no test class data changed)
**Started:** November 2026

**Priority key**
- **P1**: must fix (broken, wrong, or blocks students or the instructor)
- **P2**: should fix before the class goes live
- **P3**: nice to have

**Format:** `[Priority] Screen – Area: change`

---

## App-wide

- [P3] App-wide – Look and feel: cosmetic changes to be discussed later (details to come)

## Instructor: Your classes (/admin)

- [P2] Your classes – Header: add a short description under the "Heart Race" name explaining what it is, e.g., "MKT 475 Marketing Capstone Simulation"

## Instructor: Class screen (/admin/<class>)

- [P2] Class screen – Controls: rename "Run Practice now" to something like "Close and score Practice now", add a one-line explanation, and ask for confirmation before it runs
- [P2] Class screen – Controls: add a game start date with a calendar date picker (plus time), so the game starts automatically on that date; keep the "Start game" button as an option to start immediately, and relabel it so it's clear it turns on the deadline clock
- [P2] Class screen – Weekly deadline: keep as is (no change; noted so it isn't altered when the start date is added)
- [P1] Class screen – Results: add a class results dashboard showing all 8 firms side by side (rank, total score, each scorecard measure – market, customer, financial, channel, goals), plus key numbers (revenue, profit, market share, awareness, satisfaction, goals vs. actual), with round-by-round trend and a click-through to each team's detail. Today only "Last score" shows on screen; everything else is only in the CSV export
- [—] Class screen – AI rivals: Victor likes this feature as built (keep)
- [P1] Class screen – Team decisions by round: for each student team, a readable page showing all of the team's inputs round by round (strategy and goals, product briefs, regions and channels, prices, promotion and media mix, forecast and production, research bought, reflection), so the instructor can review what each team decided and give feedback offline. Today past-round inputs only appear as raw data under the team's Details page (added Nov 22)
- [P1] Student – Past decisions: students also need a readable history of their own team's inputs and decisions from previous rounds (e.g. a "Past decisions" tab with a round picker), next to the Results for that round (added Nov 22). Built and live (Nov 22)
- [P1] Class screen – Student teams: add a "View as student" button for each team that opens the team's student screens read-only (instructor can see everything the team sees without logging in as a student and without being able to submit or change decisions)

## Student: Home (/play)

- [P2] Home – This round card: relabel the "Go to decisions" button so it reads as the starting point, e.g., "Start your decisions here" or "Start this round's decision-making here"
- [P2] Home – Marketing budget box: during Practice, replace or explain "$0 of $0 available this round" with a note such as "Marketing budget starts in Round 1" so students don't read it as an error

## Student: App-wide navigation

- [P2] Student menu – New "Learn" tab: add a Learn tab to the top menu with one lesson per round matching that round's focus (e.g., Practice: market research and segmentation; Round 1: targeting, pricing, promotion, channels). This is where the instructor's lecture content lives, written so Victor can also reuse it in class **Built in PR 4 (Nov 23), waiting for merge.**

## Student: How it works (/play/help)

- [P2] How it works – The scenario: expand from two paragraphs to a full, detailed briefing (as detailed as possible, even if not every student reads it). Include: the company's backstory and the wearables opportunity; the student team's role (division leadership with P&L responsibility, marketing focus); where the money comes from ($3M company capital, marketing budget releases, earned budget) and what each pays for; what headquarters expects by the end of the game; the 4 regions and how they differ; the 5 segments with a short profile of each; Good/Better/Best product tiers; the competition (8 firms, AI rivals); and how to get started in Practice. Could use expandable sections so it stays readable **Built in PR 4 (Nov 23), waiting for merge.**

## Student: Decisions (/play/decide)

- [P2] Decisions – Locked tabs: on each locked tab (Markets & channels, Price & promotion, Forecast & production, and any other locked section), show when it opens, e.g., "🔒 Opens in Round 1" (use the actual round number for each)
- [P2] Decisions – Strategy & goals – Mission: add guidance instead of a blank box: a one-line explanation, prompt questions (Who do we serve? What need do we meet? What do we offer that others don't? What do we stand for?), and an optional fill-in template, e.g., "We help [customers] [achieve/solve ___] by [offering ___], unlike [alternatives]"
- [—] Decisions – Strategy & goals – Positioning statement: Victor likes the classic marketing prompts as built (keep)
- [P2] Decisions – Strategy & goals – Team norms: rename to "Team charter" and add guided prompt questions students answer: (1) roles and who owns which decision area; (2) how and how fast we communicate; (3) when we meet; (4) how we make decisions (consensus or vote) and who finalizes before the deadline; (5) how we split the work; (6) what happens if a member isn't doing their share (escalation steps, e.g., direct reminder → team discussion → notify instructor → reflected in peer evaluation); (7) how we resolve disagreements; (8) all members confirm they agree. Link it to the peer evaluation and the existing change log
- [P3] Decisions / How it works – Wording: make the two consistent about when teams pick target segments and regions. Decisions lets teams pick them in Practice, but the How it works rounds table lists it under Round 1. Suggested wording: "Pick your target segments and regions in Practice; you can change them until the Round 1 deadline"
- [P2] Decisions – Products – Engineering quote: show the unit cost breakdown on screen, not hidden: parts (each component's cost) + assembly cost = unit cost (e.g., Product 1: $29 parts + $10 assembly = $39)
- [P2] Decisions – Products – Top of tab: explain the product limit here: "Brief up to 2 products now. A third product can be briefed by Round 3 to launch in Round 4"
- [P3] Decisions – Products – Button: rename "+ New product brief" to "+ Add another product" (drafts already save automatically, so "save" isn't needed)
- [P1] Decisions – Products – Brief and quote process: change to two steps instead of one button. Step 1 "Send brief to engineering" → engineering returns a quote (unit cost with breakdown, development fee, lead time). Step 2 team reviews and either "Accept quote" (with a confirmation pop-up: "This locks the design and charges $X from company capital at the deadline") or "Revise brief". Show a status on each product: Draft → Quote received → Accepted (locked)
- [P2] Decisions – Review & submit – Tab name: rename to "Review & checklist" (or "Review"), since there is no submit button; make clear students should come here to double-check all inputs before the deadline
- [P1] Decisions – Review & submit – Checklist: add an automatic checklist of missing or incomplete decisions for the current round, e.g., "⚠ Company not named · ⚠ Product brief still a draft (not sent to engineering, won't be ready next round) · ⚠ No target segments chosen · ⚠ Round reflection empty", with links to fix each item
- [P3] Decisions – Review & submit – Learn box (Practice): remove the mention of "projected results" during Practice, since there are no prices or sales yet
- [P1] Decisions – Price & promotion – Promotion in dollars: replace the percentage media split with a dollar amount for each medium (Digital & social, Search, Traditional media, Trade promotion) for each product in each region. Totals add up automatically (per product, per region, and for the round, shown against the marketing budget left). Spending less than the full budget is fine; unspent money carries over. Show a clear summary of where the money goes (by medium, product and region) to students and the instructor, including in Past decisions and the instructor's Decisions view. Today: one promotion dollar amount per product per region plus one % split across the 4 media for the whole team (added Nov 23). Victor confirmed the full version on Nov 23: dollars per medium for every product in every region (up to 32 inputs with 2 products in 4 regions), because the capstone should make teams work it out **Built in PR 4 (Nov 23), waiting for merge.**
- [P1] Results – Promotion results report (from Round 1): after each round, show for each product and region the dollars spent in each medium and what it bought. For Digital & social, Search and Traditional media: awareness gained in each segment and cost per awareness point, with the team's target segments highlighted (e.g., "$80K on digital barely moved Older Adults"). For Trade promotion (money paid to retailers, marketplaces and distributors to promote and stock our products, using their bigger footprint): show its return as availability and stocking in each channel, not awareness. Visible to students on Results and to the instructor. The engine already makes media work differently by segment; this report makes that effect visible (added Nov 23) **Built in PR 4 (Nov 23), waiting for merge.**
- [P1] Engine tuning – Trade promotion payoff: make money paid to retailers, marketplaces and distributors (Trade promotion) pay off clearly next to digital ads, especially for mass-market segments (Budget & First-Time Buyers, Everyday Wellness, Older Adults & Caregivers) and in retail-heavy channels. A balanced plan that funds the channel partners should usually beat an all-digital plan for those segments, so students learn that many brands spend more pushing through intermediaries than on direct-to-consumer ads. Check with test runs that no single medium always wins (added Nov 23). Also: each type of channel partner (own website, online marketplaces, mass retail, specialty stores, etc.) responds differently to trade promotion, so some partners push harder per dollar than others. Needed for the revised $30K Channel partner survey in Drafts/3_Research_Study_Outlines.md, which reports these differences **Built in PR 4 (Nov 23), waiting for merge.**
- [P2] Learn / lecture – Push vs. pull marketing: add a short lesson (Round 1 focus) on trade promotion and channel partners as indispensable intermediaries: why brands often spend more with retailers and distributors (slotting, co-op ads, in-store displays, sales incentives) than on consumer ads, and how to read the Promotion results report. The lesson text is being written in Drafts/2_Learn_Tab_Lessons.md (one version only); when building, put that draft into the Learn tab rather than writing a separate one (added Nov 23) **Built in PR 4 (Nov 23), waiting for merge.**
- [P2] Decisions – Review & submit – Projected results (from Round 1): add a projected profit-and-loss (pro forma) built from the team's own decisions: forecast units × price = revenue, minus cost of goods (units × quoted unit cost), promotion, research, engineering and entry fees, holding costs and overhead = projected operating profit and projected cash left. Label it "Based on your forecast and decisions, not a prediction of the market." After each round, show projected vs. actual **Built in PR 4 (Nov 23), waiting for merge.**
- [NOTE] Projected results: check whether this is already in the design brief, or already built on the Forecast & production tab (locked in Practice, not yet reviewed). If it exists, show it on the Review screen; if not, build it. Must be in place before Round 1 **Built in PR 4 (Nov 23), waiting for merge.**
- [P3] Decisions – Review & submit – Team ready: add a "Mark our team ready" button. It doesn't lock or submit anything (saved decisions are still used at the deadline), but it shows the team's status ("Ready" / "Not ready") on the instructor's class screen

## Student: Research (/play/research)

- [P2] Research – Free market survey: deliver it automatically in Practice (it appears under "Your reports" without clicking), or relabel the button "Get free survey". Students shouldn't have to "Buy" a free study that Home tells them to read
- [P2] Research – Study descriptions: add a fuller description for each study (a short paragraph, not one line): what questions it answers, what's in it (tables/charts, by segment and region), when it's most useful, and what marketing concept it teaches. Optionally a sample preview
- [P3] Research – Practice: grey out paid studies during Practice with "Available from Round 1" instead of showing "Buy" with a $0 budget
- [P2] Research – Purchase confirmation: add a pop-up before buying ("Spend $40,000 of your marketing budget on Customer needs? This can't be undone")
- [P2] Research / Instructor – Report preview: let the instructor see a sample of every research report (all 9 studies) without a team buying it, e.g., from the class screen or through "View as student"
- [NOTE] Research – Report contents: Victor wants to co-design what each study contains (questions answered, tables, level of detail, accuracy) before it's final. Draft an outline of all 9 reports for Victor's review (to be done on the main project side) **Built in PR 4 (Nov 23), waiting for merge.**

## Student: Results (/play/results)

- [NOTE] Results – STILL TO REVIEW once results exist (do not consider this screen signed off). Not yet reviewable: no round has been processed, so the Results screen only says "No rounds have been processed yet." Set up a separate throwaway test class, score a round or two there (without touching MKT 475 Test Class 1), then review the Results screen together

## Student: Change log (/play/log)

- [P1] Change log – Plain language: replace raw data ("null", "[]", code like {"id":"pmwrfe2rb","name":"Product 1","tier":"good",…}, field names like "strategy › targetRegions") with readable sentences, e.g., "Test Student #1 created a draft product: Product 1 (Good tier, Budget & First-Time Buyers)" or "changed target segments from none to Everyday Wellness". Needed for students and for the instructor in peer-evaluation disputes (applies to the instructor's Change log CSV export too)
- [P2] Change log – No-op edits: filter out entries where nothing actually changed (e.g., target regions "[]" → "[]")

## Student: Sign-up and join flow (/login, /join)

- [—] Sign in – Description: the line "The MKT 475 marketing strategy simulation. Your team runs a smart health wearables company." works well (keep; use similar wording on the instructor's class list)
- [P1] Join page – Guidance: add the Heart Race header and description, a line explaining the class code (e.g., "Your instructor gives you a 6-letter class code"), and what happens after joining (team assignment and where to go next)
- [P1] Join page – Sign out link: hide "Sign out" when no one is signed in
- [P1] Sign in – Password reset: add a self-service "Forgot password" reset by email so up to 40 students don't all need the instructor to reset passwords (keep the instructor reset as a backup)
- [P1] App-wide – Phone / small-screen layout: the sign-in card is cut off and needs sideways scrolling in a narrow window; check and fix the layout of every screen on phones and small laptops
- [NOTE] Join flow – STILL TO REVIEW: the step after "Find class" (joining and team assignment) couldn't be seen without a real student account; review it in the throwaway test class


## New feature: Creative campaigns (queued Nov 23)

- [P1] Creative campaigns and graded creative work (one feature, not built yet): **Built in PR 4 (Nov 23), waiting for merge.**
  - **Campaign in the sim:** each product gets one campaign with a message, a tone and a target segment, set on the Decisions screen. Teams can edit it every round; if they don't, it carries forward. The sim scores how well the campaign fits the segment (and the product), and that fit affects how well its promotion works.
  - **Creative work submitted 3 times:** teams upload a file or paste a link in the sim (links to Google Drive, YouTube or a live page are simplest; file uploads need storage set up). Digital work only, no print ads.
    - Round 1 launch: a 1-page creative brief, 3 social media posts and 1 search ad.
    - Round 4: 1 or 2 vertical video ads and 1 horizontal video of about 30 seconds. A new 1-page creative brief only if the message changed or the team launched a new product.
    - Final round: a complete product launch landing page that brings together all the earlier work.
  - **Instructor grading screen:** see every team's submission per milestone and grade it with a rubric: fit with the target segment, clarity of the message, creativity, brand consistency, and craft. Optional written feedback the team can see.
  - **Effect in the sim:** the grade becomes a creative quality boost to the team's promotion for the following rounds (until the next graded milestone). Victor's grade also counts in the course outside the sim.
  - **Needs a Learn lesson** on creative briefs and campaigns (what a brief contains, message and tone by segment, social, search and video ad formats, landing pages), plus a short assignment sheet for each milestone and the rubric. The lesson will be added to the drafts later.


## Nov 27: showcase guest notes and per-segment goals (Victor said go Nov 27; built in PR 6, waiting for merge)

- [P1] Showcase – Guest banner in View as student: a strip on every student screen that says "You're viewing [Team] as a guest. Everything here was entered by this team's students. Read only." with a link back to the class screen. (Today it's hard to tell that these are the team's own choices.)
- [P1] Showcase – "About this screen" side note (guest only, can be collapsed): on each Decisions screen and on Research, Creative and Results, 2 or 3 plain lines on what students decide there, plus a summary of this team's choices that round. Example on Strategy & goals: "CareBand targets Older Adults & Caregivers and Everyday Wellness in North America and Europe, posture: niche. Goals: 18% share, $4.2M revenue." Built from the team's saved decisions, so it stays correct for any round.
- [P2] Showcase – Start here panel on the guest's class screen: 3 steps (look at Class results, open Decisions & results for one team, then View as student) and each team's target segments and positioning. (Built without a link to the tour document, since the app doesn't store that link.)
- [P1] Showcase – Found while building: in a finished class, View as student showed "The game is over" on the Decisions tab. It now shows the team's Final round decisions, read-only, with a link to Past decisions for earlier rounds.
- [P1] Goals – Separate market share goal for each target segment: when a team targets more than one segment, the Goals section shows one share goal per target segment instead of a single number, and the Results goal table shows goal vs. actual for each segment.
  - Scoring change: today goal accuracy averages how close the team came on each goal it set (share, revenue, margin, awareness, satisfaction), and that is half of the 10-point Goal and forecast accuracy score (forecast accuracy is the other half). With the change, the share goal's closeness becomes the average across the team's segment goals, so share still counts as one goal. A team with 3 segments isn't weighted more heavily than a team with 1, and a team can't hide a miss in one segment behind a hit in another.
  - Decided (Victor, Nov 27): each segment goal is weighted equally, not by segment size.
  - The Market score itself doesn't change (it's already share across target segments, weighted by size); Results would also show share by segment next to the goals.

## Nov 27: "class in progress" for colleagues (Victor said go Nov 27; built in PR 6, waiting for merge)

- [P1] Showcase – Second guest class, "in progress": the same 4 teams, with the Practice round and Round 1 already played and Round 2 open. Round 2's inputs start blank (no carry-forward fill), so colleagues see exactly what students face each week. Uses the same guest login as the finished showcase, so colleagues see both classes after signing in.
  - **Try-it mode:** the guest can type in every field and click through the screens (send a brief, accept a quote, enter prices and promotion) to feel the workload. Nothing is saved or processed: a banner says "Practice mode: you can type here to try it, but nothing is saved and no round will run," and the entries clear when the page reloads.
  - Round 1 results, research and the change log are there to read, so colleagues can see what students have to work from.
  - Claude's recommendation: one in-progress class plus the finished showcase is enough. A third class would add setup without showing anything new.
  - As built: Create showcase class now makes both classes. Products, regions, channels and strategy carry over into Round 2; the weekly inputs (prices, promotion, forecast, production, goals) start at zero or blank. Deleting the finished class also deletes the class in progress.

## Nov 27: Branding and look (Victor picked Pulse and said go Nov 27)

**PR 7 (built Nov 27):** Pulse look (colors, fonts, logo, favicon, score bars no longer red), new menu with More, round tracker on every team screen, Start here (replaces How it works; first-login landing; 5 steps with a quick check), Decisions step list with money rail, bottom bar and Last edited by, Home "Due this round" list, Learn boxes stay closed once read. Everything else below is for the next PR.

**PR 8 (built Nov 27):** positioning map exercise on step 1 (2 axes, drag dots, confirm; required in Practice, R3, R4, Final; not scored), Results summary card, contents bar, segment-by-segment panels with actual vs. potential share, reality check map, round-by-round charts, team colors and monograms, glossary hover terms, comma number fields. Still later: unusual activity flags, instructor heatmap, branded login and join pages, round-scored reveal, empty-state pass, pre-deadline warnings.

Look book with 3 brand directions and mockups: https://claude.ai/artifact/Jfvo5wV3orCMr1xFTKQRAk. Claude recommends A (Pulse: navy, pulse red, mint; heartbeat-line logo; Space Grotesk + Inter), plus "A Vibe Electronics simulation" under the logo and board meetings on the round tracker (from C).

- [P1] App-wide – Round tracker on every screen: Practice to Final, current round, deadline countdown, teammates marked ready
- [P1] Decisions – Tabs: show each tab's status (done, needs attention, opens in Round X) and a bottom bar with budget left, saved state and a Next button
- [P1] App-wide – Top menu (revised Nov 27 per Victor): Start here, Home, Decisions, Results, Research, Learn, Creative; only Past decisions and Change log under More
- [P1] App-wide – Color meaning: score bars stop using red; red only for action buttons, amber/red for warnings, green for done
- [P2] Results – Charts: score, share by segment, revenue and profit by round
- [P2] Home – "Due this round" checklist in place of the single button
- [P2] Team – Team color and monogram picked in Practice, used on the leaderboard and charts
- [P2] Decisions – Money inputs show $ and commas while typing, with running totals
- [P2] App-wide – Learn boxes stay closed once read
- [P3] Login and join – Branded pages with the logo and one line of story **Built in PR 19 (Nov 28).** Navy story panel with the logo next to the sign-in, join and password forms.
- [P3] Results – Short "round scored" reveal card (rank change, top win, top concern) **Built in PR 19 (Nov 28).** Shown once per student after each scored round (rank, change, score, units, revenue, profit, round leader, number of concerns).
- [P3] Instructor – Class screen and dashboard in the new style
- [P3] App-wide – Logo files and favicon (also for slides and syllabus)

Added Nov 27 after Victor picked Pulse (look book Part 2):

- [P1] Decisions – Layout: replace the 6 tabs with a left step list (done / needs attention / locked until Round X), a right rail with budget and capital left updating as students type plus last round's value for the same field, and a bottom bar (Saved, who edited last, Next step). Supersedes the P1 tab status item above
- [P1] App-wide – Round tracker shows board meetings (R4 and Final) with an amber mark
- [P2] App-wide – Teammates online: initials in the top bar and which screen each teammate is on
- [P2] App-wide – Glossary: marketing terms get a dotted underline with a hover definition and a link to the Learn lesson
- [P2] Results – Charts highlight your team in red and rivals in grey
- [P2] App-wide – Graphic kit: segment icons (also on research, targeting and charts), region outlines, status chips with one meaning per color, team badges (AI rivals grey)
- [P2] App-wide – Empty states that teach (e.g., no research yet points to where most teams start, without telling them what to do) **Built in PR 19 (Nov 28).** Results, Home, Past decisions, Change log, Research, Creative and the instructor screens.
- [P2] Home – Pre-deadline warnings for gaps (e.g., $0 promotion in a target region, production far from forecast) **Built in PR 19 (Nov 28).** In the app only (no email yet): a bar on every team screen in the last 24 hours (red in the last 3) while anything is still to check, to review or the team isn't marked ready. Students can hide it.
- [P3] App-wide – Pulse line used sparingly: loading animation, login divider, round-scored moment
- [P3] Instructor – Class heatmap of who's ready, team badges on the dashboard **Built in PR 11, merged Nov 28.**
- [—] Dark mode: not planned (Claude's recommendation)

Added Nov 27, second round (Victor's notes; look book items 6 to 8):

- [P1] Start here – Rename "How it works" to "Start here," first link in the menu, highlighted with a progress count (e.g., 2/5) until finished. On first login students land here instead of Home. Five steps: scenario briefing, meet your team and write the charter, how a round works, how you're scored and graded, a 5-question quick check, then on to Practice. After it's finished it stays as the rules and FAQ reference without the highlight. Optional 2-minute welcome video from Victor at the top
- [P1] Decisions – Flow: clicking Decisions opens step 1 and Next walks through to Review and ready; any step can be clicked to jump; in later rounds it opens on the first step that needs attention
- [P1] Strategy and goals – Positioning map exercise (revised Nov 27 per Victor): the team picks 2 axes from the sim's buying criteria (price, battery life, heart and sleep insights, safety alerts, training accuracy, design and comfort, data privacy, durability, health app) with a one-line why; drags its products, target segments and up to 3 rivals to where it believes they sit; adds the positioning statement under the map. Required in Practice (step 1), revisable every round, required again in Round 3 (before the redesign window) and before each board meeting
- [P1] Results – Positioning reality check: after each round, buyers' actual perceptions are laid over the team's map on the same axes, sharper with the Customer needs study. Shows the gap between intended and perceived position
- [P1] Grading – Positioning map is not in the sim scorecard (can't be gamed); done/not done on the Review checklist; teams present the map and the gap at the board meetings, scored under the rubric's positioning part
- [P2] App-wide – Warnings count on the round tracker that opens the list (borrowed from Markstrat)
- [P2] Home – One summary card per decision step with its key number, to review the whole plan before the deadline (borrowed from Capsim)
- [P2] Decisions – Projected margin and units shown next to price and promotion inputs as students type (uses the existing pro forma)
- [P2] Decisions – Team "why we did this" note per step, saved with the round (feeds the board meetings)
- [P3] App-wide – AI tutor that guides without answering (Capsim has one): later term at the earliest, because of cost and the risk of telling students what to do

Added Nov 27, from the review of Victor's Capsim account (look book item 9):

- [P2] Results – One repeated panel per segment: key stats, what buyers weigh, positioning map, actual vs. potential share; same layout for all 5 segments with Next segment links
- [P2] Results – Actual vs. potential share chart (share won vs. share the team could have won), for the debrief
- [P2] Research – Buying-criteria importance shown only in the Customer needs study, rounded to bands, never free and never exact (Learn lessons still give no exact numbers)
- [P2] Reports – Clickable contents list at the top of long reports; same header on every section (report, round, team)
- [P2] Decisions – "Last edited by [name], [day time]" on each decision step
- [P2] App-wide – Design rules: flat charts only (no 3D); map labels never overlap; units always shown ($250K); no raw system names or zero rows for products a team doesn't have; specific button labels (never just "Continue"); one look and one address, no reports in scrolling frames; empty tables explain why and what to do next

## Nov 27: Money and unit math tuning (Victor said go Nov 27; **built in the economics update PR, waiting for merge**)

Found by running a simulated class (`npm run balance`). Company capital in the code is $3M (not $4M), plus the $2M marketing-only budget and earned top-ups.

- [P1] Economy – Cost declines (Victor's settings, Nov 27): (1) industry component prices drop 2% per round (was 3%); (2) replace the doubling learning curve with published volume milestones: a product's unit cost drops 5% when its total units made (all rounds, all regions) reach 50,000, 150,000 and 300,000, so the lowest is 85% of the starting cost; (3) buyer price expectations stay flat, so only a team's own price cuts move prices. Tell students in one findable place, without pushing it at them: a "How costs work" section in Start here states the 2% per round component decline and the volume milestones, with a one-line note under the engineering quote ("Costs fall over time; see How costs work"). No Results nudge: if students don't look, they don't see it (Victor, Nov 27). Balance check with these settings: late-round gross margin about 47-51% and operating margin about 24-31% (was 63-65% and 40-45%). Round 1 unchanged
- [P1] Economy – **Victor approved Nov 27 (wait for go to build): HQ emergency loan at about 3% interest per round when capital would go below zero, with a warning.** Capital never runs out in a meaningful way: firms end with $8M-$37M and nothing to use it on, and production is never checked against cash, so a team can overproduce into negative capital with no consequence beyond being blocked from new products and expansion. Proposed: if capital would go below zero, Vibe Electronics HQ advances an emergency loan with interest (about 3% per round, charged to profit), shown with a clear warning on Results. Optional: an idle-cash charge or a "return cash to HQ" choice so a big cash pile isn't free
- [P2] Economy – Starting numbers otherwise check out: keep $3M capital and the $2M marketing budget. Marketing runs about 9-17% of revenue across rounds, which matches real wearable brands (about 10-20%). Round 1 is the tight round (lowest firm capital about $2.2M), which is the right place for pressure

## Nov 27: Engine and scoring audit (Victor said go Nov 27; **built in the economics update PR, waiting for merge**, except the dropped item)

Tested by having one team play variations of the same strategy against 7 rivals, 3 market draws each. Good news: no single strategy wins. Pricing 30% low lost money and finished near last, cutting promotion 90% ranked near last, and doubling promotion added nothing (diminishing returns work).

- [P1] Engine – **Victor approved the direction Nov 27 (wait for go to build):** partners stock much less with no trade support. Segment-aware (Victor, Nov 27): the cut applies only in partner channels, never on the team's own website, so a team selling direct loses nothing from skipping trade support. The loss scales with how much the team's target segments shop through partners (about 70-90% for most segments, 70% for Businesses & Insurers through business distributors). Push (trade promotion) barely matters: moving all trade money into digital ads cost only about 1 point of the weighted score with the same profit. Since push vs. pull balance is a core teaching goal, push should count for more. Proposed: make partner stocking depend on trade support (partners carry less of a brand that gives them nothing, so ads alone reach fewer shelves), and add a "push/pull balance" factor to the channel score. Re-test so all-pull and all-push both clearly lose to a balance
- [P1] Scoring – **Victor approved Nov 27 (wait for go to build):** score operating profit before one-time costs, and amortize capacity expansion over 4 rounds (same idea as depreciation). The financial score punishes investing: it uses this round's operating profit, which includes one-time costs (development fees, region entry, channel setup, capacity expansion). A team that enters a new region or launches a product takes the hit all in that round. Proposed: score on operating profit before one-time investments (show those separately on the P&L), or spread them over 4 rounds. Also, "return on promotion" (30% of the financial score) rewards cutting promotion; switch it to marketing ROI over the last 2 rounds so a cut can't game it
- [P2] Scoring – **Victor approved Nov 27 (wait for go to build):** a blank goal scores zero. Goal accuracy can be gamed: goals left blank are skipped, so a team that sets only one easy goal (such as satisfaction) scores slightly higher than a team that sets all five. Proposed: a blank goal counts as a miss (all goals required)
- [DROPPED] Scoring – Target segments changing each round: Victor decided Nov 27 this is fine. Dropping a target is a strategy choice, and the test showed narrowing targets didn't raise the overall score
- [P1] Scoring – Channel score fairness (Victor approved Nov 27: compare margins with the norm for the team's target segments; wait for go to build): the channel score cuts points when the average partner margin is above 15%, which penalizes teams that rightly sell through high-margin partners. A team targeting Older Adults (45% buy at pharmacies, which take 40%) loses about 15% of its channel points compared with an online seller (up to 25% if pharmacy-only). Proposed: compare margins with the norm for the team's target segments (or drop the margin penalty) and add the push/pull balance factor already queued
- [P2] Scoring – Financial score scaling (Victor approved Nov 27: compare profit with the best firm; wait for go to build): profit is scaled so the worst firm gets 0 and the best 100, even if every firm is profitable. One runaway firm squashes everyone else, and the grade curve (percent of the best student team) amplifies it. Proposed: score profit compared with the best firm, like the other 4 parts
- [P2] Messaging – Wording only, no cap (top-ups are already capped at $1.5M per round and 50% growth per round). Most marketing money is earned, not the $2M: the top-up (10% of last round's revenue, plus $50K) reaches about $0.5M-$1M per round by mid-game, so firms spend $7M-$11M on marketing over the game. That's fine economically (marketing stays about 10-17% of revenue), but the briefing should say "$2M to start, then you earn more by selling" so students aren't surprised
- [P1] Budget – Per-round marketing cap (Victor approved the idea Nov 27; numbers proposed, waiting for his OK): keep the $2M releases as they are ($500K R1, $500K R2, $1M R3 paced) and the earned top-ups. New rule: promotion plus research in one round can't exceed the greater of $500K or 20% of last round's revenue. Unspent money still carries over. Spending above the cap is cut back, with a note (same as the current over-budget cut). Show "This round's spending limit: $X" on the money rail
- [P1] Markets – Region exit (Victor approved Nov 27): a team can exit a region it entered. A one-time exit cost of half the entry fee ($25K distributor, $75K local partner, $200K subsidiary) ends that region's $40K per round overhead. Leftover stock there is cleared at a discount, and awareness fades as it does now. Teams can still enter regions they haven't entered. Re-entering an exited region is allowed at the full entry fee plus channel setup fees again
- [P2] Channels – Reset volume discounts on return (Victor approved Nov 27): leaving a channel stays free, but a team that leaves a channel in a region and later comes back starts over at the partner's normal margin (leverage units reset to zero)

## Later batch (queued Nov 23, not in the current build)

- [P2] Instructor – Unusual activity flags: the class screen flags agent-like patterns for each team and says why each one was flagged, with an optional email to the instructor once email sending is set up. Examples: every input entered within seconds, only one teammate ever active, rapid bursts of edits at identical speed, edits at odd hours, no round reflection. Wording must make clear a flag is a prompt to look closer, not proof that a student used an AI agent. **Built in PR 11, merged Nov 28** (email to instructor waits for email setup).
- [P2] Instructor – Showcase class for faculty peers: a fully played class (Practice through the Final round) that colleagues in the business school can walk through to see what students do, what the results look like and whether the logic makes sense. A few teams with clearly different strategies; every input, report, result, research study, creative submission (placeholder links) and reflection filled in. Colleagues get a read-only guest login so they can browse as the instructor or as any team without changing anything. Include a short step-by-step guided tour document. Victor wants to test PR 4 first (queued Nov 23). Victor said go Nov 23. **Built in PR 5 (Nov 23), waiting for merge.**

---

## Remaining reviews and deferred items

**Step 1: Dummy test class (do next)**

- [NOTE] Create a separate dummy class (do not touch MKT 475 Test Class 1) with made-up students and teams, enter sample decisions, and score at least 2 rounds. Best done on the main project side (seeded data and rounds processed there), since creating student accounts needs passwords set outside this review
- [NOTE] Some pages are not built yet (Victor is aware). Review them as they're completed

**Step 2: Review in the dummy class**

- [NOTE] Results screen (student) and round-by-round feedback: scorecard, round briefings, "Top Concerns"-style warnings
- [NOTE] Locked Decisions tabs: Markets & channels, Price & promotion, Forecast & production, and the Goals section (opens in Round 1). Confirm the agreed features exist: brand awareness funnel, international entry options, channel partners and margins, production orders, warranty / service level / loyalty program, sales forecast, numeric goals
- [NOTE] Market events: how they're announced to teams and how teams respond
- [NOTE] Instructor side after scoring: processed rounds, AI rival decisions, each team's View page with results, and the new results dashboard (P1 above) once built
- [NOTE] Join flow: team-assignment step after "Find class"
- [NOTE] Projected results: whether they exist on Forecast & production (see Review & submit note above)

**Step 3: After the dummy class has numbers**

- [NOTE] Review the 5 CSV exports (scores by round, final weighted scores and grade bands, roster, round reflections, change log)

**Later: design work on the main project side**

- [NOTE] Research reports: co-design the contents of all 9 studies (Claude to draft an outline for Victor's review)
- [NOTE] Learn tab: write the lessons for each round **Built in PR 4 (Nov 23), waiting for merge.**
- [NOTE] App-wide cosmetic / look-and-feel changes (Victor to provide details)

## Nov 27-28: Market events (Victor said go Nov 27; **merged Nov 28 (PR 12)**)

- [DONE] Chip shortage (Rounds 4 and 5, flagged when Round 3 opens), new rival launch (Round 5 on), tariff on imported parts (Round 6 on). Market news on students' Home page. Instructor can move or turn off each event. Event response tab for each team. Response rubric: Drafts/6_Market_Events_Response_Rubric.md
- [DONE] (Victor, Nov 28) Whether a price cut against the rival is a good answer depends on the segment and product. In a value segment (buyers driven by price), buyers compare prices with the rival directly and the rival can't follow a measured cut. In segments that buy on features and brand, the rival matches cuts. The Event response card rates a measured cut for a value product in a value segment as a medium lever.
- [DONE] (Victor approved Nov 28) Keep the hidden buyer model on the server. The student results data now sends only the 0-100 fit and price appeal ratings the report shows. The engine's internal multipliers are no longer sent. Checked the other student pages and data: the rest only reveal what a team's purchased studies show.
- [NOTE] Victor asked whether students can be stopped from opening browser developer tools. No: any website can be inspected. The protection is never sending hidden numbers to the browser (done above).
- [DONE] (Victor said go Nov 28) Events hit harder, so a strong response beats ignoring by about 5 to 7 points for the teams each event affects. Spreads are in the rules reference, section 7.

## Nov 28: Practice to Round 2 test findings (all 19 triaged; built in PR 13, waiting for merge)

Findings: /mnt/project-files/Heart Race/Test_Practice_to_R2_Findings.md

- [P1] (Victor, Nov 28; item 1) Proper cost accounting: a unit's cost counts in profit when it's sold (or cleared), not when it's made. Unsold units stay as inventory at cost. Cash still pays for units when they're made. Losses score below 0 on the Financial score's profit part (floor -100 points, where -100 = a loss as big as the best firm's profit). Pro forma updated to match. **Built in PR 13 (Nov 28), waiting for merge.**
- [P1] (Victor, Nov 28; item 2) Warn students when company capital is below $0 or has run out, or can't cover the plan: accepted quotes whose development fee can't be paid (HQ's loan doesn't cover engineering fees, so the product isn't developed), capacity expansion that will be skipped, and production that costs more than the capital left. Show on Products, Forecast and production, Review and in the checklist. **Built in PR 13 (Nov 28), waiting for merge.**
- [P1] (Victor, Nov 28; item 3) Block buying a research study when it has no data yet: Competitor benchmark, Awareness tracking and Satisfaction survey can't be bought until Round 2 (after products have been on the market). The Research screen shows "Available from Round 2" for them.
- [P2] (Victor, Nov 28; item 4) Buyers who switch to you because a rival ran out of stock count in your demand too, so "Sold" never exceeds "Demand" and actual share never exceeds potential share. Results explains it: "includes N buyers who came over when rivals ran out of stock".
- [P2] (Victor, Nov 28; item 5) "Run projection" in Round 1: fill in each rival with a typical launch plan (the AI rivals' logic) instead of assuming rivals repeat Practice, which left the market empty. Other teams' drafts stay private. Round 2 on unchanged. Explain on Review that the pro forma (own forecast) and the projection (buyer model) will differ.
- [P2] (Victor, Nov 28; item 6) Production screen always shows what the planned units cost and how much capital is left for them after this round's fees, with the red capital warning (item 2) when production costs more than that. **Built in PR 13 (Nov 28), waiting for merge.**
- [DECIDED] (Victor, Nov 28; item 7) Keep the AI ramp as is (about 4 early, 7.5 in the Final round). Why the AI did well in Round 1: at level 4 it entered two regions, designed close to what buyers want, chose the channels where its buyers shop and priced each region separately. That's what students are supposed to learn to do, using research, so the AI is the benchmark. A lower ramp was tried and reverted.
- [P2] (Victor, Nov 28) Round 1 debrief slide: one AI rival's choices next to the class's (regions entered, product fit, channels, price by region), so students see what research-led decisions look like. **Merged Nov 28 (PR 14).** Slide "How a rival launched" in the Round 1 debrief.
- [P2] (Victor, Nov 28; item 8) Research page shows the same "marketing budget left" as Home and Decisions (after planned promotion). A study that doesn't fit what's left, or would push promotion plus research past the spending limit, can't be bought (on screen and on the server), with a note to lower planned promotion first. **Built in PR 13 (Nov 28), waiting for merge.**
- [P2] (Victor, Nov 28; item 9) Step checkmarks mean "done", not "carried forward". From Round 2 on, a Decisions step nobody on the team has changed this round shows an amber "Carried forward, review it" instead of a green ✓. It turns green when someone saves a change or clicks "Looks right, keep it". A step that depends on a missing earlier step (for example Forecast and production with no region entered) shows "Waiting on Regions and channels" instead of ✓. Nothing blocks a team, and untouched inputs still carry forward as now. **Built in PR 13 (Nov 28), waiting for merge.**
- [P2] (Victor, Nov 28; item 9) Leftover stock: on Forecast and production, add a line under each row, "Units available to sell = in stock now + production", and a warning on that row and on Review when stock plus production is well above the forecast (about 1.5 times or more), for example "You have 18,000 units in stock now and plan to make 44,000 more, against a forecast of 30,000. Stock you already have sells first." **Built in PR 13 (Nov 28), waiting for merge.**
- [DECIDED] (Victor, Nov 28; item 10) No change for a team that skips Practice: if a team does no work, it has nothing to sell in Round 1 and loses those points. No extra warning or safety net.
- [P3] (Victor, Nov 28; item 12) No raw codes on screen: reviewer concerns show part names ("GPS", not "gps"), and the change log describes a team color change in words ("changed the team color") instead of "wrote the teamColor: #6c7cf0". Item 11 was a false finding (no change). **Built in PR 13 (Nov 28), waiting for merge.**
- [P3] (Victor, Nov 28; item 13) Class screen refreshes itself after "Close and score now": Class results and Students joined show the new numbers without a page reload. **Built in PR 13 (Nov 28), waiting for merge.**
- [P2] (Victor, Nov 28; item 14) Students can't move themselves to another team once they've joined one. Only the instructor can move a student (class screen). The Join page tells a student already on a team to ask the instructor. **Built in PR 13 (Nov 28), waiting for merge.**
- [P3] (Victor, Nov 28; item 15) Start here's scoring step shows the class's actual scorecard weights, not the defaults, when the instructor has changed them. **Built in PR 13 (Nov 28), waiting for merge.**
- [NOTE] (Victor, Nov 28; item 18) The Round 3 lesson line "Market events may begin to affect the market" is true once PR 12 (market events) merges, since the chip shortage is announced when Round 3 opens. No separate change.
- [P2] (Victor, Nov 28; item 16) The server checks the same rules the screens do, so a request sent outside the screens (for example from browser developer tools) is refused: no changes to a product after its quote is accepted, no part combinations the screen blocks, no goals in Practice, and other locked steps stay locked. **Built in PR 13 (Nov 28), waiting for merge.**
- [P3] (Victor, Nov 28; item 17) Autosave saves each change on its own, so if one is refused (for example a teammate just accepted the quote) the others still save. The screen says which change did not save and why. **Built in PR 13 (Nov 28), waiting for merge.**

## Nov 28: Rerun findings (Victor said queue Nov 28; build when Victor says go)

Report: /mnt/project-files/Heart Race/Test_Rerun_Practice_to_R2_Nov28.md

- [P3] (Victor, Nov 28) The "to check" badge in the top bar also counts steps that are "Carried forward, review it", for example "2 to check, 4 to review". **Built in PR 19 (Nov 28).**
- [P3] (Victor, Nov 28) Start here stops taking over Home for a student who skipped it once Round 1 has closed: Home opens as usual, with a small "Finish Start here (2 of 5 done)" link. **Built in PR 19 (Nov 28).**
- [P3] (Victor, Nov 28, revised) Clearance sales of old stock still count as revenue and toward the revenue goal, but are left out of the revenue used for next round's earned marketing top-up (10% of revenue) and the per-round spending limit (20% of revenue), so dumping stock at a loss doesn't earn a bigger marketing budget. Profit and the scores are unchanged. **Built in PR 19 (Nov 28).**

## Nov 28: third Practice to Round 2 test (on main with PRs 16 to 19)
Report: /mnt/project-files/Heart Race/Test_Rerun3_Practice_to_R2_Nov28.md. Passed with no page errors. 4 small findings:
- [P3] Join page: the "What happens next" line says students go to Home and the round briefing, but they land on Start here. Reword to match. **Built in PR 20 (Nov 28).**
- [P3] Home: the Deadline card says "1 hour left" while the top bar and deadline bar say "1 hr 58 min left". Use the same countdown everywhere. **Built in PR 20 (Nov 28).**
- [P3] Peer eval: a student alone on a team sees "Peer eval · Due" in the menu though there's no one to rate. Drop the Due badge for them. **Built in PR 20 (Nov 28).**
- [P3] Change log: saving all of a product's media dollars at once logs "from [object Object] to [object Object]". Screens save one medium at a time, so students rarely see it. Write the dollar amounts instead. **Built in PR 20 (Nov 28).**
- [P2] (Victor, Nov 28) Team check on the class screen: the instructor keeps assigning teams. Each team gets an optional "Assigned" number of students. A warning lists any team where not everyone assigned has joined ("Team 3: 2 of 4 joined"), nobody has joined, or only 1 student is on it. The Start now confirmation repeats the list. **Built in PR 20 (Nov 28).**

## Nov 29: ChatGPT review fixes (Victor said go Nov 29; built in PR 24, waiting for merge)

Source: /mnt/project-files/Reference/ChatGPT_Review_Fixes_and_Enhancements_Nov28.md. F1 to F3 (guest access) were done in PRs 22 and 23.

- [P1] (Victor, Nov 29; F4) Channel score uses the trade money actually paid after a budget cut, not the amount requested. Two teams funded the same now score the same. **Built in PR 24.**
- [P1] (Victor, Nov 29; F5) Forecast accuracy is graded against demand (buyers who chose the product before the team's own stock ran out), not against sales. Buyers who switched from a rival's stockout are left out. Forecast 0 with no buyers counts as correct. Bigger markets weigh more. Results, the debrief, the Review projection and scores use the same definition. **Built in PR 24.**
- [P2] (Victor, Nov 29; F6) Round 2 no longer says it's the last fixed budget release; Round 3 says it is, and that later money comes from the earned top-up. **Built in PR 24.**
- [P2] (Victor, Nov 29; F7) Market potential names the exact round, says it's all buyers (not your sales), and states the rounding and the up-to-4% variation honestly. **Built in PR 24.**
- [P2] (Victor, Nov 29; F8) Capacity cost shows $1.50 (it rounded to $2) plus what the team's capacity costs per round. **Built in PR 24.**
- [P1] (Victor, Nov 29; F9) Hard price ceiling: no demand at or above a segment's maximum price. The price study rounds ceilings down. **Built in PR 24.**
- [P3] (Victor, Nov 29; F10) Competitor benchmark share includes the new entrant (Orvane), the same denominator as the scorecard. **Built in PR 24.**
- [P3] (Victor, Nov 29; F11) Wording: "modeled contribution", "possible drivers", "gross profit per promotion dollar". **Built in PR 24.**
- [P3] (Victor, Nov 29; F12) Satisfaction survey explains the index and what it affects; industry average weighted by units sold; awareness study says it's ad awareness only; reality check labeled a product and price map; app plan says 3 months billed per round. **Built in PR 24.**
- [P3] (Victor, Nov 29; F13) Channel partner survey shows shopping shares the same way the market uses them (share of all the segment's buyers) and explains setup fee, entry mode, leverage and trade units. **Built in PR 24.**
- [P3] (Victor, Nov 29; F14) Final round landing page is explained as a board presentation deliverable (no sim effect). Cost decline formula checked: it matches the rules; "How costs work" gets a worked example. **Built in PR 24.**
- [P2] (Victor, Nov 29; E2) Every research study gets a four-part methods note: what was measured, buyers and period, how precise, decision it supports. **Built in PR 24.**
- [DECIDED] (Victor, Nov 29; V2) Keep target breadth scoring as is: naming more segments makes the Market score harder.
- [DONE] (Victor, Nov 29; V1) Fair test of whether different strategies can win. Report: /mnt/project-files/Heart Race/Fairness_Test_Nov28.md. Victor picked balance options 1 to 5 on Nov 29:
  - [P1] (1) A second product for the same buyers adds only 25% of its pull on top of the firm's strongest product in that segment and region, so stacking two products on one group of buyers is no longer close to a sure win. **Built in PR 25.**
  - [P1] (2) The Channel score judges coverage against what each segment's buyers allow, so segments that shop more on a brand's own site (premium buyers) aren't marked down. **Built in PR 25.**
  - [P2] (3) The premium AI plays its designs and prices at difficulty 6 or better. AI rivals with two target segments open enough channels to cover both. **Built in PR 25.**
  - [P2] (4) Round weights stay as they are. Added a most-improved bonus: 0.25 points per point the average of R5, R6 and the Final beats the average of R1 to R3, up to 3 points on the season score. It appears in the final export and on Start here. **Built in PR 25.**
  - [DECIDED] (5) Push and pull balance stays as is.
- [LATER] (Victor, Nov 29; V3 to V6) Calibration checks Victor wants done before the term: V3 elasticity, cannibalization and shared stockouts; V4 financial edge cases and grade export consistency (and what happens to old results after a rule change); V5 value of research; V6 late-round claims and creative timing. Details in the ChatGPT review doc, section 3.
- [LATER] (Victor, Nov 29; V7) Short timed pilot with a few students (or treat the Week 1 Practice round as the pilot, with a "how long did this take" question).
- [LATER] (Victor, Nov 29; E1, E3, E4, E5) Kept in mind, not scheduled: one controlled research experiment, clearer plan-vs-actual explanation, bulk entry only where the pilot shows repetition, a calibration register with fixed test seeds. Details in the ChatGPT review doc, section 4.
- [P3] (Victor, Nov 29) Sign-in page: replace the marketing message (it wrongly assumes 7 other players) with "Build the brand. Win the market. Every decision counts." Keep the line saying this is a simulation for the class, and keep the logo and Heart Race name. **Built in PR 29.**
- [P3] (Victor, Nov 29; ChatGPT pre-freeze P8) Rename the most-improved bonus to "Strategic Improvement Bonus" everywhere students and the instructor see it. **Built in PR 30.** Pre-freeze testing cycle (V4, P6, V3, V6, P1) waits until Victor sends the PR 28 check report.
- [P2] (Victor, Nov 29; PR 28 live check) Debrief "Who won each segment" slide showed "–" for the new entrant (Orvane). It now shows "Orvane (new entrant)" with an Event tag, in both the top-firms and "most left on the table" columns, and hides it when AI rivals are hidden. **Built in PR 30.**
- [P3] (Victor, Nov 29; PR 28 live check) Showcase classes show "Showcase: Round 2 open" instead of "Paused", and hide the "Resume automatic deadlines" button so a click can't start a deadline clock on the showcase. **Built in PR 30.**
- [P3] (Victor, Nov 29; PR 30 check) Debrief "Who won each segment": Orvane's badge shows "O(" instead of "OR". Also the note explains "Could have won" but the column is titled "Most left on the table"; make them match. **Built in PR 31 (Nov 29):** the badge is built from the base name, so it reads "OR"; the column stays "Most left on the table", each row now says how much was left on the table, and the note explains that term.
- [P3] (Victor, Nov 29; PR 31 check) Debrief "Who won each segment": when no firm left 3 or more points on the table in a segment, the column showed only "–", so a round like Final looked broken. Checked: the data is there; the gaps were just under 3 points. The cell now says "No firm left 3+ points", and the note says only gaps of 3 points or more are shown. **Built in PR 32 (Nov 29).**

## Nov 29: Pre-freeze checks (V4, P6, V3, V6, P1). Report: /mnt/project-files/Heart Race/PreFreeze_Check_Report_Nov29.md

- [P1] (Victor, Nov 29; P1) Guest try-it edits stay put when moving between Decisions steps and tabs (in-page navigation instead of reloads). **Built in PR 33.**
- [P1] [QUEUED] (V4 finding M1) After exiting a region, its carried-forward ad dollars are still charged every round although the region is no longer shown. Fixed: promotion runs and is charged only in regions the team sells in; the rest is cleared from the plan. **Built in PR 34 (Victor said go Nov 29).**
- [P2] [QUEUED] (V4 finding M2) Stock left unsold at the end of the Final round never hits profit. Fixed: end-of-game clearance at the usual rate (half the cost charged to profit, shown on the P&L). **Built in PR 34.**
- [P1] [QUEUED] (P6 finding H1) Instructor notes in Learn and Start here (and AI difficulty settings) are sent to students' browsers, hidden only on screen. Fixed: lessons and the briefing come from the server, without notes for students; AI difficulty moved out of the browser rules file. **Built in PR 34.**
- [P2] [QUEUED] (V6 finding C1) Creative grades take effect at different times if teams are graded on either side of a deadline; reruns pick up later grades. Fixed: a milestone's grades apply to all teams together once all turned-in work is graded; class page warns about ungraded work; reruns keep the original effects. **Built in PR 34.**
- [P2] (Victor, Nov 29; V6 finding C2) Creative work not turned in counts as 1 out of 5, like an assignment not handed in. **Built in PR 34.**
- [DONE] V3 demand checks: no change needed. V6 claims: no end-game loophole; the penalty is mild, so leave it for 1.0.
- [P3] [DONE] (Victor, Nov 29; PR 33 check) Try-it mode: the bottom save bar says "All changes saved" though the banner says nothing is saved. Now shows "Try-it mode: changes clear on reload". **Built in PR 36 (Victor said go Nov 30).**
- [P3] [DONE] (Victor, Nov 29; PR 33 check) Guest view: the top-right label says "Instructor viewing <team>" for the guest. Now shows "Guest viewing <team>" (you still see "Instructor viewing"). **Built in PR 36.**
- [P3] [DONE] (Victor, Nov 29; PR 34 check) Learn: each instructor box reads "Instructor only." followed by a sentence starting lowercase. The first letter is now capitalized. **Built in PR 36.**
- [DECIDED] (Victor, Nov 29) AI rivals and showcase teams keep planning production from last round's demand without seasons, so they run short at the Round 4 and Final peaks. No change: stockouts at peaks are realistic and a lesson for students, who are told about the peaks and can catch rivals' lost buyers.
- [P3] [DONE] (Nov 29, sell-out check) Final round supply table shows "0 left in stock" because end-of-game clearance empties stock first. In the Final the column is now "Cleared at end of game" with the units cleared; the debrief's leftover column counts them too. Older Final results show 0 until rerun or rebuilt. **Built in PR 36.**
- [P3] [NO CHANGE] (Nov 29, sell-out check) Showcase: one team overbuilds in the Final so colleagues can see the end-of-game clearance line. Not needed: on current rules Evergreen Health already ends the Final with about 900 unsold units (Europe and Asia-Pacific), so the clearance line shows. Showcase teams left alone, per Victor's Nov 29 decision.

## Nov 30: Calibration check (V3 to V6). Report: /mnt/project-files/Heart Race/Calibration_Report_Nov30.md

- [DONE] V3 demand, V4 money and grades, V6 claims and creative: reran on main after PR 35, all still pass. No change.
- [P2] (Victor, Nov 30; V5) Remove "Ideal product, in one line" from Customer needs: it handed teams the answer without weighing costs. **Built in PR 37.**
- [P2] (Victor, Nov 30; V5) Media choice barely mattered (Media preferences study worth about 0). Doubled the gaps between media reach in each segment; matching media to segments is now worth about 1.4 season points. Fairness recheck: styles still win about 30/45/25. **Built in PR 37.**
- [P3] (Victor, Nov 30; V5) Research tab: Media, Awareness, Satisfaction, Competitor benchmark and Channel partner survey each say what they add beyond the free reports. **Built in PR 37.**
- [P3] (Victor, Nov 30; V4) Each processed round records the rules version ("1.0"), shown on the class page and in the scores export. **Built in PR 37.**

## Nov 30: Guest landing in View as student

- [P2] (Victor, Nov 30) Guests clicking View as student landed on Home, which only says the game is over. Guests now land on Results in the finished showcase class and on Decisions in the class in progress. You (the instructor) still land on Home. **Built in PR 39.**
- [P3] (Victor, Nov 30) Guests see a short note on those two pages: "You're in guest view. Use the menus at the top to explore: Decisions, Results, Market, Research, Learn and more (under More: past decisions and the change log). Nothing you click changes anything." **Built in PR 39.**
- [P3] (Victor, Nov 30) Guests couldn't find earlier rounds' decisions (they live on Past decisions, under More). The Decisions page now has a "Past decisions by round" line with a link per closed round (Practice, Round 1, ...), for students, guests and you. **Built in PR 39.**
- [P3] (Victor, Dec 2; PR 39 check) Your own View as student now lands on Results (finished class) or Decisions (class in progress) too, like the guest, instead of Home. Your yellow banner stays; the blue "guest view" note stays guest-only. **Built in PR 40.**
- [P3] [DONE] (Victor, Dec 2; PR 39 guest check) Class in progress: the yellow banner says "Round 2 is open for you to try" but the blue guest box ends "Nothing you click changes anything." Proposed: in the class in progress only, the blue box ends "You can type in Round 2 to try it; nothing is saved." The finished class keeps "Nothing you click changes anything." **Built in PR 41 (Victor said go Dec 2).**

## Dec 2: Scorecard rebalance for one-segment specialists. Report: /mnt/project-files/Heart Race/Specialist_Options_Dec2.md
- [P2] [MERGED Dec 3, PR 43] (Victor, Dec 2; said build now, before the freeze) Financial points = 100% dollar profit compared with the best firm (drop the gross-margin-per-promotion-dollar part). Build after the 1.0 freeze when Victor says go.
- [P2] [MERGED Dec 3, PR 43] (Victor confirmed Dec 2; build now, before the freeze) Market = share in ticked cells x reach factor (share of all buyers in the ticked cells, to the power 0.4). Weights: Market 30, Financial 30, Customer 15, Channel 15, Goals 10. Build together with the profit-only Financial item when Victor says go (before or after the freeze is his call); raise RULES_VERSION and update the Rules reference, Learn wording and Where-everything-is guide. Fairness check: Heart Race/Specialist_Options_Dec2.md (final section).
- [P3] [LATER] (Dec 2 fairness check) A well-run low-price strategy rarely beats a well-run premium one when both sell broadly (premium wins 93-100% in a no-specialist class; it was 83% before this change). Look at low-price profitability as a calibration item, not a scoring change.

## Dec 4: Freeze 1.0 live check
- [DONE] (Victor, Dec 4) Freeze check part A: steps 2 to 6 passed. Step 1 (/play) didn't show the "visit ended" note because a Pulse Peak View as student visit was still active (it lasts 8 hours). That's by design, so no code change. The test step now ends the visit first with "Back to class screen".
- [P3] [MERGED Dec 4, PR 44] (Victor, Dec 4) Debrief: changing the round sends you back to slide 1, so you have to click "Who won each segment" again after each switch. Proposed: keep the same slide when the round changes. Build after the freeze when Victor says go.
- [DONE] (Victor, Dec 4) Retest: /play after leaving View as student shows the blue "visit ended" note; all rounds read "rules 1.1" after the rebuild; the Evergreen Health scorecard (30/15/30/15/10, total 65.6, reach-factor line) and the Start here Financial row and worked example (69) are correct. The "Market rules" link in the test step doesn't exist: that was a test-step error. The weights are in the class screen's "Scorecard weights (%)" section, and they're correct.
- [P3] [MERGED Dec 4, PR 44] (Dec 4, found during the retest) Market events Learn lesson, instructor note: says you can move or turn off an event "under Market rules on the class page". The section is called "Market events". Wording fix. **Built in PR 44** (Victor wanted it in 1.0).
- [P3] [DONE, passed Dec 4] Freeze check parts B (guest: try-it edits, guest label, save bar, Learn capitals) and C (demo student: no instructor notes in Learn) not reported yet. Anything that fails is a bug fix.

## VERSION 1.0 FROZEN (Dec 4, 2026), on scoring rules 1.1
Every check passed on the live site on Dec 4: the combined freeze check (PRs 30, 32, 34, 36, 37, 38, 43) and the final check (PR 44 plus the guest and demo student parts). From here until the term starts, only bug fixes and wording fixes go in. New features and rule changes wait for a later version unless Victor decides otherwise. Any change to scoring or market rules raises RULES_VERSION.

## Dec 5: After the freeze

- [P3] [BUILT, PR 45] (Victor, Dec 5; said go Dec 5) "I can't go back to earlier rounds' Start here and Learn." What the app does today: Start here is one 5-step welcome tour, the same in every round, and always in the top menu; it isn't kept per round. The round-by-round guidance is the "Due this round" box on Home, which only ever shows the open round (and the finished showcase shows only "The game is over"). Learn shows students the Practice lesson up to the open round's lesson (earlier ones stay, listed under this round's); in View as student (you or the guest) all 8 lessons show with instructor notes; a demo student login sees what a real student sees. Proposed: a "Round guide" with a round picker (Practice, Round 1 ... Final) on Start here, showing for each round its focus, what opens that round, its decision steps and a link to its Learn lesson. Students see Practice up to the open round; you and the guest see every round, also in the finished showcase. Learn gets the same round picker at the top to jump to a lesson. Display only: no rules or scores change, so RULES_VERSION stays 1.1. Not a bug fix (nothing is broken), so strictly it waits for after the freeze; it's small and low risk, so it can go in before Jan 11 if Victor says go.
- [P3] [BUILT, PR 45] (Victor, Dec 5, guest in the class in progress; said go Dec 5) On a team's page from the class screen (Decisions (inputs) / Results report), Round 2 shows nothing to type. By design: that page is the instructor's read-only report of what the team entered, for you as well as the guest. Typing in Round 2 happens through View as student, then Decisions (green "Try-it mode" bar). Proposed wording fix: in the class in progress, add a line at the top of that page for the guest: "This page shows what the team entered. To try typing Round 2 yourself, go back to the class screen and click View as student next to a team, then open Decisions."
- [P3] [BUILT, PR 45] (Victor, Dec 5; said go Dec 5) Learn lists lessons newest first (this round's at the top, Practice at the bottom), which reads oddly. Proposed: list in round order, Practice first. This round's lesson stays open with its "This round" badge, and a "Jump to this round's lesson" link at the top of the page gets students there without scrolling; earlier lessons stay closed. Display order only, so the freeze allows it. Fits with the round picker queued above.
- [P3] [BUILT, PR 45] (Victor, Dec 5; said go Dec 5) The round tracker under the main menu ("Round 2 of 6" plus Practice, R1 ... Final) looks like buttons, so you try to click it to switch rounds. It's only an indicator. Proposed: label it "You are in: Round 2 of 6", and draw the rounds as a plain progress line (small dots on a thin line, past rounds filled, this round larger) instead of separate boxes, with a normal arrow cursor on hover. Switching rounds stays where it is now (the round menus on Results, Market and Past decisions), plus the round picker queued above for Start here and Learn. Look and wording only, so the freeze allows it.
- [P3] [BUILT, PR 45] (Victor, Dec 5; said go Dec 5) Decisions, step 1 Strategy and goals: the text boxes (mission, positioning, team charter) are too small to write in and read. Proposed: every text box on that step goes full width, starts about 6 lines tall (team charter about 10), uses a slightly larger font, and grows as students type so nothing scrolls inside the box. Apply the same to the campaign message and the reflection boxes for consistency. Look only, so the freeze allows it.

## Dec 22: How buyers see each team
Thread: "Show how buyers see each team". Victor asked for it Dec 22 (idea 2 in the Markstrat review).
- [P2] [BUILT, merge after the Dec 28 pilot, rules version unchanged] New paid study on Research, "How buyers see you" ($30,000, from Round 2). A map on any two of the ten positioning criteria: where the team placed each product, what the product and price suggest, and how buyers in its target boxes see it, plus how those buyers see every rival, with a table in words saying what shaped the picture. It doesn't change sales, scores or grades. The Round 3 lesson covers intended vs. perceived position. Showcase teams now have a positioning map and buy the study once (needs a showcase rebuild).
- [DECIDED] (Victor, Dec 22) Paid study, not free: companies rarely get marketing intelligence for free. The free product and price map on Results stays.
- [P3] [FIXED, same PR] That free map's legend said "Where buyers put it" although it is based only on components and price. It now says "What the product and price suggest".

## Dec 18: ChatGPT review (Dec 17 handoff), checked against main at commit 7140224
Review discussed in the thread "Review ChatGPT's Heart Race feedback". Victor said go Dec 18 on the bug and wording fixes (allowed under the freeze; rules stay 1.1). Grading stays 80% game, 20% peer; the 80% game part is completion, briefs and game performance, graded outside the app (split not final; Victor may raise game performance). Board meetings are graded separately.

- [P1] [DONE, PR 46, live check complete Dec 22] Saves could overwrite each other. Each save read the team's whole plan, changed one field and wrote the whole plan back, so two teammates saving at the same moment could lose one edit (the change log still showed it). Research purchases had the same problem. Test on real Postgres with 5 people saving at once, 10 times: old code lost 39 of 50 edits; new code lost 0. Fix: each save checks the plan hasn't changed since it was read, and if it has, re-reads and re-applies the edit on top.
- [P1] [DONE, PR 46, tested on local Postgres only, no live step] A round cut off partway (for example a server timeout) stayed marked "processing", and the automatic job never tried it again, so students saw "results are being processed" until the instructor clicked Run. Fix: a round still marked processing after 5 minutes is retried automatically on the next page load or scheduled run.
- [P1] [DONE, PR 46, live check complete Dec 22] Final scores CSV failed completely when any team's season score was negative (a missed launch scores below 0). Fix: negative scores get the lowest band (F). When no student team has a positive score yet, the percent-of-best and estimate columns stay blank instead of showing nonsense.
- [P2] [DONE, PR 46, live check complete Dec 22] Final scores CSV labels: "pct_of_best_team" is now "game_performance_pct_of_best_team" (with "game_performance_band"); new "peer_missing" column (yes when a student has no peer score yet); "student_sim_score" is now "estimate_performance_80_peer_20" (with "estimate_band"), because it mixes only game performance and peer, not completion or briefs, so it isn't the final grade.
- [P3] [DONE, PR 46, live check complete Dec 22] Wording: Round 4 Learn instructor note no longer says the retention screen "isn't built yet; move retention to Round 6". It now says warranty, support and loyalty aren't in this version yet. Board meeting lesson: both meetings are a 30-minute slot, 15 minutes presenting and 15 minutes of board questions (Victor: keep 15 minutes Q&A). Same changes in Drafts/1_Scenario_Briefing.md and Drafts/2_Learn_Tab_Lessons.md. First-board timing (after R3 or R4) is Victor's call, unchanged.
- [P2] [QUEUED, after the freeze, raises RULES_VERSION] Late capacity expansion: its cost counts against the Financial score spread over 4 rounds, so expansion bought in Round 6 or the Final escapes part of its cost. Proposed: charge whatever is left in the Final. Build when Victor says go.
- [P2] [QUEUED, right after the student pilot, raises RULES_VERSION] Warranty and support. Warranty per product, Standard or Enhanced (about $6 a device, charged at sale; small appeal boost by segment, largest for Older Adults & Caregivers and Businesses & Insurers, near zero for Budget & First-Time Buyers). Support per team, Standard or Enhanced (fixed cost per round plus about $1 per subscriber; subscriber retention 80% to about 88%, small satisfaction nudge, no separate sales boost). Everyone starts on Standard, so earlier rounds and old classes don't change. Reports: warranty cost per device, support line on the P&L, subscriber bridge (start, cancelled, kept, new, end). Calibration test with fixed seeds: Enhanced warranty pays in at least one segment and loses in another; Enhanced support loses money with a small subscriber base. About 2 to 3 days, medium risk.
- [NOTE] Pilot ideas, decide after watching students: a "New this round / Needs review / Saved" panel and an "expected, what happened, what to investigate" header on Results (display only, about a day each). Low-price profitability stays queued (Dec 2 item).
- [P3] [QUEUED, wording fix, build when Victor says go] (Victor, Dec 22, found in the PR 46 live check) Final round Learn lesson says "Each team presents in five minutes: our strategy, our best decision, our worst decision, and what we learned." Students could read that as conflicting with the final board meeting (30-minute slot: 15 minutes presenting, 15 minutes of board questions). Proposed: label it as a short in-class activity, separate from the final board meeting. PR 46 live check Dec 22: export, Round 4 note and board slot length (in Start here > scenario briefing) passed; step 5 (save survives reload) passed later the same day.

## Dec 22: Why premium kept winning (rules 1.2)
Thread: "Find out why premium almost always wins". Report: https://claude.ai/artifact/JYFzcasBDfmECmyLRJQq5L. The scripted low-price test team played badly, so the old "premium wins 93-100%" result overstated premium. Victor said go Dec 22. Budget's usual price, the chip shortage and the tariff stay as they are.

- [P1] [BUILT, merge after the Dec 28 pilot, raises RULES_VERSION to 1.2] A product that gives its buyers more of what they care about can command a higher price (up to 10% above the usual price for the best product). Softened the same day after Victor's question: a basic product no longer gets a lower expected price, because buyers already choose it less for its weaker features. The price ceiling doesn't move.
- [P2] [BUILT, same PR] Everyday Wellness trimmed: about 160,000 buyers a round (was 190,000) and a usual price of $170 (was $179).
- [LATER, after this term, not queued to build] (Victor, Dec 22) Split each buyer group into good, better and best buyers, each with its own expected price and expectations. Tried briefly on a test copy, stopped when Victor chose one price per group. It worked without breaking the balance (Everyday Wellness teams won 14% against 17% to 18%, a high-end product 30% above the usual price 16% against 11%), but profits fell and basic products at the usual price won less (21% against 39% today). It would touch: demand and satisfaction in the engine, the Market potential and Price studies, the free survey, the five-buyer-groups lesson, Results wording (price appeal is one number today), how AI rivals set prices, the pro forma forecast and a full balance retest. Too risky before Jan 11.
- [P2] [BUILT, same PR, Victor said go Dec 22] Budget & First-Time Buyers raised from 275,000 to 350,000 buyers a round. Fitness stays at 125,000 (Victor). Budget teams go from about 10% to 13% wins (fair is 12.5%).
- [P3] [BUILT, same PR, Victor said go Dec 22] Wording: the regions lesson said Asia-Pacific prices are about 15% below North America (the game uses about 23%), now "almost a quarter below". The free survey now says typical prices differ by region.
- [OPEN QUESTION] Businesses & Insurers teams still win less than their fair share (about 6% to 7%; fair is 12.5%). Options for Victor, nothing built.

## Dec 22: Computer teams that respond (rules 1.3)
Thread: "Make computer teams respond to rivals". Victor (Dec 22): "let's make sure that the computer teams do respond accordingly."
- [P1] [BUILT, PR 51, merge after the Dec 28 pilot and after PRs 48, 49 and 50, raises RULES_VERSION to 1.3] When a student team wins buyers from computer teams, one or two of them answer the next round, using only scored results. Low-cost rivals cut their price too, premium rivals hold their price and promote harder, followers go after the team's best customers. Students see what rivals changed on Results ("Rival moves in your markets", no amounts or reasons). The instructor sees who answered and why on the team page (Event response tab). Balance barely moves (npm run response-check).
- [P1] [BUILT, same PR] Wording: one sentence each in the briefing (The competition), the Round 5 lesson and the FAQ says rivals may respond.

## Dec 22: Playtest for the Dec 28 fast-play pilot
Full games (Practice to Final) played through the real screens on main at 7147427, against real Postgres. Thread: "Prepare fast-play Heart Race pilot". Host sheet and player handout: Pilot Dec 28/.
- [P1] [DONE Dec 22, PR 47, live check passed] Number boxes on Decisions: pressing Tab into a filled box and typing adds the new number onto the old one (9,000 then 14000 becomes 900,014,000), because dropping the commas on focus clears the browser's selection. A single click then typing does the same. Affects prices, promotion, goals, forecast and production. Fix: select the number again on focus, so typing replaces it. Tested locally; 88 tests pass. Patch: Heart Race/Pilot_Fixes_Proposed_Dec22.patch.
- [P2] [DONE Dec 22, PR 47, live check passed] "Pause automatic processing" is undone when the instructor closes a round by hand: the class goes back to Running. Fix: only closing Practice in a class that hasn't started turns the clock on. In the same patch, tested locally.
- [P3] [QUEUED, wording] FAQ "What are market events?" still says "(Coming later in the term.)", starts them in Round 3 and mentions a privacy scare. They are built: chip shortage (Round 4), new rival (Round 5), tariff (Round 6).
- [P3] [QUEUED, new feature, after the freeze] Instructor sets the number of computer teams per class. Today the market always fills to 8 firms. Needs a class setting plus wording ("Rank x of 8", the FAQ, the briefing, the Learn lesson). Works today without code: create 4 student teams and leave 2 empty for 4 computer teams (5 with 3 empty for 3). Simulated 40 markets per setup: empty teams give exactly the same results as a true smaller market.
- [P3] [BUILT, PR open, merge after the Dec 28 pilot] (Victor, Dec 22, from the PR 47 live check; said go Dec 22) Class screen: a team that marked itself ready and then changed something shows "Edited since marked ready". The ready mark stays on, by design. "Looks right, keep it" doesn't count as a change; marking ready again clears the note.
- [P3] [BUILT, PR open, merge after the Dec 28 pilot] (Victor, Dec 22, from the PR 47 live check; said go Dec 22) Decisions: the "Carried forward" note, step list, marketing budget figures and over-budget warnings update with each save. Before, they waited for a check every 20 seconds (about 19 seconds late in testing). Display only; saved numbers were always right. Rules stay 1.1.
