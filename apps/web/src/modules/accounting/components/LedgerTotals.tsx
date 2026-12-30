import { useTranslation } from "react-i18next";
import { MoneyDisplay } from "@boilerplate/ui-common";
import type { LedgerReport } from "../api";
import { BalanceCell } from "./BalanceCell";

type Props = {
  report: LedgerReport;
  currency: string;
  /** The lines are narrowed, so the debit and credit are not the whole ledger's. */
  filtered: boolean;
};

/** The ledger's figures at a glance: opening, what the lines add up to, closing. */
export function LedgerTotals({ report, currency, filtered }: Props) {
  const { t } = useTranslation();
  const money = (minor: string) => (
    <MoneyDisplay minorUnits={minor} currency={currency} />
  );
  const figures = [
    {
      label: t("accounting.reports.opening"),
      value: <BalanceCell bal={report.opening} currency={currency} />,
    },
    {
      label: t(`accounting.ledgerFilters.${filtered ? "listed" : "total"}Debit`),
      value: money(report.matchedDebitMinor),
      before: report.previous?.debitMinor,
    },
    {
      label: t(
        `accounting.ledgerFilters.${filtered ? "listed" : "total"}Credit`,
      ),
      value: money(report.matchedCreditMinor),
      before: report.previous?.creditMinor,
    },
    {
      label: t("accounting.reports.closing"),
      value: <BalanceCell bal={report.closing} currency={currency} />,
    },
  ];
  return (
    <dl className="m-0 grid grid-cols-2 gap-px border-b border-[var(--border)] bg-[var(--border)] lg:grid-cols-4">
      {figures.map(({ label, value, before }) => (
        <div key={label} className="bg-[var(--surface-soft)] px-4 py-3">
          <dt className="text-xs text-[var(--text-muted)]">{label}</dt>
          <dd className="m-0 mt-1 text-lg font-semibold text-[var(--text-h)]">
            {value}
          </dd>
          {before !== undefined && (
            <dd className="m-0 mt-1 text-xs text-[var(--text-muted)]">
              {t("accounting.ledgerFilters.previous")}: {money(before)}
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}
