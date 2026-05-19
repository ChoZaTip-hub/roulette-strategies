import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type OAuthIconButtonProps = {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  pending?: boolean;
  testId?: string;
  children: ReactNode;
};

export function OAuthIconButton({
  label,
  onClick,
  disabled,
  pending,
  testId,
  children,
}: OAuthIconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled || pending}
      onClick={onClick}
      data-testid={testId}
      className={cn(
        "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 shadow-sm transition-colors",
        "hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:pointer-events-none disabled:opacity-40",
      )}
    >
      {pending ? <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" aria-hidden /> : children}
    </button>
  );
}
