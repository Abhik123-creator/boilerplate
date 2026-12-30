import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import { DateRangeFilterBar, MenuButton } from "@boilerplate/ui-common";
import { SavedViews } from "../../../core/components/SavedViews";
import type { Range } from "../api";
import { BranchFilterSelect } from "./branches/BranchFilterSelect";
import { useUrlRange } from "./useUrlRange";

type Props = {
  title: string;
  onApply: (range: Range) => void;
  /** The report's main filters, shown before the branch and dates. */
  children?: React.ReactNode;
  /** A search field, shown after the dates. */
  search?: React.ReactNode;
  /** Filters used now and then, behind "More filters". */
  more?: React.ReactNode;
  /** How many of those are in force. */
  moreCount?: number;
  /** Exports and other actions, beside the saved views. */
  actions?: React.ReactNode;
};

/**
 * Heading and filters shared by the reports, with the person's saved views of them. Every filter applies as soon as
 * it is changed. Empty dates mean "no limit".
 */
export function RangeBar({
  title,
  onApply,
  children,
  search,
  more,
  moreCount,
  actions,
}: Props) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const fromUrl = useUrlRange();
  const [applied, setApplied] = useState<Range>(fromUrl);
  // The dates apply after a pause, by which time the branch may have changed too.
  const latest = useRef(applied);
  // The date fields keep their own text, so a picked view remounts them.
  const [version, setVersion] = useState(0);
  const apply = (range: Range) => {
    latest.current = range;
    setApplied(range);
    onApply(range);
  };
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-3">
        <h2 className="m-0 min-w-0 text-base font-semibold text-[var(--text-h)]">
          {title}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <SavedViews
            viewKey={`accounting.report.${pathname.split("/").pop()}`}
            current={applied}
            onApply={(state) => {
              setVersion((v) => v + 1);
              apply(state as Range);
            }}
          />
          {actions}
        </div>
      </div>
      <DateRangeFilterBar
        key={version}
        fromLabel={t("accounting.reports.from")}
        toLabel={t("accounting.reports.to")}
        orderError={t("accounting.reports.rangeOrder")}
        initialFrom={applied.from}
        initialTo={applied.to}
        onChange={({ from, to }) => apply({ ...latest.current, from, to })}
        after={
          <>
            {search}
            {more && (
              <MenuButton
                label={t("accounting.reports.moreFilters")}
                icon={<SlidersHorizontal size={14} aria-hidden="true" />}
                count={moreCount}
              >
                {more}
              </MenuButton>
            )}
          </>
        }
      >
        {children}
        <BranchFilterSelect
          value={applied.branchId ?? ""}
          onChange={(branchId) =>
            apply({ ...latest.current, branchId: branchId || undefined })
          }
        />
      </DateRangeFilterBar>
    </>
  );
}
