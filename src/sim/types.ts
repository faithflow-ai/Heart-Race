import type {
  AiStyle,
  ChannelId,
  ClaimId,
  EntryModeId,
  MediaId,
  RegionId,
  ScoreKey,
  SegmentId,
  SensorId,
  StudyId,
  ToneId,
} from "./config";

export type Tier = "good" | "better" | "best";

/** A product brief. Components lock once engineering accepts it (commission). */
export interface ProductSpec {
  id: string;
  name: string;
  tier: Tier;
  targetSegment: SegmentId;
  chip: "basic" | "mid" | "advanced";
  form: "band" | "ring" | "watch";
  battery: "d2" | "d7" | "d14";
  display: "none" | "basic" | "color";
  material: "plastic" | "aluminum" | "titanium";
  water: "splash" | "swim";
  privacy: "standard" | "medical";
  sensors: SensorId[];
  /** Monthly premium app plan price; 0 = no subscription. */
  subscriptionPrice: number;
  /** Ad claims featured, in priority order (max 3). Can change every round. */
  claims: ClaimId[];
  /** true = the brief was sent to engineering and a quote came back (components frozen until "Revise brief"). */
  briefSent: boolean;
  /** true = the team accepted engineering's quote this round (fee charged and design locked at the deadline). */
  commission: boolean;
  /** true = stop selling this product. */
  retire: boolean;
  /** The product's ad campaign. Can change every round; carries forward if not edited. */
  campaign: Campaign;
}

export interface Campaign {
  /** The single main message (the instructor reads it; the sim doesn't score the wording). */
  message: string;
  tone: ToneId | "";
  /** The segment the campaign speaks to. */
  segment: SegmentId | "";
}

export interface RegionDecision {
  enter: boolean;
  /** Exit a region already entered (one-time fee; ends its overhead). Missing in older decisions. */
  exit?: boolean;
  entryMode: EntryModeId;
  channels: ChannelId[];
}

export interface ProductRegionPlan {
  price: number;
  /** Units to produce this round for this region. */
  production: number;
  /** Units the team expects to sell. */
  forecast: number;
  /** Promotion dollars by medium for this product in this region. */
  media: Record<MediaId, number>;
  /** Total promotion for this product in this region (the sum of media; kept in step automatically). */
  promotion: number;
}

export interface FirmDecision {
  strategy: {
    companyName: string;
    mission: string;
    positioning: string;
    norms: string;
    posture: "differentiate" | "cost" | "niche" | "follow" | "";
    targetSegments: SegmentId[];
    targetRegions: RegionId[];
    /** Target cells (segment_region keys, Nov 29 2026). When set, these are what the Market, Customer and Channel scores count,
     *  and targetSegments / targetRegions are kept equal to the segments and regions they cover. Missing in older decisions. */
    targetCells?: string[];
    /** Positioning map the team drew (Nov 2026). Missing in older decisions. */
    positionMap?: import("./perception").PositionMap;
    /** Team color picked in Practice (hex from TEAM_COLORS). Missing in older decisions. */
    teamColor?: string;
  };
  goals: {
    /** Share of all target segments together, percent (older decisions only; now set per segment). */
    share: number | null;
    /** Share goal for each target segment, percent. Each segment goal counts equally in goal accuracy. */
    segmentShare: Partial<Record<SegmentId, number | null>>;
    /** Share goal for each target cell (segment_region key), percent. Replaces segmentShare once a team ticks cells. */
    cellShare?: Record<string, number | null>;
    revenue: number | null;
    /** Operating margin, percent. */
    margin: number | null;
    /** Average awareness in target segments, percent. */
    awareness: number | null;
    /** Satisfaction, percent. */
    satisfaction: number | null;
  };
  /** Studies bought this round. Purchases cannot be undone. */
  research: StudyId[];
  products: ProductSpec[];
  regions: Record<RegionId, RegionDecision>;
  plan: Record<string, Record<RegionId, ProductRegionPlan>>;
  /** Legacy (before Nov 2026): one percent split across media for the whole team. Old decisions are converted to dollars per medium. */
  mediaMix?: Record<MediaId, number>;
  /** Units of per-round capacity to add (online next round). */
  capacityExpansion: number;
  /** Round reflection (written, graded by the instructor). */
  reflection: string;
  /** The team says it's done for this round (doesn't lock anything; shown to the instructor). */
  ready: boolean;
  /** Computer teams only: how this decision answers a student team's move (rules 1.3+). Never sent to students. */
  answer?: RivalAnswer;
  /** Computer teams only: prices lowered to match a student team, keyed product|region, until that team's price goes back up. */
  matched?: Record<string, MatchedPrice>;
}

/** A student team that won buyers from computer teams in one segment and region (see responses.ts). */
export interface Challenge {
  firmId: string;
  productId: string;
  segment: SegmentId;
  region: RegionId;
  /** What the student team visibly changed there. "growth" = none of the others. */
  cause: "price" | "promotion" | "entry" | "growth";
  price: number;
  priceBefore: number | null;
  /** Share of the buyers there that the student team gained (0 to 1). */
  gain: number;
  /** Computer teams that lost share there (0 to 1). */
  lost: { firmId: string; points: number }[];
}

export interface RivalAnswer {
  /** price = cut its own price too; promotion = defend its own customers with promotion; attack = promote to the team's best customers. */
  kind: "price" | "promotion" | "attack";
  /** The student team being answered. */
  firmId: string;
  cause: Challenge["cause"];
  segment: SegmentId;
  region: RegionId;
  /** The computer team's product used for the answer. */
  productId: string;
  /** Price answers: the student team's new price, and how far it cut (0 to 1). */
  theirPrice?: number;
  theirCut?: number;
}

export interface MatchedPrice {
  /** The student team whose price was matched, and its price then. */
  firmId: string;
  segment: SegmentId;
  theirPrice: number;
  /** The computer team's price before the match. */
  usual: number;
}

export interface FirmMeta {
  id: string;
  name: string;
  isAi: boolean;
  aiLevel: number;
  aiStyle: AiStyle;
  slot: number;
  /** Optional fixed target segments (used by the showcase class so teams match their positioning). */
  targets?: SegmentId[];
}

export interface InventoryLot {
  units: number;
  age: number;
  /** What each unit cost to make (missing in older states: today's unit cost is used). */
  cost?: number;
}

export interface ProductState {
  spec: ProductSpec;
  briefedRound: number;
  launchRound: number;
  retired: boolean;
  devFee: number;
  /** Starting unit cost from the quote. */
  quotedUnitCost: number;
  cumUnits: number;
  subscribers: number;
}

export interface FirmState {
  capital: number;
  marketingPot: number;
  lastTopUp: number;
  /** Last round's revenue without clearance sales of old stock: sets the marketing top-up and spending limit. */
  lastRevenue: number;
  /** HQ emergency loan outstanding (missing in older states = 0). */
  loan?: number;
  /** Capacity expansion still being amortized for scoring: amount and rounds of charge left. */
  expansionAmort?: { amount: number; roundsLeft: number }[];
  capacity: number;
  pendingCapacity: number;
  products: Record<string, ProductState>;
  regions: Partial<Record<RegionId, EntryModeId>>;
  channelsOpen: Partial<Record<RegionId, ChannelId[]>>;
  /** awareness[productId][region][segment] 0..1 */
  awareness: Record<string, Partial<Record<RegionId, Partial<Record<SegmentId, number>>>>>;
  /** Awareness this round including in-store push from trade promotion: [productId][region][segment] 0..1. Reset each round. */
  shelfAwareness?: Record<string, Partial<Record<RegionId, Partial<Record<SegmentId, number>>>>>;
  satisfaction: Record<string, number>;
  inventory: Record<string, Partial<Record<RegionId, InventoryLot[]>>>;
  /** Cumulative units through each channel in each region (earns leverage). */
  channelUnits: Partial<Record<RegionId, Partial<Record<ChannelId, number>>>>;
  /** Last decision used (for carry-forward and AI adaptation). */
  lastDecision: FirmDecision | null;
}

export interface GameState {
  round: number;
  firms: Record<string, FirmState>;
  /** Market event details fixed when they first happen (missing in older states). */
  events?: { rival?: import("./events").RivalVariant; chipStart?: number; chipAlloc?: Record<string, number> };
}

/** One row of the share model: a product in a segment in a region. */
export interface ShareRow {
  productId: string;
  segment: SegmentId;
  region: RegionId;
  fit: number;
  priceFactor: number;
  awareness: number;
  availability: number;
  claimFactor: number;
  satisfactionFactor: number;
  /** Share of its appeal the team keeps while computer teams answer it here (1 or missing = nobody does). Rules 1.3+. */
  rivalFactor?: number;
  attractiveness: number;
  demandUnits: number;
  units: number;
  /** Share of all units sold in this segment and region. */
  share: number;
  price: number;
}

export interface PnL {
  grossSales: number;
  partnerMargin: number;
  fulfillment: number;
  revenue: number; // net of partner margin and fulfillment, plus subscriptions and clearance
  subscriptionRevenue: number;
  clearanceRevenue: number;
  /** Cost of goods sold: what the units sold or cleared this round cost to make, plus app service costs. */
  cogs: number;
  /** What making this round's units cost, paid from company capital now. Unsold units are kept as inventory, not counted in profit (missing in older results). */
  production?: number;
  overtimePremium: number;
  holding: number;
  capacityFixed: number;
  promotion: number;
  research: number;
  devFees: number;
  entryFees: number;
  channelSetup: number;
  expansion: number;
  /** One-time fees for leaving regions (missing in older results). */
  exitFees?: number;
  /** Final round only: loss on stock cleared at the end of the game (cost minus what clearance brought back). Already inside
   *  clearanceRevenue and cogs; shown as its own line. Missing in older results. */
  endOfGameClearance?: number;
  /** Interest on the HQ emergency loan (missing in older results). */
  interest?: number;
  overhead: number;
  operatingProfit: number;
  /** Profit used for the Financial score: before one-time costs, with expansion spread over 4 rounds (missing in older results). */
  scoredProfit?: number;
  /** This round's share of capacity expansion spending (for scoredProfit). */
  expansionAmortized?: number;
}

export interface ScoreBreakdown {
  raw: Record<ScoreKey, number>;
  /** Share of units sold in each target segment (0 to 1). */
  segShare?: Partial<Record<SegmentId, number>>;
  /** Share of units sold in each target cell (segment_region key, 0 to 1). */
  cellShare?: Record<string, number>;
  /** Buyer-weighted share in the target cells, before the reach factor (0 to 1). Rules 1.1+. */
  targetShare?: number;
  /** Market reach factor: (buyers in the target cells / all buyers) ^ MARKET_REACH_POWER. Rules 1.1+. */
  reach?: number;
  /** Share of all buyers that sit in the target cells (0 to 1). Rules 1.1+. */
  reachBuyers?: number;
  /** The scorecard weights this round was scored with. Rules 1.1+. */
  weights?: Record<ScoreKey, number>;
  points: Record<ScoreKey, number>;
  total: number;
  rank: number;
}

export interface FirmReport {
  firmId: string;
  carriedForward: boolean;
  pnl: PnL;
  byProduct: Record<string, { name: string; units: number; revenue: number; unitCost: number; satisfaction: number }>;
  byRegion: Partial<Record<RegionId, { units: number; revenue: number }>>;
  byChannel: Partial<Record<ChannelId, { units: number; revenue: number; margin: number }>>;
  rows: ShareRow[];
  /** Units per product per region: forecast, produced, demand, sold, lost, left over. */
  supply: { productId: string; region: RegionId; forecast: number; produced: number; demand: number; sold: number; lost: number; endInventory: number; /** Buyers who came over when rivals ran out of stock (included in demand and sold; missing in older results). */ fromRivals?: number; /** Final round only: unsold units cleared at a discount at the end of the game (endInventory is then 0; missing in older results). */ clearedAtEnd?: number }[];
  goals: { key: string; label: string; goal: number | null; actual: number }[];
  forecastAccuracy: number;
  budget: { start: number; release: number; earned: number; spent: number; end: number };
  capital: { start: number; end: number; borrowed?: number; repaid?: number; loan?: number; /** Unsold units at what they cost to make (missing in older results). */ inventory?: number };
  /** Promotion + research limit this round (missing in older results). */
  spendLimit?: number;
  capacity: { capacity: number; used: number; overtime: number; nextRound: number };
  concerns: { title: string; detail: string; fix: string }[];
  /** What promotion bought, by product and region. */
  promo?: PromoResult[];
  drivers: { productId: string; segment: SegmentId; shareNow: number; sharePrev: number; factors: { name: string; change: number }[] }[];
  notes: string[];
}

export interface RoundResult {
  round: number;
  /** Rules version the round was processed with (missing in results from before Nov 30 2026). */
  rulesVersion?: string;
  /** Creative quality effect each team had this round (stored so a rerun uses the same; missing in older results). */
  creativeBoost?: Record<string, number>;
  state: GameState;
  reports: Record<string, FirmReport>;
  scores: Record<string, ScoreBreakdown>;
  market: {
    demand: Record<SegmentId, Record<RegionId, number>>;
    unitsByFirmSegment: Record<string, Partial<Record<SegmentId, number>>>;
    pricesByFirm: Record<string, { productId: string; name: string; tier: Tier; region: RegionId; price: number }[]>;
    /** Market event: the outside rival's units in its segment (missing when it isn't in the market). */
    /** The market-event entrant. byRegion: units sold per region (results from Nov 29 2026 on). */
    rival?: { name: string; segment: SegmentId; units: number; demand: number; byRegion?: Partial<Record<RegionId, number>> };
    /** Student teams that took buyers from computer teams this round; computer teams answer next round (rules 1.3+). Never sent to students. */
    challenges?: Challenge[];
  };
  /** Decisions as used (after carry-forward), for audit and rerun. */
  decisions: Record<string, FirmDecision>;
}

/** Promotion results for one product in one region. */
export interface PromoResult {
  productId: string;
  region: RegionId;
  /** Dollars actually spent by medium (after any over-budget scaling). */
  spend: Record<MediaId, number>;
  /** Awareness by segment (0..1) before and after this round's ads, and each ad medium's share of the gain. */
  segments: Partial<Record<SegmentId, { before: number; after: number; gain: number; byMedium: Record<"digital" | "search" | "traditional", number>; campaign: number }>>;
  /** Trade promotion: in-store push (0..1) and stocking reach without and with trade promotion, by partner channel. */
  channels: Partial<Record<ChannelId, { push: number; reachBase: number; reachNow: number }>>;
  campaignSegment: SegmentId | "";
}
