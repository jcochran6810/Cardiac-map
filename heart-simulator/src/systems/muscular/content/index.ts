import type { Article } from '@/platform/content/types';
import { PART as anatomy } from './anatomy';
import { PART as physiology } from './physiology';
import { PART as findings } from './findings';
import { PART as conditionsA } from './conditions-a';
import { PART as conditionsB } from './conditions-b';
import { PART as procedures } from './procedures';
import { PART as drugs } from './drugs';

/** Every article of this module (its own chunk) */
export const ARTICLES: Article[] = [...anatomy, ...physiology, ...findings, ...conditionsA, ...conditionsB, ...procedures, ...drugs];
