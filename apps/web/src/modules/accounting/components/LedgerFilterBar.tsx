import { useTranslation } from "react-i18next";
import { VOUCHER_KINDS } from "@boilerplate/contracts";
import { Checkbox, Input, Select } from "@boilerplate/ui-common";
import type { LedgerFilters } from "../api";

type Props = { value: LedgerFilters; onChange: (next: LedgerFilters) => void };

/** Finds lines by voucher number or reference. Balances stay those of the whole ledger. */
export function LedgerSearch({ value, onChange }: Props) {
  const { t } = useTranslation();
  return (
    <Input
      type="search"
      label={t("accounting.ledgerFilters.find")}
      maxLength={64}
      value={value.find ?? ""}
      onChange={(e) => onChange({ ...value, find: e.target.value || undefined })}
    />
  );
}

/** The less used filters of the lines listed. Balances stay those of the whole ledger. */
export function LedgerMoreFilters({ value, onChange }: Props) {
  const { t } = useTranslation();
  const set = (patch: Partial<LedgerFilters>) =>
    onChange({ ...value, ...patch });
  return (
    <>
      <Select
        label={t("accounting.reports.type")}
        value={value.kind ?? ""}
        options={[
          { value: "", label: t("accounting.ledgerFilters.all") },
          ...VOUCHER_KINDS.map((k) => ({
            value: k,
            label: t(`accounting.voucherTypes.kinds.${k}`),
          })),
        ]}
        onChange={(e) => set({ kind: e.target.value || undefined })}
      />
      <Select
        label={t("accounting.ledgerActions.side")}
        value={value.side ?? ""}
        options={[
          { value: "", label: t("accounting.ledgerFilters.all") },
          { value: "debit", label: t("accounting.reports.debit") },
          { value: "credit", label: t("accounting.reports.credit") },
        ]}
        onChange={(e) =>
          set({ side: (e.target.value || undefined) as LedgerFilters["side"] })
        }
      />
      <Checkbox
        label={t("accounting.ledgerFilters.hideReversed")}
        checked={value.reversed === "hide"}
        onChange={(e) =>
          set({ reversed: e.target.checked ? "hide" : undefined })
        }
      />
    </>
  );
}
