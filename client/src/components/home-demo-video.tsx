import { useEffect, useRef, useState } from "react";
import { Play, CirclePlay } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";

/** Boomstream pseudo MP4 — native HTML5 playback in modal (override via VITE_BOOMSTREAM_VIDEO_MP4). */
const DEMO_VIDEO_MP4 =
  import.meta.env.VITE_BOOMSTREAM_VIDEO_MP4?.trim() ||
  "https://cdnv.boomstream.com/balancer/7Yas9QbA-Sb6nPF2H.mp4";

export function HomeDemoVideo() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (open) return;
    const el = videoRef.current;
    if (!el) return;
    el.pause();
    el.currentTime = 0;
  }, [open]);

  return (
    <>
      <div className="flex flex-col items-center gap-2 pt-3 sm:pt-4 px-3">
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="gap-2 border-amber-500/35 bg-amber-500/5 hover:bg-amber-500/10 hover:border-amber-500/50 font-semibold"
          onClick={() => setOpen(true)}
          data-testid="button-home-watch-demo-video"
        >
          <CirclePlay className="h-5 w-5 text-amber-500" aria-hidden />
          {t.home.watchDemoVideo}
        </Button>
        <p className="text-xs text-muted-foreground text-center font-description max-w-md">{t.home.watchDemoVideoHint}</p>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl w-[calc(100%-1.5rem)] p-0 gap-0 overflow-hidden border-amber-500/20">
          <DialogHeader className="px-4 pt-4 pb-2 sm:px-5 sm:pt-5">
            <DialogTitle className="font-display tracking-wide flex items-center gap-2 text-base sm:text-lg">
              <Play className="h-4 w-4 text-amber-500 shrink-0" aria-hidden />
              {t.home.demoVideoDialogTitle}
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">{t.home.demoVideoDialogDescription}</DialogDescription>
          </DialogHeader>
          <div className="bg-black px-1 pb-1 sm:px-2 sm:pb-2">
            <video
              ref={videoRef}
              className="w-full max-h-[70vh] rounded-sm bg-black"
              controls
              playsInline
              preload="metadata"
              src={DEMO_VIDEO_MP4}
              data-testid="home-demo-video-player"
            >
              {t.home.demoVideoUnsupported}
            </video>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
