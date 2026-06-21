export const SPECIALTY_TAGS = [
  "fade",
  "beard",
  "kidsCut",
  "turkishShave",
  "hairColoring",
  "mustache",
  "hairWash",
  "hotTowel",
] as const;

export type SpecialtyTag = (typeof SPECIALTY_TAGS)[number];
