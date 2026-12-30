import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Select } from "@boilerplate/ui-common";
import type { Range } from "../../api";
import { ExportMenu } from "../ExportMenu";
import { RangeBar } from "../RangeBar";
import { FlatStatementView } from "./FlatStatementView";

type Props = {
  range: Range;
  onRange: (range: Range) => void;
  plain: React.ReactNode;
  /** Exports of the plain statement; the other forms bring their own. */
  plainExport: React.ReactNode;
};

/** The report bar with method, columns and comparison. The plain indirect statement with its drill-down stays the default. */
export function CashFlowColumns({ range, onRange, plain, plainExport }: Props) {
  const { t } = useTranslation();
  const [method, setMethod] = useState("indirect");
  const [interval, setColumns] = useState("");
  const [compare, setCompare] = useState("");
  const bounded = Boolean(range.from && range.to);
  const query = Object.fromEntries(
    Object.entries({
      ...range,
      method,
      interval: bounded ? interval : "",
      compare: bounded ? compare : "",
    }).filter(([, v]) => v),
  ) as Record<string, string>;
  const options = (none: string, values: string[]) => [
    ...(none ? [{ value: "", label: t(`accounting.columns.${none}`) }] : []),
    ...values.map((v) => ({ value: v, label: t(`accounting.columns.${v}`) })),
  ];

  const isPlain = method === "indirect" && !query.interval && !query.compare;
  const moreCount = [method !== "indirect", query.interval, query.compare].filter(Boolean).length;

  return (
    <>
      <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
        <RangeBar
          title={t("accounting.statements.cashFlow")}
          onApply={onRange}
          actions={isPlain && <ExportMenu>{plainExport}</ExportMenu>}
          moreCount={moreCount}
          more={
            <>
              <Select
                label={t("accounting.columns.method")}
                value={method}
                options={options("", ["indirect", "direct"])}
                onChange={(e) => setMethod(e.target.value)}
              />
              <Select
                label={t("accounting.columns.label")}
                value={interval}
                disabled={!bounded}
                options={options("intervalNone", ["month", "quarter", "year"])}
                onChange={(e) => setColumns(e.target.value)}
              />
              <Select
                label={t("accounting.columns.compare")}
                value={compare}
                disabled={!bounded}
                options={options("compareNone", ["previous-year"])}
                onChange={(e) => setCompare(e.target.value)}
              />
            </>
          }
        />
      </div>
      {isPlain ? (
        plain
      ) : (
        <FlatStatementView path="cash-flow/statement" resource="cash-flow-statement" query={query} />
      )}
    </>
  );
}
