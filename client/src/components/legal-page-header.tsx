import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

/** Текст основного описания — как intro на странице «Оплата, возврат, обмен». */
export const legalPageBodyTextClass =
  "font-description text-base text-muted-foreground leading-relaxed";

type LegalPageHeaderProps = {
  icon: LucideIcon;
  title: string;
  /** Например дата обновления под заголовком */
  children?: ReactNode;
};

export function LegalPageHeader({ icon: Icon, title, children }: LegalPageHeaderProps) {
  return (
    <div className="mb-2">
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 shrink-0 rounded-md border border-amber-500/20 bg-amber-500/10 flex items-center justify-center"
          aria-hidden
        >
          <Icon className="h-5 w-5 text-amber-500" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">{title}</h1>
          {children}
        </div>
      </div>
    </div>
  );
}
