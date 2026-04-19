import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient, throwIfResNotOk } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/lib/i18n";
import {
  Users,
  Search,
  Plus,
  Minus,
  Loader2,
  Wallet,
  Trash2,
  Ban,
  ShieldOff,
  BarChart3,
  X,
  Layers,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { User, Wallet as WalletType } from "@shared/schema";
import { cn } from "@/lib/utils";

type AdminUser = Omit<User, "passwordHash"> & { wallet: WalletType | null };

type PurchaseHistoryRow = {
  id: number;
  purchasedAt: string;
  priceUnits: number;
  consumedAt: string | null;
  strategyName: string;
  strategyId: number;
  versionNumber: number;
  chipsWon: number | null;
};

type StrategyManagementPayload = {
  strategies: { id: number; name: string; priceUnits: number; latestVersionId: number }[];
  ownedStrategyIds: number[];
};

const BLOCK_KEYS = ["1d", "3d", "1w", "1m", "forever"] as const;

const USERS_PAGE_SIZE = 20;

function isBlocked(u: AdminUser): boolean {
  return !!(u.blockedUntil && new Date(u.blockedUntil) > new Date());
}

function formatUserDialogLabel(u: { email?: string | null; phone?: string | null }): string {
  const e = u.email?.trim();
  const p = u.phone?.trim();
  if (e && p) return `${e} · ${p}`;
  return e || p || "";
}

/** Page numbers with gaps for ellipsis rendering (1-based). */
function paginationPageItems(current: number, totalPages: number): (number | "gap")[] {
  if (totalPages <= 1) return [];
  if (totalPages <= 9) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const set = new Set<number>([1, totalPages, current, current - 1, current + 1]);
  Array.from(set).forEach((p) => {
    if (p < 1 || p > totalPages) set.delete(p);
  });
  const sorted = Array.from(set).sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  let prev = 0;
  for (const p of sorted) {
    if (prev > 0 && p - prev > 1) out.push("gap");
    out.push(p);
    prev = p;
  }
  return out;
}

function UserContactHeading({ u }: { u: AdminUser }) {
  const e = u.email?.trim();
  const p = u.phone?.trim();
  if (e && p) {
    return (
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="font-medium wrap-break-word" data-testid={`text-user-email-${u.id}`}>
          {e}
        </span>
        <span
          className="font-medium tabular-nums text-muted-foreground wrap-break-word"
          data-testid={`text-user-phone-${u.id}`}
        >
          {p}
        </span>
      </div>
    );
  }
  return (
    <span className="font-medium wrap-break-word" data-testid={`text-user-email-${u.id}`}>
      {e || p || ""}
    </span>
  );
}

export default function AdminUsers() {
  const { toast } = useToast();
  const { t } = useI18n();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [topupDialog, setTopupDialog] = useState<AdminUser | null>(null);
  const [topupAmount, setTopupAmount] = useState("100");
  const [deductDialog, setDeductDialog] = useState<AdminUser | null>(null);
  const [deductAmount, setDeductAmount] = useState("50");
  const [blockDialog, setBlockDialog] = useState<AdminUser | null>(null);
  const [blockDuration, setBlockDuration] = useState("1d");
  const [deleteConfirm, setDeleteConfirm] = useState<AdminUser | null>(null);
  const [statsUser, setStatsUser] = useState<AdminUser | null>(null);
  const [manageUser, setManageUser] = useState<AdminUser | null>(null);

  useEffect(() => {
    setPage(1);
  }, [search]);

  type AdminUsersListResponse = {
    users: AdminUser[];
    total: number;
    page: number;
    pageSize: number;
  };

  const { data: usersPayload, isLoading } = useQuery<AdminUsersListResponse>({
    queryKey: ["/api/admin/users", search, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      params.set("page", String(page));
      params.set("pageSize", String(USERS_PAGE_SIZE));
      const res = await fetch(`/api/admin/users?${params.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch users");
      return res.json();
    },
  });

  const users = usersPayload?.users ?? [];
  const totalUsers = usersPayload?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalUsers / USERS_PAGE_SIZE));

  useEffect(() => {
    if (!usersPayload || isLoading) return;
    const tp = Math.max(1, Math.ceil(usersPayload.total / usersPayload.pageSize));
    if (page > tp) setPage(tp);
  }, [usersPayload, isLoading, page]);

  const { data: online } = useQuery<{ count: number; windowSeconds: number }>({
    queryKey: ["/api/admin/online-count"],
    queryFn: async () => {
      const res = await fetch("/api/admin/online-count", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch online count");
      return res.json();
    },
    refetchInterval: 3000,
  });

  const {
    data: purchaseHistory,
    isLoading: purchaseHistoryLoading,
    isError: purchaseHistoryError,
    error: purchaseHistoryErrorDetail,
  } = useQuery<PurchaseHistoryRow[]>({
    queryKey: ["/api/admin/users/purchase-history", statsUser?.id ?? 0],
    queryFn: async () => {
      const res = await fetch(`/api/admin/users/${statsUser!.id}/purchase-history`, { credentials: "include" });
      await throwIfResNotOk(res);
      const json: unknown = await res.json();
      if (!Array.isArray(json)) {
        throw new Error("Invalid response: expected purchase history array");
      }
      return json as PurchaseHistoryRow[];
    },
    enabled: Boolean(statsUser),
  });

  const purchaseHistoryList = Array.isArray(purchaseHistory) ? purchaseHistory : [];

  const { data: strategyPanel, isLoading: strategyPanelLoading } = useQuery<StrategyManagementPayload>({
    queryKey: ["/api/admin/users/strategy-management", manageUser?.id ?? 0],
    queryFn: async () => {
      const res = await fetch(`/api/admin/users/${manageUser!.id}/strategy-management`, { credentials: "include" });
      await throwIfResNotOk(res);
      return res.json();
    },
    enabled: Boolean(manageUser),
  });

  const grantStrategyMutation = useMutation({
    mutationFn: async ({ userId, strategyId }: { userId: number; strategyId: number }) => {
      await apiRequest("POST", `/api/admin/users/${userId}/grant-strategy`, { strategyId });
      return { userId };
    },
    onSuccess: ({ userId }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users/strategy-management", userId] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users/purchase-history", userId] });
      toast({ title: t.adminUsers.grantStrategySuccess });
    },
    onError: (error: Error) => {
      const desc =
        error.message === "User already has this strategy"
          ? t.adminUsers.userAlreadyHasStrategy
          : error.message === "Strategy not found or inactive"
            ? t.adminUsers.strategyNotAvailable
            : error.message;
      toast({ title: t.adminUsers.error, description: desc, variant: "destructive" });
    },
  });

  const revokeStrategyMutation = useMutation({
    mutationFn: async ({ userId, strategyId }: { userId: number; strategyId: number }) => {
      const res = await apiRequest("POST", `/api/admin/users/${userId}/revoke-strategy`, { strategyId });
      const body = (await res.json()) as { removed: number };
      return { userId, removed: body.removed };
    },
    onSuccess: ({ userId, removed }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users/strategy-management", userId] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users/purchase-history", userId] });
      if (removed > 0) {
        toast({ title: t.adminUsers.revokeStrategySuccess });
      }
    },
    onError: (error: Error) => {
      toast({ title: t.adminUsers.error, description: error.message, variant: "destructive" });
    },
  });

  const topupMutation = useMutation({
    mutationFn: async ({ userId, amount }: { userId: number; amount: number }) => {
      const res = await apiRequest("POST", `/api/admin/users/${userId}/topup`, { amount });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      setTopupDialog(null);
      toast({ title: t.adminUsers.unitsAdded });
    },
    onError: (error: Error) => {
      toast({ title: t.adminUsers.error, description: error.message, variant: "destructive" });
    },
  });

  const deductMutation = useMutation({
    mutationFn: async ({ userId, amount }: { userId: number; amount: number }) => {
      const res = await apiRequest("POST", `/api/admin/users/${userId}/deduct`, { amount });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      setDeductDialog(null);
      toast({ title: t.adminUsers.unitsDeducted });
    },
    onError: (error: Error) => {
      const desc =
        error.message === "Insufficient balance" ? t.adminUsers.insufficientBalance : error.message;
      toast({ title: t.adminUsers.error, description: desc, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (userId: number) => {
      await apiRequest("DELETE", `/api/admin/users/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      setDeleteConfirm(null);
      toast({ title: t.adminUsers.userDeleted });
    },
    onError: (error: Error) => {
      toast({ title: t.adminUsers.error, description: error.message, variant: "destructive" });
    },
  });

  const blockMutation = useMutation({
    mutationFn: async ({ userId, duration }: { userId: number; duration: string }) => {
      const res = await apiRequest("POST", `/api/admin/users/${userId}/block`, { duration });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      setBlockDialog(null);
      toast({ title: t.adminUsers.userBlocked });
    },
    onError: (error: Error) => {
      toast({ title: t.adminUsers.error, description: error.message, variant: "destructive" });
    },
  });

  const unblockMutation = useMutation({
    mutationFn: async (userId: number) => {
      await apiRequest("POST", `/api/admin/users/${userId}/unblock`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: t.adminUsers.userUnblocked });
    },
    onError: (error: Error) => {
      toast({ title: t.adminUsers.error, description: error.message, variant: "destructive" });
    },
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between gap-3 mb-8">
        <div className="flex items-center gap-3">
          <Users className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold" data-testid="text-admin-users-title">{t.nav.users}</h1>
        </div>
        <div className="flex items-center gap-2" data-testid="text-online-count">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.12)]" />
          <div className="leading-tight">
            <div className="text-sm text-muted-foreground">
              {t.adminUsers.onlineNow}: <span className="font-semibold text-foreground">{online?.count ?? 0}</span>
            </div>
            <div className="text-[11px] text-muted-foreground/80">
              {t.adminUsers.onlineWindow(online?.windowSeconds ?? 60)}
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t.adminUsers.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-search-users"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)}
        </div>
      ) : users.length > 0 ? (
        <div className="space-y-2">
          {users.map((u) => (
            <Card key={u.id} data-testid={`card-user-${u.id}`}>
              <CardContent className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <UserContactHeading u={u} />
                      <Badge variant={u.role === "ADMIN" ? "default" : "secondary"}>
                        {u.role}
                      </Badge>
                      {isBlocked(u) && (
                        <Badge variant="destructive">{t.adminUsers.blockedUntil} {new Date(u.blockedUntil!).toLocaleDateString()}</Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <span>{t.adminUsers.balanceLabel}: {u.wallet?.balanceUnits ?? 0} {t.topup.units}</span>
                      <span>{t.adminUsers.joinedLabel}: {new Date(u.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setStatsUser(u)}
                      data-testid={`button-user-stats-${u.id}`}
                    >
                      <BarChart3 className="mr-1 h-3 w-3" />
                      {t.adminUsers.userStatistics}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setManageUser(u)}
                      data-testid={`button-user-strategies-${u.id}`}
                    >
                      <Layers className="mr-1 h-3 w-3" />
                      {t.adminUsers.userStrategyManagement}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setTopupDialog(u);
                        setTopupAmount("100");
                      }}
                      data-testid={`button-topup-user-${u.id}`}
                    >
                      <Plus className="mr-1 h-3 w-3" /> {t.adminUsers.addUnits}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setDeductDialog(u);
                        setDeductAmount("50");
                      }}
                      disabled={(u.wallet?.balanceUnits ?? 0) < 1}
                      data-testid={`button-deduct-user-${u.id}`}
                    >
                      <Minus className="mr-1 h-3 w-3" /> {t.adminUsers.deductUnits}
                    </Button>
                    {u.role !== "ADMIN" && (
                      <>
                        {isBlocked(u) ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => unblockMutation.mutate(u.id)}
                            disabled={unblockMutation.isPending}
                          >
                            <ShieldOff className="mr-1 h-3 w-3" /> {t.adminUsers.unblock}
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setBlockDialog(u);
                              setBlockDuration("1d");
                            }}
                          >
                            <Ban className="mr-1 h-3 w-3" /> {t.adminUsers.block}
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setDeleteConfirm(u)}
                        >
                          <Trash2 className="mr-1 h-3 w-3" /> {t.adminUsers.delete}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {totalPages > 1 && (
            <div
              className="flex flex-wrap items-center justify-center gap-2 pt-4 text-sm text-muted-foreground"
              data-testid="admin-users-pagination"
            >
              <button
                type="button"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
                disabled={page <= 1 || isLoading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden />
              </button>
              {paginationPageItems(page, totalPages).map((item, idx) =>
                item === "gap" ? (
                  <span key={`gap-${idx}`} className="px-1 select-none">
                    …
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    className={cn(
                      "min-w-9 rounded-md px-2 py-1 font-normal tabular-nums transition-colors",
                      page === item
                        ? "bg-muted/80 font-medium text-foreground"
                        : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                      isLoading && "pointer-events-none opacity-50",
                    )}
                    disabled={isLoading}
                    onClick={() => setPage(item)}
                    aria-current={page === item ? "page" : undefined}
                    data-testid={`admin-users-page-${item}`}
                  >
                    {item}
                  </button>
                ),
              )}
              <button
                type="button"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
                disabled={page >= totalPages || isLoading}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
          )}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-1">{t.adminUsers.noUsersTitle}</h3>
            <p className="text-sm text-muted-foreground">
              {search ? t.adminUsers.noUsersMatch : t.adminUsers.noUsersYet}
            </p>
          </CardContent>
        </Card>
      )}

      <Dialog open={!!topupDialog} onOpenChange={() => setTopupDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t.adminUsers.addUnitsTo} {topupDialog ? formatUserDialogLabel(topupDialog) : ""}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Wallet className="h-4 w-4" />
              {t.adminUsers.currentBalance}: {topupDialog?.wallet?.balanceUnits ?? 0} {t.topup.units}
            </div>
            <div className="space-y-2">
              <Label>{t.adminUsers.amountLabel}</Label>
              <Input
                type="number"
                min="1"
                value={topupAmount}
                onChange={(e) => setTopupAmount(e.target.value)}
                data-testid="input-admin-topup-amount"
              />
            </div>
            <Button
              className="w-full lining-nums"
              onClick={() =>
                topupDialog &&
                topupMutation.mutate({
                  userId: topupDialog.id,
                  amount: parseInt(topupAmount) || 0,
                })
              }
              disabled={topupMutation.isPending}
              data-testid="button-admin-topup-submit"
            >
              {topupMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Plus className="mr-2 h-4 w-4" />
              )}
              <span className="font-classic text-sm font-bold tracking-wide uppercase">
                {`${t.adminUsers.add} ${topupAmount} ${t.topup.units}`}
              </span>
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deductDialog} onOpenChange={() => setDeductDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t.adminUsers.deductUnitsFrom} {deductDialog ? formatUserDialogLabel(deductDialog) : ""}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Wallet className="h-4 w-4" />
              {t.adminUsers.currentBalance}: {deductDialog?.wallet?.balanceUnits ?? 0} {t.topup.units}
            </div>
            <div className="space-y-2">
              <Label>{t.adminUsers.amountLabel}</Label>
              <Input
                type="number"
                min="1"
                max={deductDialog?.wallet?.balanceUnits ?? undefined}
                value={deductAmount}
                onChange={(e) => setDeductAmount(e.target.value)}
                data-testid="input-admin-deduct-amount"
              />
            </div>
            <Button
              variant="destructive"
              className="w-full lining-nums"
              onClick={() =>
                deductDialog &&
                deductMutation.mutate({
                  userId: deductDialog.id,
                  amount: parseInt(deductAmount, 10) || 0,
                })
              }
              disabled={deductMutation.isPending}
              data-testid="button-admin-deduct-submit"
            >
              {deductMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Minus className="mr-2 h-4 w-4" />
              )}
              <span className="font-classic text-sm font-bold tracking-wide uppercase">
                {`${t.adminUsers.deduct} ${deductAmount} ${t.topup.units}`}
              </span>
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!blockDialog} onOpenChange={() => setBlockDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.adminUsers.blockDialogTitle}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {blockDialog && (
              <p className="text-sm text-muted-foreground">
                {formatUserDialogLabel(blockDialog)} — {t.adminUsers.blockDialogHint}
              </p>
            )}
            <div className="space-y-2">
              <Label>{t.adminUsers.durationLabel}</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {BLOCK_KEYS.map((key) => (
                  <Button
                    key={key}
                    variant={blockDuration === key ? "default" : "outline-solid"}
                    size="sm"
                    className="justify-start"
                    onClick={() => setBlockDuration(key)}
                  >
                    {key === "1d" ? t.adminUsers.duration1d : key === "3d" ? t.adminUsers.duration3d : key === "1w" ? t.adminUsers.duration1w : key === "1m" ? t.adminUsers.duration1m : t.adminUsers.durationForever}
                  </Button>
                ))}
              </div>
            </div>
            <Button
              className="w-full"
              onClick={() =>
                blockDialog &&
                blockMutation.mutate({ userId: blockDialog.id, duration: blockDuration })
              }
              disabled={blockMutation.isPending}
            >
              {blockMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Ban className="mr-2 h-4 w-4" />
              )}
              {t.adminUsers.blockSubmit}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!statsUser}
        onOpenChange={(open) => {
          if (!open) setStatsUser(null);
        }}
      >
        <DialogContent
          className="flex max-h-[90vh] w-full max-w-lg flex-col gap-4 overflow-hidden p-6"
          data-testid="dialog-user-purchase-history"
        >
          <DialogHeader className="shrink-0 space-y-0 text-left">
            <DialogTitle>
              {t.adminUsers.purchaseHistoryTitle} — {statsUser ? formatUserDialogLabel(statsUser) : ""}
            </DialogTitle>
          </DialogHeader>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain pr-1">
            {purchaseHistoryError ? (
              <p className="text-sm text-destructive py-4 wrap-break-word">
                {t.adminUsers.error}
                {purchaseHistoryErrorDetail instanceof Error && purchaseHistoryErrorDetail.message
                  ? `: ${purchaseHistoryErrorDetail.message}`
                  : ""}
              </p>
            ) : purchaseHistoryLoading ? (
              <Skeleton className="h-24 w-full" />
            ) : purchaseHistoryList.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4">{t.adminUsers.purchaseHistoryEmpty}</p>
            ) : (
              <ul className="space-y-3 text-sm">
                {purchaseHistoryList.map((row) => (
                  <li
                    key={row.id}
                    className="rounded-md border border-border/60 p-3"
                    data-testid={`purchase-history-row-${row.id}`}
                  >
                    <div className="font-medium">{row.strategyName}</div>
                    <div className="mt-1 grid gap-1 text-xs text-muted-foreground sm:grid-cols-2">
                      <span>
                        {t.adminUsers.purchaseHistoryDate}:{" "}
                        <span className="text-foreground">{new Date(row.purchasedAt).toLocaleString()}</span>
                      </span>
                      <span>
                        {t.adminUsers.purchaseHistoryVersion}:{" "}
                        <span className="text-foreground">v{row.versionNumber}</span>
                      </span>
                      <span>
                        {t.adminUsers.purchaseHistoryPrice}:{" "}
                        <span className="text-foreground">
                          {row.priceUnits} {t.topup.units}
                        </span>
                      </span>
                      <span>
                        {t.adminUsers.purchaseHistoryStatus}:{" "}
                        <span className="text-foreground">
                          {row.consumedAt ? t.adminUsers.purchaseStatusUsed : t.adminUsers.purchaseStatusPlayable}
                        </span>
                      </span>
                      {row.consumedAt ? (
                        <span className="sm:col-span-2">
                          {t.adminUsers.purchaseHistoryChipsWon}:{" "}
                          <span
                            className={
                              row.chipsWon == null
                                ? "text-muted-foreground"
                                : row.chipsWon > 0
                                  ? "text-green-600 font-medium"
                                  : row.chipsWon < 0
                                    ? "text-red-600 font-medium"
                                    : "text-foreground font-medium"
                            }
                          >
                            {row.chipsWon == null
                              ? "—"
                              : `${row.chipsWon > 0 ? "+" : ""}${row.chipsWon}`}
                          </span>
                        </span>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!manageUser}
        onOpenChange={(open) => {
          if (!open) setManageUser(null);
        }}
      >
        <DialogContent
          className="flex max-h-[90vh] w-full max-w-lg flex-col gap-4 overflow-hidden p-6"
          data-testid="dialog-user-strategy-management"
        >
          <DialogHeader className="shrink-0 space-y-0 text-left">
            <DialogTitle>
              {t.adminUsers.strategyManagementTitle} — {manageUser ? formatUserDialogLabel(manageUser) : ""}
            </DialogTitle>
          </DialogHeader>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain pr-1">
            {strategyPanelLoading || !manageUser || !strategyPanel ? (
              <Skeleton className="h-24 w-full" />
            ) : strategyPanel.strategies.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4">{t.adminUsers.strategyManagementEmpty}</p>
            ) : (
              <ul className="space-y-2">
                {strategyPanel.strategies.map((s) => {
                  const owned = strategyPanel.ownedStrategyIds.includes(s.id);
                  const grantBusy =
                    grantStrategyMutation.isPending &&
                    grantStrategyMutation.variables?.strategyId === s.id &&
                    grantStrategyMutation.variables?.userId === manageUser.id;
                  const revokeBusy =
                    revokeStrategyMutation.isPending &&
                    revokeStrategyMutation.variables?.strategyId === s.id &&
                    revokeStrategyMutation.variables?.userId === manageUser.id;
                  return (
                    <li
                      key={s.id}
                      className="flex items-center justify-between gap-2 rounded-md border border-border/60 p-3"
                      data-testid={`admin-user-strategy-row-${s.id}`}
                    >
                      <div className="min-w-0">
                        <div className="font-medium truncate">{s.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {s.priceUnits} {t.topup.units}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {!owned && (
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            className="h-8 w-8"
                            aria-label={t.adminUsers.grantStrategyAria}
                            title={t.adminUsers.grantStrategyAria}
                            disabled={grantBusy}
                            data-testid={`button-grant-strategy-${manageUser.id}-${s.id}`}
                            onClick={() =>
                              grantStrategyMutation.mutate({ userId: manageUser.id, strategyId: s.id })
                            }
                          >
                            {grantBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                          </Button>
                        )}
                        {owned && (
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            aria-label={t.adminUsers.revokeStrategyAria}
                            title={t.adminUsers.revokeStrategyAria}
                            disabled={revokeBusy}
                            data-testid={`button-revoke-strategy-${manageUser.id}-${s.id}`}
                            onClick={() =>
                              revokeStrategyMutation.mutate({ userId: manageUser.id, strategyId: s.id })
                            }
                          >
                            {revokeBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
                          </Button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.adminUsers.deleteConfirmTitle}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {deleteConfirm && (
              <p className="text-sm text-muted-foreground">
                {t.adminUsers.deleteConfirmMessage}
              </p>
            )}
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
                {t.adminUsers.cancel}
              </Button>
              <Button
                variant="destructive"
                onClick={() => deleteConfirm && deleteMutation.mutate(deleteConfirm.id)}
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="mr-2 h-4 w-4" />
                )}
                {t.adminUsers.delete}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
