export type EnergyMode = "full" | "low";

export type DimensionKey = "income" | "workflow" | "content" | "explore";

export interface Profile {
  nickname: string;
  handle: string;
  role: string;
  tagline: string;
  goalScore: number;
}

export interface Milestone {
  id: string;
  title: string;
  done: boolean;
}

export interface DimensionConfig {
  key: DimensionKey;
  name: string;
  subtitle: string;
  color: string;
  bgSoft: string;
  borderSoft: string;
  score: number;
  entriesCount: number;
  lastUpdated: string;
  milestones: Milestone[];
}

export interface LedgerEntry {
  id: string;
  dimension: DimensionKey;
  title: string;
  points: number;
  createdAt: string;
}

export interface SubtractionGoal {
  id: string;
  title: string;
  tag: string;
  doneToday: boolean;
  inTop5: boolean;
}

export interface LowEnergyAction {
  id: string;
  title: string;
  minutes: number;
  dimension: DimensionKey;
  points: number;
}

export interface ManualSection {
  id: string;
  title: string;
  content: string;
}

export interface WorkbenchState {
  schemaVersion: 1;
  energyMode: EnergyMode;
  profile: Profile;
  dimensions: Record<DimensionKey, DimensionConfig>;
  ledger: LedgerEntry[];
  goals: SubtractionGoal[];
  lowEnergyActions: LowEnergyAction[];
  manualSections: ManualSection[];
}
