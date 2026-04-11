import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Send } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/lib/i18n";
import { apiRequest } from "@/lib/queryClient";
import { SITE_CONTACT_EMAIL } from "@shared/schema";
import { cn } from "@/lib/utils";

type ChatMsg = { role: "user" | "assistant"; content: string };

type ChatResponse = {
  reply: string;
  showContactForm: boolean;
  suggestEscalation: boolean;
  aiUnavailable: boolean;
};

export function SupportChatPanel({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t, language } = useI18n();
  const { toast } = useToast();
  const s = t.support;
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [formSending, setFormSending] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, formOpen]);

  const scrollToForm = useCallback(() => {
    setFormOpen(true);
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }, []);

  useEffect(() => {
    if (!open) {
      setMessages([]);
      setDraft("");
      setLoading(false);
      setFormOpen(false);
      setName("");
      setEmail("");
      setPhone("");
      setFormMessage("");
    }
  }, [open]);

  const sendChat = async () => {
    const text = draft.trim();
    if (!text || loading) return;
    const userMsg: ChatMsg = { role: "user", content: text };
    const nextMessages = [...messages, userMsg].slice(-24);
    setMessages(nextMessages);
    setDraft("");
    setLoading(true);
    try {
      const res = await fetch("/api/support/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ messages: nextMessages, locale: language }),
      });
      if (!res.ok) {
        throw new Error(await res.text());
      }
      const data = (await res.json()) as ChatResponse;
      if (data.aiUnavailable) {
        setMessages((m) => [...m, { role: "assistant", content: s.aiUnavailable }]);
        setFormOpen(true);
      } else if (data.reply) {
        setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
      } else {
        setMessages((m) => [...m, { role: "assistant", content: s.chatError }]);
        setFormOpen(true);
      }
      if (data.showContactForm) {
        setFormOpen(true);
        setFormMessage((prev) => (prev.trim() ? prev : text));
      }
    } catch {
      toast({ title: s.chatError, variant: "destructive" });
      setMessages((m) => [...m, { role: "assistant", content: s.chatError }]);
      setFormOpen(true);
      setFormMessage((prev) => (prev.trim() ? prev : text));
    } finally {
      setLoading(false);
    }
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !formMessage.trim() || formSending) return;
    setFormSending(true);
    try {
      await apiRequest("POST", "/api/contact", {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        message: formMessage.trim(),
        source: "support_chat",
      });
      toast({ title: s.messageSent });
      setName("");
      setEmail("");
      setPhone("");
      setFormMessage("");
      onOpenChange(false);
    } catch (err: unknown) {
      toast({
        title: t.common.error,
        description: err instanceof Error ? err.message : String(err),
        variant: "destructive",
      });
    } finally {
      setFormSending(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex h-full max-h-dvh w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-md border-l border-amber-500/20 bg-background/95 backdrop-blur-md"
      >
        <SheetHeader className="space-y-1 border-b border-border/60 px-4 py-4 text-left">
          <SheetTitle className="font-display text-amber-100">{s.contactSupport}</SheetTitle>
          <SheetDescription className="text-xs sm:text-sm leading-relaxed">{s.chatIntro}</SheetDescription>
        </SheetHeader>

        <ScrollArea className="flex-1 min-h-0">
          <div className="space-y-3 px-4 py-4 pr-3">
            {messages.length === 0 && (
              <p className="text-xs text-muted-foreground">{s.suggestedContact}</p>
            )}
            {messages.map((m, i) => (
              <div
                key={`${i}-${m.role}`}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm",
                  m.role === "user"
                    ? "ml-6 bg-amber-500/15 text-foreground border border-amber-500/20"
                    : "mr-4 bg-muted/50 text-foreground border border-border/50",
                )}
              >
                {m.content}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                {s.writing}
              </div>
            )}

            {formOpen && (
              <div ref={formRef} className="rounded-lg border border-amber-500/25 bg-muted/25 px-3 py-3 space-y-3">
                <p className="text-xs text-muted-foreground">{s.contactFormHint}</p>
                <p className="text-[11px] text-muted-foreground">
                  →{" "}
                  <a className="underline text-amber-200/90" href={`mailto:${SITE_CONTACT_EMAIL}`}>
                    {SITE_CONTACT_EMAIL}
                  </a>
                </p>
                <form onSubmit={submitForm} className="space-y-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="sup-name">{s.yourName}</Label>
                    <Input id="sup-name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={200} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sup-email">{s.yourEmail}</Label>
                    <Input
                      id="sup-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sup-phone">{s.phoneOptional}</Label>
                    <Input id="sup-phone" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={80} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sup-msg">{s.yourMessage}</Label>
                    <Textarea
                      id="sup-msg"
                      value={formMessage}
                      onChange={(e) => setFormMessage(e.target.value)}
                      required
                      rows={4}
                      maxLength={10000}
                      className="resize-y min-h-[100px] border border-input bg-muted/90 text-foreground shadow-sm dark:bg-muted/70"
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={formSending}>
                    {formSending ? <Loader2 className="h-4 w-4 animate-spin" /> : s.submitToTeam}
                  </Button>
                </form>
              </div>
            )}
            <div ref={endRef} />
          </div>
        </ScrollArea>

        <div className="border-t border-border/60 space-y-2 px-4 py-3 shrink-0 bg-background/95">
          <div className="flex gap-2">
            <Textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={s.chatPlaceholder}
              rows={2}
              className="min-h-[44px] resize-none text-sm border border-input bg-muted/90 text-foreground shadow-sm placeholder:text-muted-foreground dark:bg-muted/70"
              disabled={loading}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void sendChat();
                }
              }}
            />
            <Button
              type="button"
              size="icon"
              className="h-[44px] w-[44px] shrink-0"
              disabled={loading || !draft.trim()}
              onClick={() => void sendChat()}
              aria-label={s.send}
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
          <Button type="button" variant="outline" size="sm" className="w-full border-amber-500/30" onClick={scrollToForm}>
            {s.writeToSupport}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
