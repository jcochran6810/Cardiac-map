import type { Article } from '@/platform/content/types';
import { RESP_ANATOMY } from './anatomy';
import { RESP_PHYSIOLOGY } from './physiology';
import { RESP_FINDINGS } from './findings';
import { RESP_CONDITIONS_A } from './conditions-a';
import { RESP_CONDITIONS_B } from './conditions-b';
import { RESP_PROCEDURES } from './procedures';
import { RESP_DEVICES_DRUGS } from './devices-drugs';

/** Every article of the respiratory module (its own chunk, loaded when the module or a link needs it) */
export const RESPIRATORY_ARTICLES: Article[] = [
  ...RESP_ANATOMY, ...RESP_PHYSIOLOGY, ...RESP_FINDINGS, ...RESP_CONDITIONS_A, ...RESP_CONDITIONS_B, ...RESP_PROCEDURES, ...RESP_DEVICES_DRUGS,
];
