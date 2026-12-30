import type { TFunction } from "i18next";
import { MoneyDisplay, type AdvancedTableColumn } from "@boilerplate/ui-common";
import type { LedgerLine } from "../api";
import { AttachmentsButton } from "./AttachmentsButton";
import { BalanceCell } from "./BalanceCell";

/** Columns of the ledger report. The server fixes the order, so sorting and filtering are off. */
export function ledgerColumns(
  t: TFunction,
  currency: string,
): AdvancedTableColumn<LedgerLine>[] {
  const plain = { sortable: false, filterable: false } as const;
  const money = (v: string) =>
    v === "0" ? null : <MoneyDisplay minorUnits={v} currency={currency} />;
  return [
    {
      key: "date",
      width: "9%",
      title: t("accounting.reports.date"),
      ...plain,
      getValue: (r) => r.voucherDate,
    },
    {
      key: "number",
      width: "12%",
      title: t("accounting.reports.number"),
      ...plain,
      getValue: (r) => r.number,
      render: (r) => (
        <span className={r.reversed ? "line-through" : undefined}>
          {r.number}
          {r.reversed && (
            <span className="sr-only">
              {" "}
              {t("accounting.voucherList.statuses.reversed")}
            </span>
          )}
        </span>
      ),
    },
    {
      key: "narration",
      width: "15%",
      title: t("accounting.reports.narration"),
      ...plain,
      getValue: (r) => r.narration,
    },
    {
      key: "counter",
      width: "14%",
      title: t("accounting.ledgerFilters.counter"),
      ...plain,
      getValue: (r) => r.counter ?? "",
    },
    {
      key: "reference",
      width: "8%",
      title: t("accounting.entry.reference"),
      ...plain,
      getValue: (r) => r.reference ?? "",
    },
    {
      key: "debit",
      width: "11%",
      title: t("accounting.reports.debit"),
      ...plain,
      align: "right",
      getValue: (r) => r.debitMinor,
      render: (r) => money(r.debitMinor),
    },
    {
      key: "credit",
      width: "11%",
      title: t("accounting.reports.credit"),
      ...plain,
      align: "right",
      getValue: (r) => r.creditMinor,
      render: (r) => money(r.creditMinor),
    },
    {
      key: "balance",
      width: "15%",
      title: t("accounting.reports.balance"),
      ...plain,
      align: "right",
      getValue: (r) => r.balance.minor,
      render: (r) => <BalanceCell bal={r.balance} currency={currency} />,
    },
    {
      key: "documents",
      width: "5%",
      title: "",
      ...plain,
      isAction: true,
      render: (r) => <AttachmentsButton voucherId={r.voucherId} />,
    },
  ];
}
