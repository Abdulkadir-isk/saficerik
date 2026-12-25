import benefitSlugsRaw from "@/data/dictionary-benefit-slugs.json";

export const ACNE_PORE_SLUGS: ReadonlySet<string> = new Set(
  benefitSlugsRaw.acnePore
);
export const HYDRATION_BARRIER_SLUGS: ReadonlySet<string> = new Set(
  benefitSlugsRaw.hydrationBarrier
);
export const BRIGHTENING_SLUGS: ReadonlySet<string> = new Set(
  benefitSlugsRaw.brightening
);
export const ANTI_AGING_SLUGS: ReadonlySet<string> = new Set(
  benefitSlugsRaw.antiAging
);
