// Kept apart from debrief.ts so the browser bundle doesn't pull in the hidden market numbers.

/** Discussion questions for each debrief slide. Questions only: they never point to an answer. */
export const DEBRIEF_QUESTIONS: Record<string, string[]> = {
  "share-budget": ["In which regions does the leader of this segment win? Is it the same firm everywhere?", "Where did a firm with a small total share still lead one region? What does that say about targeting?"],
  "share-wellness": ["In which regions does the leader of this segment win? Is it the same firm everywhere?", "Where did a firm with a small total share still lead one region? What does that say about targeting?"],
  "share-older": ["In which regions does the leader of this segment win? Is it the same firm everywhere?", "Where did a firm with a small total share still lead one region? What does that say about targeting?"],
  "share-fitness": ["In which regions does the leader of this segment win? Is it the same firm everywhere?", "Where did a firm with a small total share still lead one region? What does that say about targeting?"],
  "share-business": ["In which regions does the leader of this segment win? Is it the same firm everywhere?", "Where did a firm with a small total share still lead one region? What does that say about targeting?"],
  scorecard: [
    "Which scored area separates the top firms from the rest this round?",
    "Is your team strongest in the area it planned to be strong in?",
  ],
  financials: [
    "Which firms sold the most units, and which made the most profit? Are they the same firms?",
    "What could explain a firm with high revenue but a low margin?",
  ],
  leaderboard: [
    "Which part of the scorecard moved your total the most this round? Did you expect that?",
    "What did the firms that moved up do differently from last round?",
  ],
  segments: [
    "Which segment did your team set out to win? Did the buyers there choose you?",
    "Where buyers wanted your product but bought someone else's, what got in the way: stock, stores, awareness or price?",
  ],
  launch: [
    "Where does your team's launch look most different from this rival's? What did your team know when it chose?",
    "Which of these choices could your team have checked with research before the deadline?",
  ],
  pushPull: [
    "How did your team split promotion between buyers (pull) and channel partners (push)? Why that split?",
    "What do partners need from a brand before they push it to shoppers?",
  ],
  supply: [
    "How did your team build its sales forecast? What would you change about the method?",
    "What did running out of stock, or holding extra stock, cost you this round?",
  ],
  goals: [
    "Which goal was furthest from the actual result? Was the goal off, or the plan?",
  ],
  season: [
    "What has your strategy been so far, in one sentence? Has it changed, and why?",
    "Which round taught your team the most?",
    "What will you tell the Vibe Electronics board you're going to do next?",
  ],
};
