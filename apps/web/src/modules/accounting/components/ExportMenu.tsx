import { useTranslation } from "react-i18next";
import { FileDown } from "lucide-react";
import { MenuButton } from "@boilerplate/ui-common";

/** Every way to take a report out of the app, behind one button. */
export function ExportMenu({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  return (
    <MenuButton
      label={t("accounting.exports.menu")}
      icon={<FileDown size={14} aria-hidden="true" />}
    >
      {children}
    </MenuButton>
  );
}
