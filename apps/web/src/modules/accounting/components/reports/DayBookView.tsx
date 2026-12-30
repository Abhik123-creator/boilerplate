import { useTranslation } from "react-i18next";
import { Columns3 } from "lucide-react";
import {
  Checkbox,
  MenuButton,
  MoneyDisplay,
  Select,
} from "@boilerplate/ui-common";
import type { DayBookGroup } from "../../api";

const DAY_BOOK_COLUMNS = ["type", "branch", "narration"] as const;
const GROUPS = ["type", "date", "month"] as const;

type GroupSelectProps = { value: string; onChange: (value: string) => void };

/** Adds totals of the whole range by type, day or month. */
export function DayBookGroupSelect({ value, onChange }: GroupSelectProps) {
  const { t } = useTranslation();
  return (
    <Select
      label={t("accounting.reports.groupBy")}
      value={value}
      options={[
        { value: "", label: t("accounting.reports.noGroup") },
        ...GROUPS.map((g) => ({
          value: g,
          label: t(`accounting.reports.groups.${g}`),
        })),
      ]}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

type ColumnsProps = { hidden: string[]; onHidden: (keys: string[]) => void };

/** Which of the optional columns to show. */
export function DayBookColumnsMenu({ hidden, onHidden }: ColumnsProps) {
  const { t } = useTranslation();
  return (
    <MenuButton
      label={t("accounting.reports.columns")}
      icon={<Columns3 size={14} aria-hidden="true" />}
    >
      {DAY_BOOK_COLUMNS.map((key) => (
        <Checkbox
          key={key}
          label={t(`accounting.reports.${key}`)}
          checked={!hidden.includes(key)}
          onChange={() =>
            onHidden(
              hidden.includes(key)
                ? hidden.filter((h) => h !== key)
                : [...hidden, key],
            )
          }
        />
      ))}
    </MenuButton>
  );
}

type GroupsProps = { groups?: DayBookGroup[]; currency?: string };

/** The totals the group choice asked for. */
export function DayBookGroups({ groups, currency }: GroupsProps) {
  if (!currency || !groups?.length) return null;
  return (
    <ul className="m-0 flex list-none flex-col gap-1 border-b border-[var(--border)] px-4 py-3 text-sm">
      {groups.map((g) => (
        <li key={g.key} className="flex justify-between gap-3">
          <span>
            {g.key} ({g.count})
          </span>
          <MoneyDisplay minorUnits={g.totalMinor} currency={currency} />
        </li>
      ))}
    </ul>
  );
}
