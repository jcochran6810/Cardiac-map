import type { SystemId } from '@/platform/registry/types';

export interface SexLink { id: string; label: string }
export interface SexDifference {
  /** one or two plain sentences: what differs */
  note: string;
  female?: SexLink[];
  male?: SexLink[];
  /** pages that cover both */
  both?: SexLink[];
}

/**
 * There is one body, not a male / female switch. Where a system differs between the sexes, the atlas says so when
 * that system is picked and links to the pages for each. Every id must be a page in the knowledge graph (tested).
 */
export const SEX_DIFFERENCES: Partial<Record<SystemId, SexDifference>> = {
  reproductive: {
    note: 'The reproductive organs are different in females and males. The 3D model shows the male organs only.',
    female: [
      { id: 'anat.ovaries', label: 'Ovaries' }, { id: 'anat.uterine-tubes', label: 'Uterine tubes' }, { id: 'anat.uterus', label: 'Uterus' },
      { id: 'anat.cervix', label: 'Cervix' }, { id: 'anat.vagina-and-vulva', label: 'Vagina and vulva' }, { id: 'phys.menstrual-cycle', label: 'Menstrual cycle' },
    ],
    male: [
      { id: 'anat.testes', label: 'Testes and epididymis' }, { id: 'anat.scrotum-and-spermatic-cord', label: 'Scrotum and spermatic cord' },
      { id: 'anat.prostate', label: 'Prostate and seminal vesicles' }, { id: 'anat.penis', label: 'Penis' }, { id: 'phys.spermatogenesis', label: 'Spermatogenesis' },
    ],
    both: [{ id: 'phys.hpg-axis', label: 'Hypothalamic–pituitary–gonadal axis' }, { id: 'phys.sex-hormones', label: 'Sex hormones' }],
  },
  endocrine: {
    note: 'The gonads are endocrine glands too: the ovaries make mostly estrogen and progesterone, the testes mostly testosterone.',
    female: [{ id: 'anat.ovaries', label: 'Ovaries' }, { id: 'phys.menstrual-cycle', label: 'Menstrual cycle' }],
    male: [{ id: 'anat.testes', label: 'Testes' }],
    both: [{ id: 'phys.hpg-axis', label: 'Hypothalamic–pituitary–gonadal axis' }, { id: 'phys.puberty-and-menopause', label: 'Puberty and menopause' }],
  },
  integumentary: {
    note: 'Breast tissue grows at puberty in females and can make milk; males keep a small amount. The model shows no breast.',
    female: [{ id: 'phys.lactation', label: 'Lactation' }],
    both: [{ id: 'anat.breast', label: 'Breast' }],
  },
  skeletal: {
    note: 'The female pelvis is usually wider and shallower, with a rounder inlet and a wider angle under the pubic bones, which leaves room for childbirth.',
    both: [{ id: 'anat.pelvis', label: 'Bony pelvis' }],
  },
  muscular: {
    note: 'The pelvic floor surrounds the urethra and anus in both sexes, and the vagina in females, where childbirth can weaken it.',
    both: [{ id: 'anat.pelvic-floor', label: 'Pelvic floor' }],
  },
  renal: {
    note: 'The female urethra is short (about 4 cm), which is one reason bladder infections are more common in women. The male urethra is about 20 cm and runs through the prostate.',
    male: [{ id: 'anat.prostate', label: 'Prostate' }],
    both: [{ id: 'anat.urethra', label: 'Urethra' }],
  },
  'hematology-labs': {
    note: 'Some reference intervals differ by sex: hemoglobin and ferritin run lower in females, and creatinine runs lower on average with less muscle mass.',
    both: [
      { id: 'lab.hemoglobin', label: 'Hemoglobin' }, { id: 'lab.ferritin', label: 'Ferritin' }, { id: 'lab.creatinine', label: 'Creatinine' },
      { id: 'phys.reference-intervals', label: 'Reference intervals' },
    ],
  },
};
