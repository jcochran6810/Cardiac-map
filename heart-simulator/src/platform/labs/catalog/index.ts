import type { LabPanelDefinition, LabTestDefinition } from '@/platform/labs/types';
import { LABS_HEMATOLOGY_COAGULATION } from './hematology-coagulation';
import { LABS_CHEMISTRY_GASES } from './chemistry-gases';
import { LABS_ORGAN_PANELS } from './organ-panels';
import { LABS_SPECIAL } from './special';
import { LAB_PANELS } from './panels';

/** The canonical lab catalog: one definition per test, shared by every module */
export const LAB_TESTS: LabTestDefinition[] = [...LABS_HEMATOLOGY_COAGULATION, ...LABS_CHEMISTRY_GASES, ...LABS_ORGAN_PANELS, ...LABS_SPECIAL];
export const LAB_TEST_BY_ID: Record<string, LabTestDefinition> = Object.fromEntries(LAB_TESTS.map((t) => [t.id, t]));
export const LAB_PANEL_BY_ID: Record<string, LabPanelDefinition> = Object.fromEntries(LAB_PANELS.map((p) => [p.id, p]));
export { LAB_PANELS };
