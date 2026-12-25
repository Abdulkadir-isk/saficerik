import routinePlansRaw from "@/data/routine-plans.json";

export interface DayNightPlan {
  strategy: string;
  morning: string;
  evening: string;
}

export const PAIR_DAY_NIGHT_PLANS = routinePlansRaw as Record<
  string,
  DayNightPlan
>;
