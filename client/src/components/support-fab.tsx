import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { SupportChatPanel } from "@/components/support-chat-panel";

export function SupportFab() {
  const { t } = useI18n();
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <>
      <SupportChatPanel open={sheetOpen} onOpenChange={setSheetOpen} />
      <div
        className="fixed right-4 z-50 opacity-100"
        style={{ bottom: "calc(1rem + env(safe-area-inset-bottom, 0px))" }}
        data-testid="support-fab"
      >
        <Button
          type="button"
          className="h-12 w-12 rounded-full border border-neutral-900/20 bg-[#cea82b] p-0 text-neutral-950 shadow-lg hover:bg-[#c49a28]"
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
