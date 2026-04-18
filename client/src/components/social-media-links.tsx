import { cn } from "@/lib/utils";

const SOCIAL = [
  {
    id: "facebook",
    href: "https://www.facebook.com/profile.php?id=61575390047720",
    label: "Facebook",
    icon: (
      <svg viewBox="0 0 24 24" className="size-full" aria-hidden>
        <path
          fill="currentColor"
          d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
        />
      </svg>
    ),
  },
  {
    id: "instagram",
    href: "https://www.instagram.com/spinstrategy/",
    label: "Instagram",
    icon: (
      <svg viewBox="0 0 24 24" className="size-full" fill="none" aria-hidden>
        <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="2" />
        <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
        <circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: "tiktok",
    href: "https://www.tiktok.com/@spin.strategy.io",
    label: "TikTok",
    icon: (
      <svg viewBox="0 0 24 24" className="size-full" aria-hidden>
        <path
          fill="currentColor"
          d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z"
        />
      </svg>
    ),
  },
  {
    id: "telegram",
    href: "https://t.me/SpinStrategy",
    label: "Telegram",
    icon: (
      <svg viewBox="0 0 24 24" className="size-full" aria-hidden>
        <path
          fill="currentColor"
          d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.831-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"
        />
      </svg>
    ),
  },
] as const;

const sizeClasses = {
  sm: "h-9 w-9 [&_svg]:p-1.5",
  md: "h-11 w-11 [&_svg]:p-2",
  lg: "h-12 w-12 sm:h-14 sm:w-14 [&_svg]:p-2 sm:[&_svg]:p-2.5",
};

type SocialMediaIconLinksProps = {
  /** `sm` — footer; `md` / `lg` — contacts */
  size?: keyof typeof sizeClasses;
  className?: string;
  /** Default `center` (e.g. contacts); `start` for footer under brand/email on desktop */
  justify?: "center" | "start";
};

export function SocialMediaIconLinks({ size = "md", className, justify = "center" }: SocialMediaIconLinksProps) {
  const box = sizeClasses[size];
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-3",
        justify === "start" ? "justify-start" : "justify-center",
        className,
      )}
    >
      {SOCIAL.map((item) => (
        <a
          key={item.id}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.label}
          className={cn(
            "inline-flex shrink-0 rounded-lg border border-amber-500/25 bg-muted/25 text-amber-100/95",
            "hover:bg-amber-500/10 hover:border-amber-400/45 hover:text-amber-50 transition-colors",
            "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-amber-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            box,
          )}
        >
          {item.icon}
        </a>
      ))}
    </div>
  );
}
