"use client";

import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { createPortal } from "react-dom";
import { AlertCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";

type StrategyDescriptionHintProps = {
  text: string;
  /** When true, browser translation is disabled for this text (author-written description). */
  noTranslate?: boolean;
  className?: string;
  size?: "md" | "lg" | "xl";
  /** Desktop: position tooltip at the center of the nearest [data-strategy-card] ancestor */
  centerInClosestCard?: boolean;
  /**
   * Mobile: expand description inside the layout (e.g. bottom of a strategy card).
   * When false, uses a centered overlay dialog (for compact toolbar / title row).
   */
  expandInlineOnMobile?: boolean;
  /** Optional text button to the left of the icon; same toggle/hover behavior as the icon. */
  triggerLabel?: string;
};

type TipPos = {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  /** translate(-50%, -50%) from (left, top) — point is card center */
  centerOnCard?: boolean;
};

function computeTipPosition(rect: DOMRect): TipPos {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const pad = 12;
  const gap = 8;
  const tw = Math.min(288, vw - 2 * pad);

  let left = rect.left - gap - tw;
  if (left < pad) {
    left = rect.right + gap;
  }
  if (left + tw > vw - pad) {
    left = Math.max(pad, vw - pad - tw);
  }

  let top = rect.bottom + gap;
  let maxHeight = Math.min(288, vh - top - pad);

  if (maxHeight < 96) {
    const aboveH = Math.min(288, rect.top - pad - gap);
    if (aboveH > maxHeight) {
      top = Math.max(pad, rect.top - gap - aboveH);
      maxHeight = Math.min(288, rect.top - gap - top);
    }
  }

  maxHeight = Math.max(80, Math.min(maxHeight, vh - top - pad));

  return { top, left, width: tw, maxHeight };
}

function HintBody({ text, noTranslate }: { text: string; noTranslate: boolean }) {
  if (noTranslate) {
    return <span translate="no">{text}</span>;
  }
  return <>{text}</>;
}

export default function StrategyDescriptionHint({
  text,
  noTranslate = false,
  className = "",
  size = "md",
  centerInClosestCard = false,
  expandInlineOnMobile = false,
  triggerLabel,
}: StrategyDescriptionHintProps) {
  const { t } = useI18n();
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [tipPos, setTipPos] = useState<TipPos | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const mobileDialogRef = useRef<HTMLDivElement | null>(null);
  const desktopHoverLeaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearDesktopHoverLeaveTimer = () => {
    if (desktopHoverLeaveTimerRef.current) {
      clearTimeout(desktopHoverLeaveTimerRef.current);
      desktopHoverLeaveTimerRef.current = null;
    }
  };

  const scheduleDesktopHoverClose = () => {
    clearDesktopHoverLeaveTimer();
    desktopHoverLeaveTimerRef.current = setTimeout(() => {
      desktopHoverLeaveTimerRef.current = null;
      setIsHovered(false);
    }, 150);
  };

  const isDesktopOpen = isMobile ? false : isHovered || isPinned;
  const showMobileInline = expandInlineOnMobile && isMobile && isPinned;
  const showMobileOverlay = !expandInlineOnMobile && isMobile && isPinned;

  useEffect(() => {
    if (!isPinned) return;

    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (rootRef.current?.contains(target)) return;
      if (!isMobile && tooltipRef.current?.contains(target)) return;
      if (mobileDialogRef.current?.contains(target)) return;
      setIsPinned(false);
    };

    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("touchstart", onPointerDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("touchstart", onPointerDown);
    };
  }, [isPinned, isMobile]);

  useEffect(() => () => clearDesktopHoverLeaveTimer(), []);

  useLayoutEffect(() => {
    if (!isDesktopOpen) {
      setTipPos(null);
      return;
    }

    const update = () => {
      const el = buttonRef.current;
      if (!el) return;
      if (centerInClosestCard) {
        const cardEl = el.closest("[data-strategy-card]") as HTMLElement | null;
        if (cardEl) {
          const cardRect = cardEl.getBoundingClientRect();
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          const pad = 12;
          const tw = Math.min(380, Math.max(240, cardRect.width - 24), vw - 2 * pad);
          const maxHeight = Math.min(340, vh - 2 * pad);
          const left = cardRect.left + cardRect.width / 2;
          const top = cardRect.top + cardRect.height / 2;
          setTipPos({ top, left, width: tw, maxHeight, centerOnCard: true });
          return;
        }
      }
      setTipPos(computeTipPosition(el.getBoundingClientRect()));
    };

    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [isDesktopOpen, centerInClosestCard, text]);

  useEffect(() => {
    const updateMobile = () => setIsMobile(window.innerWidth < 640);
    updateMobile();
    window.addEventListener("resize", updateMobile);
    return () => window.removeEventListener("resize", updateMobile);
  }, []);

  const desktopTooltip =
    isDesktopOpen && tipPos && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={tooltipRef}
            role="tooltip"
            className="fixed z-[9999] rounded-lg border border-border bg-popover p-3.5 text-sm sm:text-[0.9375rem] font-description leading-relaxed tracking-wide text-popover-foreground shadow-xl overflow-y-auto pointer-events-auto"
            style={{
              top: tipPos.top,
              left: tipPos.left,
              width: tipPos.width,
              maxHeight: tipPos.maxHeight,
              transform: tipPos.centerOnCard ? "translate(-50%, -50%)" : undefined,
            }}
            onClick={(e) => e.stopPropagation()}
            onMouseEnter={() => {
              if (!isMobile) {
                clearDesktopHoverLeaveTimer();
                setIsHovered(true);
              }
            }}
            onMouseLeave={() => {
              if (!isMobile) scheduleDesktopHoverClose();
            }}
          >
            <HintBody text={text} noTranslate={noTranslate} />
          </div>,
          document.body,
        )
      : null;

  const buttonSizeClass = size === "xl" ? "h-7 w-7" : size === "lg" ? "h-6 w-6" : "h-5 w-5";
  const iconSizeClass = size === "xl" ? "h-[18px] w-[18px]" : size === "lg" ? "h-4 w-4" : "h-3.5 w-3.5";
  const descriptionAria = t.strategies.descriptionHintAria;

  const handleTriggerEnter = () => {
    if (!isMobile) {
      clearDesktopHoverLeaveTimer();
      setIsHovered(true);
    }
  };
  const handleTriggerLeave = () => {
    if (!isMobile) scheduleDesktopHoverClose();
  };
  const handleTriggerClick = (e: ReactMouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsPinned((prev) => !prev);
  };

  const triggerRowClass = expandInlineOnMobile
    ? "flex w-full justify-end items-center gap-2"
    : triggerLabel
      ? "inline-flex items-center gap-2"
      : "inline-flex items-end";

  return (
    <div
      ref={rootRef}
      className={`flex flex-col gap-0 ${expandInlineOnMobile ? "w-full items-stretch" : "inline-flex items-end shrink-0"} ${className}`}
    >
      <div className={triggerRowClass}>
        {triggerLabel ? (
          <button
            type="button"
            aria-label={descriptionAria}
            aria-expanded={showMobileInline || showMobileOverlay}
            className="text-xs sm:text-sm font-description font-normal text-muted-foreground hover:text-foreground underline underline-offset-2 shrink-0"
            onMouseEnter={handleTriggerEnter}
            onMouseLeave={handleTriggerLeave}
            onClick={handleTriggerClick}
          >
            {triggerLabel}
          </button>
        ) : null}
        <button
          ref={buttonRef}
          type="button"
          aria-label={descriptionAria}
          aria-expanded={showMobileInline || showMobileOverlay}
          className={`inline-flex ${buttonSizeClass} items-center justify-center rounded-full border border-border/70 text-muted-foreground hover:text-foreground hover:border-border transition-colors shrink-0`}
          onMouseEnter={handleTriggerEnter}
          onMouseLeave={handleTriggerLeave}
          onClick={handleTriggerClick}
        >
          <AlertCircle className={iconSizeClass} />
        </button>
      </div>

      {showMobileInline && (
        <div
          role="region"
          aria-label={descriptionAria}
          className="mt-2 w-full rounded-md border border-border/80 bg-muted/25 dark:bg-muted/15 p-3 text-sm text-foreground leading-relaxed max-h-[min(50vh,18rem)] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <HintBody text={text} noTranslate={noTranslate} />
        </div>
      )}

      {showMobileOverlay && (
        <div
          className="fixed inset-0 z-[120] bg-black/50 p-4 sm:hidden"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsPinned(false);
            setIsHovered(false);
          }}
        >
          <div
            ref={mobileDialogRef}
            role="dialog"
            aria-modal="true"
            className="mx-auto mt-[15vh] w-full max-w-sm rounded-lg border border-border bg-popover p-3 text-sm text-popover-foreground shadow-xl max-h-[70vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <HintBody text={text} noTranslate={noTranslate} />
          </div>
        </div>
      )}

      {desktopTooltip}
    </div>
  );
}
