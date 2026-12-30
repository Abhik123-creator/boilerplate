import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  buildQueryString,
  Card,
  EmptyState,
  ErrorState,
  StatusPill,
} from "@boilerplate/ui-common";
import { PdfButton } from "../../../core/components/PdfButton";
import { getTrialBalance, type Range } from "../api";
import { RangeBar } from "../components/RangeBar";
import { ExportButtons } from "../components/ExportButtons";
import { ExportMenu } from "../components/ExportMenu";
import { TrialBalanceTable } from "../components/statements/TrialBalanceTable";
import {
  TrialBalanceOptions,
  type TrialView,
} from "../components/statements/TrialBalanceOptions";
import { useReport } from "../components/statements/useReport";
import { useUrlRange } from "../components/useUrlRange";

/** Opening, period and closing balances per ledger; the totals must agree, and say so when they do not. */
export function TrialBalancePage() {
  const { t } = useTranslation();
  const fromUrl = useUrlRange();
  const [range, setRange] = useState<Range>(fromUrl);
  const [view, setView] = useState<TrialView>({
    costCentreId: "",
    includeZero: false,
    compare: false,
    grouped: false,
  });
  const compared = view.compare && Boolean(range.from && range.to);
  const query = {
    ...range,
    ...(view.costCentreId && { costCentreId: view.costCentreId }),
    ...(view.includeZero && { includeZero: "true" }),
    ...(compared && { compare: "previous-year" }),
  };
  const key = JSON.stringify(query);

  const load = useCallback(
    () => getTrialBalance(JSON.parse(key) as Range),
    [key],
  );
  const { data: tb, error, reload } = useReport(load);
  const moreCount = [
    view.costCentreId,
    view.grouped,
    view.includeZero,
    compared,
  ].filter(Boolean).length;

  return (
    <section
      className="flex flex-col gap-4"
      aria-label={t("accounting.reports.trialBalance")}
    >
      <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
        <RangeBar
          title={t("accounting.reports.trialBalance")}
          onApply={setRange}
          actions={
            <ExportMenu>
              <ExportButtons
                resource="trial-balance"
                query={query}
                formats={["csv", "xlsx"]}
              />
              <PdfButton
                path={`/accounting/reports/trial-balance/pdf${buildQueryString(query)}`}
              />
            </ExportMenu>
          }
          more={
            <TrialBalanceOptions
              view={view}
              bounded={Boolean(range.from && range.to)}
              onChange={setView}
            />
          }
          moreCount={moreCount}
        />
      </div>
      {error && <ErrorState title={error} onRetry={() => void reload()} />}
      {tb?.mayNotBalance && (
        <p className="text-sm">{t("accounting.columns.mayNotBalance")}</p>
      )}
      {tb && !tb.balanced && !tb.mayNotBalance && (
        <div>
          <StatusPill
            label={t("accounting.reports.notBalanced")}
            tone="danger"
          />
        </div>
      )}
      <Card>
        {tb && tb.rows.length === 0 && (
          <EmptyState title={t("accounting.reports.empty")} />
        )}
        {tb && tb.rows.length > 0 && (
          <TrialBalanceTable
            tb={tb}
            range={range}
            compared={compared}
            grouped={view.grouped}
          />
        )}
      </Card>
    </section>
  );
}
