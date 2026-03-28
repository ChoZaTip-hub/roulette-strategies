import { useEffect, useMemo, useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { SupportChatPanel } from "@/components/support-chat-panel";

export function SupportFab() {
  const { t } = useI18n();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [isFooterVisible, setIsFooterVisible] = useState(false);

  useEffect(() => {
    const footer = document.getElementById("site-footer");
    if (!footer) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsFooterVisible(entry.isIntersecting),
      { root: null, threshold: 0.05 },
    );
    observer.observe(footer);

    return () => observer.disconnect();
  }, []);

  const bottomStyle = useMemo(() => {
    // Keep above iOS safe-area.
    const base = "1rem";
    const safe = "env(safe-area-inset-bottom)";
    return { bottom: `calc(${base} + ${safe})` } as React.CSSProperties;
  }, []);

  return (
    <>
      <SupportChatPanel open={sheetOpen} onOpenChange={setSheetOpen} />
      <div
        className={`fixed right-4 z-50 transition-opacity duration-200 ${
          isFooterVisible ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
        style={bottomStyle}
        data-testid="support-fab"
      >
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
