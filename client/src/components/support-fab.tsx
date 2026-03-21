import { useMemo } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";

export function SupportFab() {
  const { t } = useI18n();
  const { toast } = useToast();
  const { user } = useAuth();

  const bottomStyle = useMemo(() => {
    // Keep above iOS safe-area and the mobile bottom nav (when logged in).
    const base = "1rem";
    const safe = "env(safe-area-inset-bottom)";
    const extraMobileNav = user ? "4.25rem" : "0rem";
    return { bottom: `calc(${base} + ${safe} + ${extraMobileNav})` } as React.CSSProperties;
  }, [user]);

  return (
    <div
      className="fixed right-4 z-50"
      style={bottomStyle}
      data-testid="support-fab"
    >
      <Button
        type="button"
        className="h-12 w-12 md:w-auto md:px-4 rounded-full shadow-lg flex items-center gap-2"
        onClick={() => toast({ title: t.support.comingSoon })}
        aria-label={t.support.contactSupport}
        title={t.support.contactSupport}
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden md:inline text-sm font-semibold">
          {t.support.contactSupport}
        </span>
      </Button>
    </div>
  );
}
