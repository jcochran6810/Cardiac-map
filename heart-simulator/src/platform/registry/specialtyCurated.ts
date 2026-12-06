/**
 * The pages each specialty pathway gathers from the body-system modules, in learning order: foundations first, then
 * findings, conditions, procedures, drugs and tools. Canonical ids only: a pathway links to pages, it never copies
 * them. Keyed by the specialty slug of specialties.ts; these are added to any ids listed there.
 */
export const SPECIALTY_CURATED: Record<string, string[]> = {};
