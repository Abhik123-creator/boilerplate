import { useCallback, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  EmptyState,
  ErrorState,
  SearchableSelect,
  useServerTable,
} from "@boilerplate/ui-common";
import {
  listBookLedgers,
  listLedgerOptions,
  type LedgerFilters,
  type Range,
} from "../api";
import { LedgerMoreFilters, LedgerSearch } from "../components/LedgerFilterBar";
import { LedgerLinesTable } from "../components/LedgerLinesTable";
import { RangeBar } from "../components/RangeBar";
import { ExportButtons } from "../components/ExportButtons";
import { ExportMenu } from "../components/ExportMenu";
import { DailyClosing } from "../components/DailyClosing";
import { useLoad } from "../hooks";
import { useUrlRange } from "../components/useUrlRange";
import { useLedgerReport } from "../components/useLedgerReport";

/** One ledger's lines with a running balance; opening and closing balances cover the whole range. */
export function LedgerReportPage({ book }: { book?: "cash" | "bank" }) {
  const { t } = useTranslation();
  const table = useServerTable(100);
  const loadLedgers = useCallback(
    () => (book ? listBookLedgers(book) : listLedgerOptions()),
    [book],
  );
  const ledgers = useLoad(loadLedgers);
  const [query] = useSearchParams();
  const [ledgerId, setLedgerId] = useState(query.get("ledgerId") ?? "");
  const [range, setRange] = useState<Range>(useUrlRange());
  // Set by a statement filtered to one cost centre; changing the filters here drops it.
  const [costCentreId, setCostCentreId] = useState(
    query.get("costCentreId") ?? undefined,
  );
  // A book with one ledger opens on it.
  const only = ledgers.data?.rows.length === 1 ? ledgers.data.rows[0].id : "";
  if (book && only && !ledgerId) setLedgerId(only);
  const { page, pageSize, setPage } = table;
  const [filters, setFilters] = useState<LedgerFilters>({});
  const { report, setReport, error, load } = useLedgerReport(
    ledgerId,
    { ...range, ...filters, ...(costCentreId && { costCentreId }) },
    page,
    pageSize,
  );

  const currency = report?.currency ?? "INR";
  const ledger = ledgers.data?.rows.find((l) => l.id === ledgerId);
  const pageName = t(
    book ? `accounting.tabs.${book}-book` : "accounting.reports.ledgerReport",
  );
  const moreCount = [filters.kind, filters.side, filters.reversed].filter(Boolean).length;
  const changeFilters = (next: LedgerFilters) => {
    setPage(0);
    setFilters(next);
  };
  const options = [
    { label: t("accounting.reports.pickLedger"), value: "" },
    ...(ledgers.data?.rows ?? []).map((l) => ({
      label: `${l.code} ${l.name}`,
      value: l.id,
    })),
  ];
  return (
    <section
      className="boilerplate-view-container"
      aria-label={pageName}
    >
      <div className="ui-page-body">
        <RangeBar
          title={ledger ? `${ledger.name} (${ledger.code})` : pageName}
          onApply={(r) => {
            setPage(0);
            setCostCentreId(undefined);
            setRange(r);
          }}
          actions={
            ledgerId && (
              <ExportMenu>
                <ExportButtons
                  resource="ledger"
                  query={{ ...range, ...filters, costCentreId, ledgerId }}
                />
              </ExportMenu>
            )
          }
          search={
            ledgerId && <LedgerSearch value={filters} onChange={changeFilters} />
          }
          more={
            ledgerId && (
              <LedgerMoreFilters value={filters} onChange={changeFilters} />
            )
          }
          moreCount={moreCount}
        >
          <SearchableSelect
            className="min-w-60!"
            label={t("accounting.reports.ledger")}
            value={ledgerId}
            options={options}
            searchPlaceholder={t("accounting.documents.search")}
            onValueChange={(id) => {
              setPage(0);
              setReport(null);
              setLedgerId(id);
            }}
          />
        </RangeBar>
        {error && <ErrorState title={error} onRetry={() => void load()} />}
        {!ledgerId && !error && (
          <EmptyState title={t("accounting.reports.pickLedger")} />
        )}
        {book && ledgerId && range.from && range.to && (
          <DailyClosing ledgerId={ledgerId} from={range.from} to={range.to} branchId={range.branchId} currency={currency} />
        )}
        {report && (
          <LedgerLinesTable
            report={report}
            currency={currency}
            table={table}
            filtered={moreCount > 0 || Boolean(filters.find)}
            bounded={Boolean(range.from || range.to || range.branchId || costCentreId)}
          />
        )}
      </div>
    </section>
  );
}
