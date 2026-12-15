/**
 * Recognition & regulatory approvals.
 * Add an entry ONLY after SRU confirms it is valid and states which programmes it covers.
 * Approvals are never presented as applying institution-wide unless `scope` says so.
 * While this list is empty the "Recognition" strip is not rendered.
 */
export interface Recognition {
  name: string;
  /** e.g. "B.Pharm, D.Pharm" – the programmes the approval actually covers */
  scope: string;
  note?: string;
}
export const recognitions: Recognition[] = [];
