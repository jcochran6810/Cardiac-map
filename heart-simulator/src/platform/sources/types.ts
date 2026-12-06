/**
 * A source record (spec §5 SourceRecord, §10 evidence workflow). Only real, resolvable documents are listed.
 * `checked` says how far the record itself was verified — it never claims that the content citing it was reviewed
 * against it line by line (that is the clinical reviewer's job, tracked per content item in `review`).
 */
export interface SourceRecord {
  /** 'src.<slug>' */
  id: string;
  title: string;
  /** authors or issuing organisation */
  by: string;
  /** journal / publisher and year, or edition */
  where: string;
  year: number;
  url?: string;
  doi?: string;
  pmid?: string;
  kind: 'guideline' | 'consensus' | 'textbook' | 'review' | 'primary study' | 'regulatory label' | 'reference dataset';
  /** population and region the source speaks for */
  applies: string;
  license?: string;
  /**
   * 'citation-verified': the citation was looked up (PubMed / publisher record) on `accessed`.
   * 'listed': a well-known document recorded from memory; not looked up in this environment yet.
   */
  checked: 'citation-verified' | 'listed';
  accessed?: string;
}
