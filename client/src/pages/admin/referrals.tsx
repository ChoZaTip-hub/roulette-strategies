import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useI18n } from "@/lib/i18n";
import { apiRequest, queryClient, throwIfResNotOk } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Search, Loader2, UserPlus } from "lucide-react";
import { format } from "date-fns";
import { formatAdminUserContactPrimary } from "@/lib/admin-user-contact";

type ReferralSummaryRow = {
  id: number;
  email: string | null;
  phone: string | null;
  telegramUsername: string | null;
  telegramUserId: string | null;
  referralCode: string;
  invitedCount: number;
  rewardedDirectCount: number;
  unitsFromDirect: number;
  unitsFromIndirect: number;
  adminBonusPercent: number;
  nextTierPercent: number;
  nextTotalPercent: number;
};

type ReferralDetail = {
  user: {
    id: number;
    email: string | null;
    phone: string | null;
    telegramUsername: string | null;
    telegramUserId: string | null;
    referralCode: string;
    referredByUserId: number | null;
    referredByEmail: string | null;
    referredByPhone: string | null;
    referredByTelegramUsername: string | null;
    referredByTelegramUserId: string | null;
    adminBonusPercent: number;
  };
  invitedCount: number;
  rewardedDirectCount: number;
  unitsFromDirect: number;
  unitsFromIndirect: number;
  nextTierPercent: number;
  nextTotalPercent: number;
  invitees: {
    id: number;
    email: string | null;
    phone: string | null;
    telegramUsername: string | null;
    telegramUserId: string | null;
    createdAt: string;
    firstTopupRewarded: boolean;
  }[];
};

function formatPct(n: number): string {
  if (!Number.isFinite(n)) return "0";
  const rounded = Math.round(n * 100) / 100;
  if (Number.isInteger(rounded)) return String(rounded);
  return String(rounded);
}

export default function AdminReferrals() {
  const { t } = useI18n();
  const ar = t.adminReferrals;
  const contactLabel = (u: {
    email: string | null;
    phone: string | null;
    telegramUsername?: string | null;
    telegramUserId?: string | null;
  }) => formatAdminUserContactPrimary(u, t.adminUsers.telegramLoginById);
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [bonusDraft, setBonusDraft] = useState("0");

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(id);
  }, [search]);

  const { data: rows, isLoading: listLoading } = useQuery<ReferralSummaryRow[]>({
    queryKey: ["/api/admin/referrals", debouncedSearch],
    queryFn: async () => {
      const q = debouncedSearch ? `?search=${encodeURIComponent(debouncedSearch)}` : "";
      const res = await fetch(`/api/admin/referrals${q}`, { credentials: "include" });
      await throwIfResNotOk(res);
      return res.json();
    },
  });

  const { data: detail, isLoading: detailLoading } = useQuery<ReferralDetail>({
    queryKey: ["/api/admin/referrals/users", selectedId],
    queryFn: async () => {
      const res = await fetch(`/api/admin/referrals/users/${selectedId}`, { credentials: "include" });
      await throwIfResNotOk(res);
      return res.json();
    },
    enabled: selectedId != null,
  });

  useEffect(() => {
    if (detail?.user) {
      setBonusDraft(String(detail.user.adminBonusPercent ?? 0));
    }
  }, [detail?.user?.id, detail?.user?.adminBonusPercent]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const parsed = Number(bonusDraft.replace(",", "."));
      if (!Number.isFinite(parsed)) throw new Error("invalid");
      const res = await apiRequest("PATCH", `/api/admin/referrals/users/${selectedId}`, {
        referralAdminBonusPercent: parsed,
      });
      return (await res.json()) as ReferralDetail;
    },
    onSuccess: (d) => {
      queryClient.setQueryData(["/api/admin/referrals/users", selectedId], d);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/referrals"] });
      toast({ title: ar.bonusSaved });
    },
    onError: () => {
      toast({ title: ar.error, variant: "destructive" });
    },
  });

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
      <div className="mb-6 sm:mb-8 flex items-start gap-3">
        <UserPlus className="h-8 w-8 text-primary shrink-0 mt-0.5" aria-hidden />
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-bold tracking-wide">{ar.title}</h1>
          <p className="text-sm text-muted-foreground">{ar.subtitle}</p>
        </div>
      </div>

      <Card className="mb-4">
        <CardContent className="p-4 sm:p-6">
          <Label className="text-xs sm:text-sm font-medium mb-2 block">{ar.search}</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder={ar.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-testid="input-admin-referrals-search"
            />
          </div>
          <p className="text-xs text-muted-foreground mt-2">{ar.selectUserHint}</p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{ar.userList}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {listLoading ? (
              <div className="p-4 space-y-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : !rows?.length ? (
              <p className="p-4 text-sm text-muted-foreground">{ar.noUsers}</p>
            ) : (
              <ul className="max-h-[min(60vh,520px)] overflow-y-auto divide-y border-t">
                {rows.map((r) => {
                  const active = selectedId === r.id;
                  return (
                    <li key={r.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(r.id)}
                        className={`w-full text-left px-4 py-3 text-sm transition-colors hover:bg-muted/60 ${
                          active ? "bg-muted/80" : ""
                        }`}
                        data-testid={`button-referral-user-${r.id}`}
                      >
                        <div className="font-medium truncate">{contactLabel(r)}</div>
                        <div className="text-xs text-muted-foreground font-mono">{r.referralCode}</div>
                        <div className="text-xs text-muted-foreground mt-1 tabular-nums">
                          {ar.invitedRegistered}: {r.invitedCount} · {ar.tierLabel}: {formatPct(r.nextTierPercent)}% +{" "}
                          {ar.adminBonusLabel}: {formatPct(r.adminBonusPercent)}% → {formatPct(r.nextTotalPercent)}%
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{ar.detailTitle}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedId == null ? (
              <p className="text-sm text-muted-foreground">{ar.selectUserHint}</p>
            ) : detailLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : detail ? (
              <>
                <div className="text-sm space-y-1">
                  <p className="font-medium break-all">{contactLabel(detail.user)}</p>
                  <p>
                    <span className="text-muted-foreground">{ar.code}</span>{" "}
                    <span className="font-mono">{detail.user.referralCode}</span>
                  </p>
                  {detail.user.referredByUserId != null && (
                    <p className="text-xs text-muted-foreground break-all">
                      {ar.referredBy}:{" "}
                      <span className="text-foreground font-medium">
                        {formatAdminUserContactPrimary(
                          {
                            email: detail.user.referredByEmail,
                            phone: detail.user.referredByPhone,
                            telegramUsername: detail.user.referredByTelegramUsername,
                            telegramUserId: detail.user.referredByTelegramUserId,
                          },
                          t.adminUsers.telegramLoginById,
                          `#${detail.user.referredByUserId}`,
                        )}
                      </span>
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-muted-foreground">{ar.invitedRegistered}</p>
                    <p className="font-semibold tabular-nums text-lg">{detail.invitedCount}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">{ar.qualifiedFirstTopup}</p>
                    <p className="font-semibold tabular-nums text-lg">{detail.rewardedDirectCount}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">{ar.unitsDirect}</p>
                    <p className="font-semibold tabular-nums">{detail.unitsFromDirect}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">{ar.unitsIndirect}</p>
                    <p className="font-semibold tabular-nums">{detail.unitsFromIndirect}</p>
                  </div>
                </div>
                <div className="rounded-md border bg-muted/30 p-3 text-sm space-y-1">
                  <p className="tabular-nums">
                    <span className="text-muted-foreground">{ar.tierLabel}:</span>{" "}
                    {formatPct(detail.nextTierPercent)}% +{" "}
                    <span className="text-muted-foreground">{ar.adminBonusLabel}:</span>{" "}
                    {formatPct(detail.user.adminBonusPercent ?? 0)}% ={" "}
                    <span className="font-semibold">{formatPct(detail.nextTotalPercent)}%</span>{" "}
                    <span className="text-muted-foreground">({ar.totalEffective})</span>
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-bonus">{ar.adminBonusLabel}</Label>
                  <p className="text-xs text-muted-foreground">{ar.bonusHint}</p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Input
                      id="admin-bonus"
                      inputMode="decimal"
                      className="font-mono sm:max-w-[140px]"
                      value={bonusDraft}
                      onChange={(e) => setBonusDraft(e.target.value)}
                      data-testid="input-referral-admin-bonus"
                    />
                    <Button
                      type="button"
                      disabled={saveMutation.isPending}
                      onClick={() => saveMutation.mutate()}
                      data-testid="button-save-referral-bonus"
                    >
                      {saveMutation.isPending ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          …
                        </>
                      ) : (
                        ar.saveBonus
                      )}
                    </Button>
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-medium mb-2">{ar.inviteesTitle}</h3>
                  {!detail.invitees.length ? (
                    <p className="text-xs text-muted-foreground">{ar.inviteesEmpty}</p>
                  ) : (
                    <ul className="border rounded-md divide-y max-h-48 overflow-y-auto text-xs">
                      {detail.invitees.map((inv) => (
                        <li key={inv.id} className="px-3 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                          <span className="truncate">{contactLabel(inv)}</span>
                          <span className="text-muted-foreground shrink-0">
                            {format(new Date(inv.createdAt), "yyyy-MM-dd")}
                            {" · "}
                            {inv.firstTopupRewarded ? ar.firstTopupDone : ar.firstTopupPending}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">{ar.error}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
