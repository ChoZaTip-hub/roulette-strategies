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
    id: "x",
    href: "https://x.com/SpinStrategy_io",
    label: "X (Twitter)",
    icon: (
      <svg viewBox="0 0 24 24" className="size-full" aria-hidden>
        <path
          fill="currentColor"
          d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
        />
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
