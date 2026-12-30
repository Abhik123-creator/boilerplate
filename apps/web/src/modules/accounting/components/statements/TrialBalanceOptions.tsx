import { useTranslation } from "react-i18next";
import { Checkbox, Select } from "@boilerplate/ui-common";
import { useCostCentres } from "../costCentres/useCostCentres";

export type TrialView = {
  costCentreId: string;
  includeZero: boolean;
  compare: boolean;
  grouped: boolean;
};
type Props = { view: TrialView; bounded: boolean; onChange: (view: TrialView) => void };

export function TrialBalanceOptions({ view, bounded, onChange }: Props) {
  const { t } = useTranslation();
  const { options } = useCostCentres();
  const check = (key: "includeZero" | "compare" | "grouped", disabled = false) => (
    <Checkbox
      label={t(`accounting.columns.${key === "compare" ? "comparePreviousYear" : key}`)}
      checked={view[key] && !disabled}
      disabled={disabled}
      onChange={(e) => onChange({ ...view, [key]: e.target.checked })}
    />
  );
  return (
    <>
      {options.length > 0 && (
        <Select
          label={t("accounting.costCentres.one")}
          value={view.costCentreId}
          options={[{ value: "", label: t("accounting.statements.allCentres") }, ...options]}
          onChange={(e) => onChange({ ...view, costCentreId: e.target.value })}
        />
      )}
      {check("grouped")}
      {check("includeZero")}
      {check("compare", !bounded)}
    </>
  );
}
