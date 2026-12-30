import { useTranslation } from "react-i18next";
import { AdvancedDataTable, type useServerTable } from "@boilerplate/ui-common";
import type { LedgerLine, LedgerReport } from "../api";
import { ledgerColumns } from "./ledgerColumns";
import { LedgerTotals } from "./LedgerTotals";

type Props = {
  report: LedgerReport;
  currency: string;
  table: ReturnType<typeof useServerTable>;
  /** The lines are narrowed by a search or filter. */
  filtered: boolean;
  /** Only part of the ledger's life is asked for, by date, branch or cost centre. */
  bounded: boolean;
};

/** A ledger's figures and its lines with a running balance. */
export function LedgerLinesTable({
  report,
  currency,
  table,
  filtered,
  bounded,
}: Props) {
  const { t } = useTranslation();
  const whenWhole = bounded ? "reports.empty" : "ledgerFilters.noVouchers";
  return (
    <>
      <LedgerTotals report={report} currency={currency} filtered={filtered} />
      {/* Wide enough that no amount is cut off; a narrow screen scrolls the table sideways. */}
      <div className="[&_.advanced-table]:min-w-[1080px]!">
        <AdvancedDataTable<LedgerLine>
          data={report.rows}
          columns={ledgerColumns(t, currency)}
          rowKey={(r) => `${r.voucherId}-${r.lineNo}`}
          emptyMessage={t(
            `accounting.${filtered ? "ledgerFilters.noMatch" : whenWhole}`,
          )}
          enableToolbar={false}
          pagination={{
            page: table.page,
            pageSize: table.pageSize,
            total: report.total,
            onPageChange: table.setPage,
            onPageSizeChange: table.setPageSize,
          }}
        />
      </div>
    </>
  );
}
