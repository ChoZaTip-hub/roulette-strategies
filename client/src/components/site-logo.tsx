import { cn } from "@/lib/utils";

/** Фирменный знак (PNG в `client/public/site-logo.png`). */
export function SiteLogo({ className }: { className?: string }) {
  return (
    <img
      src="/site-logo.png?v=5"
      alt=""
      width={256}
      height={256}
      decoding="async"
      draggable={false}
      className={cn("shrink-0 rounded-md object-cover", className)}
    />
  );
}
