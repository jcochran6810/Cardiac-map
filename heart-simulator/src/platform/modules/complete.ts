import type { SystemId } from '@/platform/registry/types';

/**
 * Modules whose planned content is all written. The tests hold these to the full standard: every planned page,
 * course and case exists, the content floors are met and every link lands. A module still being written is checked
 * for validity only, and links into it are tolerated until it is listed here.
 */
export const COMPLETE_MODULES: SystemId[] = ['nervous', 'renal', 'digestive', 'muscular', 'skeletal', 'integumentary', 'endocrine', 'lymphatic-immune', 'reproductive', 'hematology-labs'];
