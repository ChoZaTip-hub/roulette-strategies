"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AlertCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";

type StrategyDescriptionHintProps = {
  text: string;
  className?: string;
  size?: "md" | "lg" | "xl";
  centerInClosestCard?: boolean;
};

type TipPos = {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  centered?: boolean;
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

export default function StrategyDescriptionHint({
  text,
  className = "",
  size = "md",
  centerInClosestCard = false,
}: StrategyDescriptionHintProps) {
  const { language } = useI18n();
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [tipPos, setTipPos] = useState<TipPos | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const mobileDialogRef = useRef<HTMLDivElement | null>(null);

  const isOpen = isHovered || isPinned;

  useEffect(() => {
    if (!isPinned) return;

    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (rootRef.current?.contains(target)) return;
      if (tooltipRef.current?.contains(target)) return;
      if (mobileDialogRef.current?.contains(target)) return;
      setIsPinned(false);
    };

    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("touchstart", onPointerDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("touchstart", onPointerDown);
    };
  }, [isPinned]);

  useLayoutEffect(() => {
    if (!isOpen || isMobile) {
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
          const tw = Math.min(300, cardRect.width - 24, vw - 2 * pad);
          const left = Math.max(pad, Math.min(vw - pad - tw, cardRect.left + (cardRect.width - tw) / 2));
          const top = Math.max(pad, Math.min(vh - pad, cardRect.top + cardRect.height / 2));
          const maxHeight = Math.min(300, vh - 2 * pad);
          setTipPos({ top, left, width: tw, maxHeight, centered: true });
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
  }, [isOpen, isMobile, text]);

  useEffect(() => {
    const updateMobile = () => setIsMobile(window.innerWidth < 640);
    updateMobile();
    window.addEventListener("resize", updateMobile);
    return () => window.removeEventListener("resize", updateMobile);
  }, []);

  const desktopTooltip =
    isOpen && !isMobile && tipPos && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={tooltipRef}
            role="tooltip"
            className="fixed z-[9999] rounded-md border border-border bg-popover p-2.5 text-xs text-popover-foreground shadow-xl overflow-y-auto pointer-events-auto"
            style={{
              top: tipPos.top,
              left: tipPos.left,
              width: tipPos.width,
              maxHeight: tipPos.maxHeight,
              transform: tipPos.centered ? "translateY(-50%)" : undefined,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {text}
          </div>,
          document.body,
        )
      : null;

  const buttonSizeClass = size === "xl" ? "h-7 w-7" : size === "lg" ? "h-6 w-6" : "h-5 w-5";
  const iconSizeClass = size === "xl" ? "h-[18px] w-[18px]" : size === "lg" ? "h-4 w-4" : "h-3.5 w-3.5";
  const descriptionAriaByLang: Record<string, string> = {
    en: "Strategy description",
    ru: "Описание стратегии",
    es: "Descripción de la estrategia",
    fr: "Description de la stratégie",
    de: "Strategiebeschreibung",
    pt: "Descrição da estratégia",
    zh: "策略说明",
    id: "Deskripsi strategi",
  };
  const descriptionAria = descriptionAriaByLang[language] ?? descriptionAriaByLang.en;

  return (
    <div
      ref={rootRef}
      className={`relative inline-flex items-center shrink-0 ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label={descriptionAria}
        className={`inline-flex ${buttonSizeClass} items-center justify-center rounded-full border border-border/70 text-muted-foreground hover:text-foreground hover:border-border transition-colors`}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsPinned((prev) => !prev);
        }}
      >
        <AlertCircle className={iconSizeClass} />
      </button>

      {isOpen && isMobile && (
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
            className="mx-auto mt-[15vh] w-full max-w-sm rounded-md border border-border bg-popover p-3 text-sm text-popover-foreground shadow-xl max-h-[70vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {text}
          </div>
        </div>
      )}

      {desktopTooltip}
    </div>
  );
}
