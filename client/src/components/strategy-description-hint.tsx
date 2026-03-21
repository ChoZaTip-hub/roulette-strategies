"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle } from "lucide-react";

type StrategyDescriptionHintProps = {
  text: string;
  className?: string;
};

export default function StrategyDescriptionHint({ text, className = "" }: StrategyDescriptionHintProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [alignRight, setAlignRight] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isPinned) return;

    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (!rootRef.current) return;
      const target = event.target as Node | null;
      if (target && !rootRef.current.contains(target)) {
        setIsPinned(false);
      }
    };

    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("touchstart", onPointerDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("touchstart", onPointerDown);
    };
  }, [isPinned]);

  const isOpen = isHovered || isPinned;

  useEffect(() => {
    if (!isOpen || !rootRef.current) return;

    const updatePosition = () => {
      if (!rootRef.current) return;
      const rect = rootRef.current.getBoundingClientRect();
      const tooltipWidth = 260;
      const viewportPadding = 16;
      const spaceToRight = window.innerWidth - rect.left;
      setAlignRight(spaceToRight < tooltipWidth + viewportPadding);
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isOpen]);

  useEffect(() => {
    const updateMobile = () => setIsMobile(window.innerWidth < 640);
    updateMobile();
    window.addEventListener("resize", updateMobile);
    return () => window.removeEventListener("resize", updateMobile);
  }, []);

  return (
    <div
      ref={rootRef}
      className={`relative inline-flex items-center ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <button
        type="button"
        aria-label="Описание стратегии"
        className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-border/70 text-muted-foreground hover:text-foreground hover:border-border transition-colors"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsPinned((prev) => !prev);
        }}
      >
        <AlertCircle className="h-3.5 w-3.5" />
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
            role="dialog"
            aria-modal="true"
            className="mx-auto mt-[15vh] w-full max-w-sm rounded-md border border-border bg-popover p-3 text-sm text-popover-foreground shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {text}
          </div>
        </div>
      )}

      {isOpen && !isMobile && (
        <div
          role="tooltip"
          className={`absolute top-7 z-[120] w-64 max-w-[calc(100vw-2rem)] rounded-md border border-border bg-popover p-2.5 text-xs text-popover-foreground shadow-lg ${
            alignRight ? "right-0" : "left-0"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {text}
        </div>
      )}
    </div>
  );
}
