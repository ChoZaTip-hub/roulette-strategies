import { useMemo, useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { SupportChatPanel } from "@/components/support-chat-panel";

export function SupportFab() {
  const { t } = useI18n();
  const [sheetOpen, setSheetOpen] = useState(false);

  const bottomStyle = useMemo(() => {
    const base = "1rem";
    const safe = "env(safe-area-inset-bottom)";
    const lift = "var(--chat-widget-footer-lift, 0px)";
    const nudge = "var(--chat-widget-base-nudge, 0px)";
    return {
      bottom: `calc(${base} + ${safe} + ${lift} - ${nudge})`,
      transition: "bottom 0.28s cubic-bezier(0.4, 0, 0.2, 1)",
    } as React.CSSProperties;
  }, []);

  return (
    <>
      <SupportChatPanel open={sheetOpen} onOpenChange={setSheetOpen} />
      <div className="fixed right-4 z-50 opacity-100" style={bottomStyle} data-testid="support-fab">
        <Button
          type="button"
          className="h-12 w-12 rounded-full shadow-lg p-0"
          onClick={() => setSheetOpen(true)}
          aria-label={t.support.contactSupport}
          title={t.support.contactSupport}
        >
          <MessageCircle className="h-5 w-5" />
        </Button>
      </div>
    </>
  );
}
