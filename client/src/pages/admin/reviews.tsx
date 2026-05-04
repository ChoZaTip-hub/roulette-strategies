import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { MessageSquare, Loader2, Trash2, Eye, EyeOff, Send } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

type AdminReviewRow = {
  id: number;
  userId: number;
  rating: number;
  comment: string;
  isPublic: boolean;
  adminReply: string | null;
  repliedAt: string | null;
  createdAt: string;
  updatedAt: string;
  userEmail: string | null;
  userPhone: string | null;
};

function userLabel(row: AdminReviewRow): string {
  const email = row.userEmail?.trim();
  const phone = row.userPhone?.trim();
  if (email && phone) return `${email} · ${phone}`;
  return email || phone || `#${row.userId}`;
}

export default function AdminReviews() {
  const { language } = useI18n();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [replyDraftById, setReplyDraftById] = useState<Record<number, string>>({});

  const copy = useMemo(() => {
    const ru = {
      title: "Отзывы",
      subtitle: "Модерация отзывов и ответы от лица сайта.",
      search: "Поиск по email/телефону/тексту",
      noReviews: "Отзывов пока нет.",
      approve: "Одобрить",
      hide: "Скрыть",
      delete: "Удалить",
      replyPlaceholder: "Ответ от лица сайта...",
      sendReply: "Ответить",
      rating: "Оценка",
      created: "Создан",
      visible: "Виден на сайте",
      hidden: "Скрыт",
      saved: "Сохранено",
      replySent: "Ответ отправлен",
      deleted: "Удалено",
      error: "Не удалось выполнить действие",
    };
    const en = {
      title: "Reviews",
      subtitle: "Moderate user reviews and reply as the website.",
      search: "Search by email/phone/text",
      noReviews: "No reviews yet.",
      approve: "Approve",
      hide: "Hide",
      delete: "Delete",
      replyPlaceholder: "Reply as website...",
      sendReply: "Reply",
      rating: "Rating",
      created: "Created",
      visible: "Visible",
      hidden: "Hidden",
      saved: "Saved",
      replySent: "Reply sent",
      deleted: "Deleted",
      error: "Action failed",
    };
    return language === "ru" ? ru : en;
  }, [language]);

  const { data: rows = [], isLoading } = useQuery<AdminReviewRow[]>({
    queryKey: ["/api/admin/reviews"],
    queryFn: async () => {
      const res = await fetch("/api/admin/reviews", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load admin reviews");
      return res.json();
    },
  });

  const filtered = rows.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (r.userEmail ?? "").toLowerCase().includes(q) ||
      (r.userPhone ?? "").toLowerCase().includes(q) ||
      r.comment.toLowerCase().includes(q) ||
      (r.adminReply ?? "").toLowerCase().includes(q)
    );
  });

  const updateMutation = useMutation({
    mutationFn: async (payload: { id: number; isPublic?: boolean; adminReply?: string | null }) => {
      const res = await apiRequest("PATCH", `/api/admin/reviews/${payload.id}`, payload);
      return res.json();
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/reviews"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reviews"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reviews/me"] });
      const hasReplyKey = Object.prototype.hasOwnProperty.call(variables, "adminReply");
      const replyText =
        hasReplyKey && typeof variables.adminReply === "string" ? variables.adminReply.trim() : "";
      const isNonEmptyReply = hasReplyKey && replyText.length > 0;
      toast({ title: isNonEmptyReply ? copy.replySent : copy.saved });
    },
    onError: () => {
      toast({ title: copy.error, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/reviews/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/reviews"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reviews"] });
      toast({ title: copy.deleted });
    },
    onError: () => {
      toast({ title: copy.error, variant: "destructive" });
    },
  });

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="inline-flex items-center gap-2 text-xl sm:text-2xl font-display font-bold tracking-wide">
          <MessageSquare className="h-5 w-5 sm:h-6 sm:w-6 text-amber-500/80" />
          <span>{copy.title}</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">{copy.subtitle}</p>
      </div>

      <Card className="mb-4">
        <CardContent className="p-4">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={copy.search}
            data-testid="input-admin-reviews-search"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">{copy.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {isLoading ? (
            <div className="text-sm text-muted-foreground inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading...
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground">{copy.noReviews}</p>
          ) : (
            filtered.map((row) => (
              <div key={row.id} className="rounded-lg border border-border/60 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div className="font-medium">{userLabel(row)}</div>
                  <div className="text-muted-foreground">{copy.created}: {new Date(row.createdAt).toLocaleString()}</div>
                </div>
                <div className="text-sm">
                  <span className="text-muted-foreground">{copy.rating}: </span>
                  <span className="text-amber-400">{`${"★".repeat(Math.max(1, Math.min(5, row.rating)))}`}</span>
                </div>
                <p className="text-sm leading-relaxed">{row.comment}</p>
                <div className="text-xs text-muted-foreground">
                  {row.isPublic ? copy.visible : copy.hidden}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateMutation.mutate({ id: row.id, isPublic: !row.isPublic })}
                    data-testid={`button-admin-review-toggle-${row.id}`}
                  >
                    {row.isPublic ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    {row.isPublic ? copy.hide : copy.approve}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-destructive hover:text-destructive"
                    onClick={() => deleteMutation.mutate(row.id)}
                    data-testid={`button-admin-review-delete-${row.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                    {copy.delete}
                  </Button>
                </div>
                <div className="space-y-2">
                  <Textarea
                    value={replyDraftById[row.id] ?? row.adminReply ?? ""}
                    onChange={(e) =>
                      setReplyDraftById((prev) => ({ ...prev, [row.id]: e.target.value }))
                    }
                    placeholder={copy.replyPlaceholder}
                    rows={3}
                    data-testid={`textarea-admin-review-reply-${row.id}`}
                  />
                  <Button
                    size="sm"
                    onClick={() =>
                      updateMutation.mutate({
                        id: row.id,
                        adminReply: (replyDraftById[row.id] ?? row.adminReply ?? "").trim() || null,
                      })
                    }
                    data-testid={`button-admin-review-reply-${row.id}`}
                  >
                    <Send className="h-4 w-4" />
                    {copy.sendReply}
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

