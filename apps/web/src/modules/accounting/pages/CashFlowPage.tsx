import { CashFlowColumns } from "../components/statements/CashFlowColumns";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, ErrorState, StatusPill } from "@boilerplate/ui-common";
import type { Range } from "../api";
import { getCashFlow } from "../api/statements";
import { CashFlowClassesCard } from "../components/statements/CashFlowClassesCard";
import { CashFlowTable } from "../components/statements/CashFlowTable";
import { useReport } from "../components/statements/useReport";
import { ExportButtons } from "../components/ExportButtons";
import { useCanConfigure } from "../hooks";
import { useUrlRange } from "../components/useUrlRange";

/** Where the period's cash came from and went. */
export function CashFlowPage() {
  const { t } = useTranslation();
  const canConfigure = useCanConfigure();
  const fromUrl = useUrlRange();
  const [range, setRange] = useState<Range>(fromUrl);
  const load = useCallback(() => getCashFlow(range), [range]);
  const { data, error, reload } = useReport(load);

  return (
    <section
      className="flex flex-col gap-4"
      aria-label={t("accounting.statements.cashFlow")}
    >
      <CashFlowColumns
        range={range}
        onRange={setRange}
        plainExport={<ExportButtons resource="cash-flow" query={range} />}
        plain={
          <>
            {error && (
              <ErrorState title={error} onRetry={() => void reload()} />
            )}
            {data && !data.balanced && (
              <div>
                <StatusPill
                  label={t("accounting.statements.cashNotExplained")}
                  tone="danger"
                />
              </div>
            )}
            {data && !data.cashConfigured && (
              <div>
                <StatusPill
                  label={t("accounting.statements.noCashGroup")}
                  tone="warning"
                />
              </div>
            )}
            {data && (
              <Card>
                <CashFlowTable flow={data} filters={range} />
              </Card>
            )}
          </>
        }
      />
      <CashFlowClassesCard
        canEdit={canConfigure}
        onChanged={() => void reload()}
      />
    </section>
  );
}
