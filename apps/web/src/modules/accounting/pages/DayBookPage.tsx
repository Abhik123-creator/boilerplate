import { dayBookColumns } from "../components/reports/dayBookColumns";
import {
  DayBookColumnsMenu,
  DayBookGroupSelect,
  DayBookGroups,
} from "../components/reports/DayBookView";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import {
  AdvancedDataTable,
  ErrorState,
  MoneyDisplay,
  useAsyncData,
  useServerTable,
} from "@boilerplate/ui-common";
import { getDayBook, type DayBookRow, type Range } from "../api";
import { useBranches } from "../components/branches/useBranches";
import { ExportButtons } from "../components/ExportButtons";
import { ExportMenu } from "../components/ExportMenu";
import { RangeBar } from "../components/RangeBar";
import { TallyButton } from "../components/TallyButton";
import { useUrlRange } from "../components/useUrlRange";

/** Every voucher in date order for a range. The server pages and orders it; the table only shows the page. */
export function DayBookPage() {
  const { t } = useTranslation();
  const table = useServerTable();
  const { byId: branchById } = useBranches(false);
  const fromUrl = useUrlRange();
  const [range, setRange] = useState<Range>(fromUrl);
  const [params] = useSearchParams();
  // A journal, payment or receipt register is the day book narrowed to that kind.
  const kind = params.get("kind") ?? undefined;
  const [groupBy, setGroupBy] = useState("");
  const [hidden, setHidden] = useState<string[]>([]);
  const { page, pageSize, setPage } = table;

  const load = useCallback(
    () =>
      getDayBook({
        ...range,
        kind,
        groupBy: groupBy || undefined,
        limit: pageSize,
        offset: page * pageSize,
      }),
    [range, kind, groupBy, page, pageSize],
  );
  const {
    data: book,
    error,
    reload,
  } = useAsyncData(load, t("accounting.loadFailed"));
  const title = t(
    kind
      ? `accounting.reportList.names.${kind}Register`
      : "accounting.reports.dayBook",
  );

  const columns = dayBookColumns(t, branchById);
  return (
    <section
      className="boilerplate-view-container"
      aria-label={title}
    >
      <div className="ui-page-body">
        <RangeBar
          title={title}
          onApply={(r) => {
            setPage(0);
            setRange(r);
          }}
          actions={
            <>
              <DayBookColumnsMenu hidden={hidden} onHidden={setHidden} />
              <ExportMenu>
                <ExportButtons
                  resource="day-book"
                  query={{ ...range, ...(kind && { kind }) }}
                />
                {!kind && <TallyButton from={range.from} to={range.to} />}
              </ExportMenu>
            </>
          }
        >
          <DayBookGroupSelect value={groupBy} onChange={setGroupBy} />
        </RangeBar>
        <DayBookGroups
          groups={book?.groups}
          currency={book?.currency ?? undefined}
        />
        {error && <ErrorState title={error} onRetry={() => void reload()} />}
        {book && (
          <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-soft)] px-4 py-2.5 text-sm">
            <span className="text-[var(--text-muted)]">
              {t("accounting.reports.rangeTotal", { count: book.total })}
            </span>
            <MoneyDisplay
              minorUnits={book.rangeTotalMinor}
              currency={book.currency ?? undefined}
            />
          </div>
        )}
        <AdvancedDataTable<DayBookRow>
          data={book?.rows ?? []}
          columns={columns.filter((c) => !hidden.includes(c.key))}
          rowKey={(r) => r.id}
          isLoading={book === null && !error}
          emptyMessage={t("accounting.reports.empty")}
          enableToolbar={false}
          pagination={{
            page,
            pageSize,
            total: book?.total ?? 0,
            onPageChange: setPage,
            onPageSizeChange: table.setPageSize,
          }}
        />
      </div>
    </section>
  );
}
