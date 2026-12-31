import { fail, ok, type Result } from "../shared/result";

/** O que o leitor pode apontar: uma kata (inteira ou um movimento) ou uma técnica. */
export const REPORTABLE_TYPES = ["kata", "technique"] as const;
export type ReportableType = (typeof REPORTABLE_TYPES)[number];
export const isReportableType = (value: string): value is ReportableType => (REPORTABLE_TYPES as readonly string[]).includes(value);

export const REPORT_STATUSES = ["open", "fixed", "dismissed"] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

/** Aviso de erro mandado por um leitor, com ou sem conta. */
export interface ErrorReport {
  readonly id: string;
  readonly contentType: ReportableType;
  readonly contentSlug: string;
  /** Título no momento do aviso. */
  readonly contentTitle: string;
  /** Número do movimento; nulo quando o aviso é sobre a página toda. */
  readonly movement: number | null;
  readonly text: string;
  readonly reporterName: string | null;
  readonly at: Date;
  readonly status: ReportStatus;
  readonly resolvedBy: string | null;
  readonly resolvedAt: Date | null;
}

export const MIN_REPORT_LENGTH = 10;
export const MAX_REPORT_LENGTH = 1000;
export const MAX_REPORTER_NAME_LENGTH = 80;

export function createReport(
  target: Pick<ErrorReport, "contentType" | "contentSlug" | "contentTitle" | "movement"> & { readonly movements: readonly number[] },
  input: { readonly id: string; readonly text: string; readonly reporterName: string | null; readonly at: Date },
): Result<ErrorReport> {
  const { movements, ...content } = target;
  const text = input.text.trim();
  const reporterName = input.reporterName?.trim() || null;
  if (content.movement !== null && !movements.includes(content.movement)) return fail("Este movimento não existe na sequência.");
  if (text.length < MIN_REPORT_LENGTH) return fail("Conte um pouco mais: o que está errado e como deveria ser.");
  if (text.length > MAX_REPORT_LENGTH) return fail(`O aviso pode ter até ${MAX_REPORT_LENGTH} caracteres.`);
  if (reporterName && reporterName.length > MAX_REPORTER_NAME_LENGTH) return fail("O nome é longo demais.");
  return ok({ ...content, id: input.id, text, reporterName, at: input.at, status: "open", resolvedBy: null, resolvedAt: null });
}

export function resolveReport(report: ErrorReport, status: Exclude<ReportStatus, "open">, by: string, at: Date): Result<ErrorReport> {
  if (report.status !== "open") return fail("Este aviso já foi resolvido.");
  return ok({ ...report, status, resolvedBy: by, resolvedAt: at });
}
