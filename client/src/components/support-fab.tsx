import { useEffect, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { SupportChatPanel } from "@/components/support-chat-panel";

const STORAGE_KEY = "support-fab-extra-bottom-px";
const DRAG_THRESHOLD_PX = 10;

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function readStoredOffset(): number {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v == null || v === "") return 0;
    const n = Number.parseInt(v, 10);
    return Number.isFinite(n) ? n : 0;
  } catch {
    return 0;
  }
}

function maxFabExtraBottom(): number {
  if (typeof window === "undefined") return 400;
  return Math.max(0, Math.round(window.innerHeight * 0.65) - 64);
}

export function SupportFab() {
  const { t } = useI18n();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [extraBottom, setExtraBottom] = useState(() =>
    typeof window !== "undefined" ? clamp(readStoredOffset(), 0, maxFabExtraBottom()) : 0,
  );
  const dragRef = useRef<{ startY: number; startOffset: number } | null>(null);
  const movedRef = useRef(false);
  const suppressClickRef = useRef(false);

  useEffect(() => {
    const onResize = () => setExtraBottom((v) => clamp(v, 0, maxFabExtraBottom()));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startY: e.clientY, startOffset: extraBottom };
    movedRef.current = false;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dy = dragRef.current.startY - e.clientY;
    if (Math.abs(dy) > DRAG_THRESHOLD_PX) movedRef.current = true;
    if (!movedRef.current) return;
    setExtraBottom(clamp(dragRef.current.startOffset + dy, 0, maxFabExtraBottom()));
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    }
    if (movedRef.current && dragRef.current) {
      const dy = dragRef.current.startY - e.clientY;
      const final = clamp(dragRef.current.startOffset + dy, 0, maxFabExtraBottom());
      setExtraBottom(final);
      try {
        localStorage.setItem(STORAGE_KEY, String(final));
      } catch {
        /* ignore */
      }
      suppressClickRef.current = true;
    }
    dragRef.current = null;
    movedRef.current = false;
  };

  return (
    <>
      <SupportChatPanel open={sheetOpen} onOpenChange={setSheetOpen} />
      <div
        className="fixed right-4 z-50 touch-none select-none opacity-100"
        style={{
          bottom: `calc(1rem + env(safe-area-inset-bottom, 0px) + ${extraBottom}px)`,
        }}
        data-testid="support-fab"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        title={t.support.tidioDragHandleHint}
      >
        <Button
          type="button"
          className="h-12 w-12 rounded-full border border-neutral-900/20 bg-[#cea82b] p-0 text-neutral-950 shadow-lg hover:bg-[#c49a28]"
          onClick={(ev) => {
            if (suppressClickRef.current) {
              ev.preventDefault();
              ev.stopPropagation();
              suppressClickRef.current = false;
              return;
            }
            setSheetOpen(true);
          }}
          aria-label={t.support.contactSupport}
        >
          <MessageCircle className="h-5 w-5" />
        </Button>
      </div>
    </>
  );
}
