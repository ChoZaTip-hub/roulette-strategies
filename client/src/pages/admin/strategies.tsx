import { useState, useEffect, useRef, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useI18n, type TranslationKeys } from "@/lib/i18n";
import {
  Plus, Pencil, Trash2, Loader2, Save, Target, Pause, Play,
  RotateCcw, ChevronDown, Check, BarChart3,
} from "lucide-react";
import {
  ROULETTE_NUMBERS,
  STRATEGY_RECOMMENDED_COUNT_OPTIONS,
  coerceStrategyRecommendedCount,
  getNumberColor,
} from "@shared/schema";
import type { Strategy, StrategyVersion, StrategyRule, User, Wallet as WalletType } from "@shared/schema";
import type { StrategyDescriptionTranslationSaveInfo } from "@shared/strategyDescription";

type AdminSaveStrategyResponse = {
  strategy: Strategy;
  descriptionTranslation: StrategyDescriptionTranslationSaveInfo;
};

function adminRecommendedCountProgressionHint(
  t: TranslationKeys["adminStrategies"],
  n: number,
): string | null {
  switch (n) {
    case 2:
      return t.recommendedCountTwoProgression;
    case 3:
      return t.recommendedCountThreeProgression;
    case 5:
      return t.recommendedCountFiveProgression;
    case 6:
      return t.recommendedCountSixProgression;
    case 9:
      return t.recommendedCountNineProgression;
    case 12:
      return t.recommendedCountTwelveProgression;
    case 15:
      return t.recommendedCountFifteenProgression;
    default:
      return null;
  }
}

type AdminRuleTable = { id: number; name: string; sortOrder: number; rules: StrategyRule[] };

type FullStrategy = Strategy & {
  latestVersion: StrategyVersion & {
    tables?: { id: number; name: string; sortOrder: number; sourceAdminTableId?: number | null; rules: StrategyRule[] }[];
    rules?: StrategyRule[];
  };
};

type StrategyPlayStatRow = {
  strategyId: number;
  sessionCount: number;
};

type AdminUser = Omit<User, "passwordHash"> & { wallet: WalletType | null };

function formatUserContactLine(u: { email?: string | null; phone?: string | null }): string {
  const e = u.email?.trim();
  const p = u.phone?.trim();
  if (e && p) return `${e} · ${p}`;
  return e || p || "";
}

function StrategyForm({
  strategy,
  onClose,
}: {
  strategy?: FullStrategy;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const { t, language } = useI18n();
  const isEdit = !!strategy;

  const { data: adminTables = [] } = useQuery<AdminRuleTable[]>({
    queryKey: ["/api/admin/tables"],
  });

  const [name, setName] = useState(strategy?.name ?? "");
  const [description, setDescription] = useState(strategy?.latestVersion?.descriptionSnapshot ?? "");
  const [priceUnits, setPriceUnits] = useState(strategy?.priceUnits ?? 10);
  const [recommendedCount, setRecommendedCount] = useState(() =>
    coerceStrategyRecommendedCount(strategy?.latestVersion?.recommendedCount ?? 5),
  );
  const initialChipCap = strategy?.latestVersion?.winLimit ?? 0;
  const [chipWinCapEnabled, setChipWinCapEnabled] = useState(initialChipCap > 0);
  const [chipWinCapAmount, setChipWinCapAmount] = useState(initialChipCap > 0 ? initialChipCap : 50);
  const [maxWins, setMaxWins] = useState(strategy?.latestVersion?.maxWins ?? 1);
  const [repurchaseCooldownHours, setRepurchaseCooldownHours] = useState(
    strategy?.repurchaseCooldownHours ?? 24,
  );
  const [selectedTableIds, setSelectedTableIds] = useState<number[]>([]);
  const [selectedPreviewTableId, setSelectedPreviewTableId] = useState<string>("");

  /** Hydrate once per strategy version open — avoids resetting when user temporarily clears all checkboxes. */
  const tableSelectionHydratedKey = useRef<string | null>(null);

  const mutation = useMutation({
    mutationFn: async (): Promise<AdminSaveStrategyResponse> => {
      const winLimit = chipWinCapEnabled
        ? Math.max(1, Math.floor(Number(chipWinCapAmount)) || 1)
        : 0;
      const payload = {
        name,
        description,
        priceUnits,
        recommendedCount,
        winLimit,
        maxWins,
        repurchaseCooldownHours: Math.min(8760, Math.max(0, Math.floor(repurchaseCooldownHours) || 0)),
        selectedTableIds,
        tables: [],
      };

      if (isEdit) {
        const res = await apiRequest("PUT", `/api/admin/strategies/${strategy.id}`, payload);
        return (await res.json()) as AdminSaveStrategyResponse;
      }
      const res = await apiRequest("POST", "/api/admin/strategies", payload);
      return (await res.json()) as AdminSaveStrategyResponse;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/strategies"] });
      queryClient.invalidateQueries({ queryKey: ["/api/strategies/available"] });
      queryClient.invalidateQueries({ queryKey: ["/api/strategies/catalog"] });
      queryClient.invalidateQueries({ queryKey: ["/api/purchases/playable"] });
      const meta = data.descriptionTranslation;
      if (description.trim() && meta && !meta.saved && meta.reason !== "empty_description") {
        const parts = [
          meta.reason,
          meta.httpStatus != null ? `HTTP ${meta.httpStatus}` : "",
          "detail" in meta && meta.detail ? meta.detail : "",
        ].filter(Boolean);
        toast({
          variant: "destructive",
          title:
            language === "ru"
              ? "Стратегия сохранена, но автоперевод в БД не записался"
              : "Strategy saved, but auto-translate was not stored",
          description: parts.join(" · ").slice(0, 900),
        });
      } else {
        toast({ title: isEdit ? t.adminStrategies.updated : t.adminStrategies.created });
      }
      onClose();
    },
    onError: (error: Error) => {
      toast({ title: t.adminStrategies.error, description: error.message, variant: "destructive" });
    },
  });

  useEffect(() => {
    if (!isEdit || !strategy) {
      tableSelectionHydratedKey.current = null;
      return;
    }
    if (adminTables.length === 0) return;

    const hydrateKey = `${strategy.id}-${strategy.latestVersion?.versionNumber ?? 0}`;
    if (tableSelectionHydratedKey.current === hydrateKey) return;

    const versionTables = strategy.latestVersion?.tables ?? [];
    const fromSource = versionTables
      .map((tb) => tb.sourceAdminTableId)
      .filter((id): id is number => typeof id === "number");

    let resolved = fromSource;
    if (resolved.length === 0 && versionTables.length > 0) {
      resolved = versionTables
        .map((tb) => adminTables.find((a) => a.name === tb.name && a.sortOrder === tb.sortOrder)?.id)
        .filter((id): id is number => typeof id === "number");
    }

    const uniqueResolved = resolved.filter((id, idx, arr) => arr.indexOf(id) === idx);
    setSelectedTableIds(uniqueResolved);
    setSelectedPreviewTableId(uniqueResolved.length > 0 ? String(uniqueResolved[0]) : "");
    tableSelectionHydratedKey.current = hydrateKey;
  }, [isEdit, strategy?.id, strategy?.latestVersion?.versionNumber, adminTables, strategy]);

  useEffect(() => {
    if (selectedTableIds.length === 0) {
      setSelectedPreviewTableId("");
      return;
    }
    if (!selectedPreviewTableId || !selectedTableIds.includes(Number(selectedPreviewTableId))) {
      setSelectedPreviewTableId(String(selectedTableIds[0]));
    }
  }, [selectedTableIds, selectedPreviewTableId]);

  const selectedPreviewTable = adminTables.find(
    (tb) => selectedTableIds.includes(tb.id) && String(tb.id) === selectedPreviewTableId,
  );
  const toggleSelectedTable = (id: number) => {
    setSelectedTableIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const selectedTablesLabelByLang: Record<string, string> = {
    en: "Selected tables",
    ru: "Выбранные таблицы",
    es: "Tablas seleccionadas",
    fr: "Tables sélectionnées",
    de: "Ausgewählte Tabellen",
    pt: "Tabelas selecionadas",
    zh: "已选表格",
    id: "Tabel terpilih",
    tr: "Seçilen tablolar",
    th: "ตารางที่เลือก",
    vi: "Bảng đã chọn",
    km: "តារាងដែលបានជ្រើស",
    ms: "Jadual dipilih",
    tl: "Mga napiling table",
    ar: "الجداول المحددة",
  };
  const selectedTablesLabel = selectedTablesLabelByLang[language] ?? selectedTablesLabelByLang.en;

  return (
    <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>{t.adminStrategies.strategyName}</Label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.adminStrategies.strategyNamePlaceholder}
            data-testid="input-strategy-name"
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label>{t.adminStrategies.description}</Label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t.adminStrategies.descriptionPlaceholder}
            rows={3}
            data-testid="input-strategy-description"
          />
        </div>
        <div className="space-y-2">
          <Label>{t.adminStrategies.priceUnits}</Label>
          <Input
            type="number"
            value={priceUnits}
            onChange={(e) => setPriceUnits(parseInt(e.target.value) || 0)}
            data-testid="input-strategy-price"
          />
        </div>
        <div className="space-y-2">
          <Label>{t.adminStrategies.recommendedCount}</Label>
          <Select
            value={String(recommendedCount)}
            onValueChange={(v) => setRecommendedCount(coerceStrategyRecommendedCount(Number(v)))}
          >
            <SelectTrigger
              className="w-full font-sans tracking-normal text-base md:text-sm"
              data-testid="select-strategy-recommended-count"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="font-sans tracking-normal text-base md:text-sm">
              {STRATEGY_RECOMMENDED_COUNT_OPTIONS.map((n) => {
                const progressionHint = adminRecommendedCountProgressionHint(t.adminStrategies, n);
                return (
                  <SelectItem
                    key={n}
                    value={String(n)}
                    className="font-sans tracking-normal text-base md:text-sm"
                  >
                    <span className="inline-flex flex-wrap items-baseline gap-x-1.5 gap-y-0">
                      <span>{n}</span>
                      {progressionHint ? (
                        <span className="text-muted-foreground text-xs font-normal">{progressionHint}</span>
                      ) : null}
                    </span>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
          {recommendedCount === 15 ? (
            <p className="text-xs text-muted-foreground leading-relaxed">
              {t.adminStrategies.recommendedFifteenModeHint}
            </p>
          ) : null}
        </div>
        <div className="space-y-3 md:col-span-2 rounded-md border border-border/60 bg-muted/15 p-3">
          <div className="flex items-start gap-3">
            <Checkbox
              id="admin-chip-win-cap"
              checked={chipWinCapEnabled}
              onCheckedChange={(c) => {
                const on = c === true;
                setChipWinCapEnabled(on);
                if (on && chipWinCapAmount < 1) {
                  setChipWinCapAmount(50);
                }
              }}
              data-testid="checkbox-strategy-chip-win-cap"
            />
            <div className="space-y-1 min-w-0 flex-1">
              <Label htmlFor="admin-chip-win-cap" className="cursor-pointer leading-snug font-medium">
                {t.adminStrategies.maxWonChipsCheckbox}
              </Label>
              <p className="text-xs text-muted-foreground leading-relaxed">{t.adminStrategies.maxWonChipsHint}</p>
            </div>
          </div>
          {chipWinCapEnabled ? (
            <div className="pl-7 space-y-2 pt-1">
              <Label htmlFor="admin-chip-win-cap-value">{t.adminStrategies.maxWonChipsAmount}</Label>
              <Input
                id="admin-chip-win-cap-value"
                type="number"
                min={1}
                value={chipWinCapAmount}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10);
                  setChipWinCapAmount(Number.isFinite(v) ? Math.max(1, v) : 1);
                }}
                data-testid="input-strategy-chip-win-cap"
                className="max-w-[220px]"
              />
            </div>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label>{t.adminStrategies.maxWins}</Label>
          <Input
            type="number"
            min={1}
            value={maxWins}
            onChange={(e) => setMaxWins(Math.max(1, parseInt(e.target.value) || 1))}
            data-testid="input-strategy-max-wins"
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label>{t.adminStrategies.repurchaseCooldownHours}</Label>
          <Input
            type="number"
            min={0}
            max={8760}
            value={repurchaseCooldownHours}
            onChange={(e) => setRepurchaseCooldownHours(parseInt(e.target.value, 10) || 0)}
            data-testid="input-strategy-repurchase-cooldown-hours"
          />
          <p className="text-xs text-muted-foreground">{t.adminStrategies.repurchaseCooldownHoursHint}</p>
        </div>
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="outline" className="w-[240px] justify-between" data-testid="select-table">
                  <span className="truncate">{t.adminStrategies.selectTable}</span>
                  <ChevronDown className="h-4 w-4 opacity-70" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-[280px]">
                <DropdownMenuLabel>{t.adminStrategies.selectTable}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {adminTables.map((tb) => {
                  const checked = selectedTableIds.includes(tb.id);
                  return (
                    <button
                      key={tb.id}
                      type="button"
                      className="w-full flex items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-sm text-left hover:bg-accent hover:text-accent-foreground"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleSelectedTable(tb.id);
                      }}
                    >
                      <span className="truncate">{tb.name}</span>
                      <span className="h-4 w-4 flex items-center justify-center">
                        {checked ? <Check className="h-4 w-4" /> : null}
                      </span>
                    </button>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>

          </div>
        </div>
        <div className="rounded-md border border-border p-3 mb-3">
          <p className="text-sm font-medium mb-2">{selectedTablesLabel}</p>
          {selectedTableIds.length === 0 ? (
            <p className="text-xs text-muted-foreground">—</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {adminTables
                .filter((tb) => selectedTableIds.includes(tb.id))
                .map((tb) => (
                  <button
                    key={tb.id}
                    type="button"
                    onClick={() => setSelectedPreviewTableId(String(tb.id))}
                    className={`inline-flex items-center rounded-md border px-2 py-1 text-xs transition-colors ${
                      String(tb.id) === selectedPreviewTableId
                        ? "border-amber-500/70 bg-amber-500/15 text-amber-200"
                        : "border-border bg-muted/40 hover:bg-muted/70"
                    }`}
                  >
                    {tb.name}
                  </button>
                ))}
            </div>
          )}
        </div>
        {selectedPreviewTable && selectedTableIds.includes(selectedPreviewTable.id) && (
          <>
            <div className="space-y-2">
              {ROULETTE_NUMBERS.map((num) => {
                const color = getNumberColor(num);
                const existing = selectedPreviewTable.rules.find((r) => r.lastNumber === num);
                const value = existing ? (existing.recommendedNumbers as number[]).join(", ") : "";
                return (
                  <div key={num} className="flex items-center gap-3">
                    <div
                      className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 ${
                        color === "red" ? "bg-red-600" : color === "black" ? "bg-gray-800 dark:bg-gray-700" : "bg-green-600"
                      }`}
                    >
                      {num}
                    </div>
                    <Input value={value} readOnly placeholder={t.adminStrategies.rulePlaceholder} className="flex-1 bg-muted/30" />
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <Button
        onClick={() => mutation.mutate()}
        disabled={mutation.isPending || !name.trim() || selectedTableIds.length === 0}
        className="w-full"
        data-testid="button-save-strategy"
      >
        {mutation.isPending ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Save className="mr-2 h-4 w-4" />
        )}
        {isEdit ? t.adminStrategies.saveNewVersion : t.adminStrategies.createSubmit}
      </Button>
    </div>
  );
}

export default function AdminStrategies() {
  const { toast } = useToast();
  const { t } = useI18n();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<FullStrategy | undefined>();

  const [resetStrategyId, setResetStrategyId] = useState<number | null>(null);
  const [resetUserSearch, setResetUserSearch] = useState("");

  const { data: strategies, isLoading } = useQuery<FullStrategy[]>({
    queryKey: ["/api/admin/strategies"],
  });

  const { data: playStats = [], isLoading: playStatsLoading } = useQuery<StrategyPlayStatRow[]>({
    queryKey: ["/api/admin/strategies/play-stats"],
  });

  const statsByStrategyId = useMemo(() => {
    const m = new Map<number, StrategyPlayStatRow>();
    for (const r of playStats) m.set(r.strategyId, r);
    return m;
  }, [playStats]);

  const strategyPlayStatsRows = useMemo(() => {
    if (!strategies?.length) return [];
    return [...strategies]
      .map((s) => ({
        strategy: s,
        sessionCount: statsByStrategyId.get(s.id)?.sessionCount ?? 0,
      }))
      .sort((a, b) => b.sessionCount - a.sessionCount);
  }, [strategies, statsByStrategyId]);

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/admin/strategies/${id}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/strategies"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/strategies/play-stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/strategies/available"] });
      queryClient.invalidateQueries({ queryKey: ["/api/purchases/playable"] });
      toast({ title: t.adminStrategies.deleted });
    },
    onError: (error: Error) => {
      toast({ title: t.adminStrategies.error, description: error.message, variant: "destructive" });
    },
  });

  const pauseMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: number; isActive: boolean }) => {
      const res = await apiRequest("PATCH", `/api/admin/strategies/${id}/active`, { isActive });
      return res.json();
    },
    onSuccess: (_, { isActive }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/strategies"] });
      queryClient.invalidateQueries({ queryKey: ["/api/strategies/available"] });
      queryClient.invalidateQueries({ queryKey: ["/api/strategies/catalog"] });
      queryClient.invalidateQueries({ queryKey: ["/api/purchases/playable"] });
      toast({ title: isActive ? t.adminStrategies.resumed : t.adminStrategies.paused });
    },
    onError: (error: Error) => {
      toast({ title: t.adminStrategies.error, description: error.message, variant: "destructive" });
    },
  });

  const handleEdit = (s: FullStrategy) => {
    setEditing(s);
    setDialogOpen(true);
  };

  const handleCreate = () => {
    setEditing(undefined);
    setDialogOpen(true);
  };

  type AdminUsersListResponse = { users: AdminUser[]; total: number; page: number; pageSize: number };

  const { data: resetUsersPayload, isLoading: resetUsersLoading } = useQuery<AdminUsersListResponse>({
    queryKey: ["/api/admin/users", resetUserSearch, resetStrategyId],
    enabled: resetStrategyId !== null,
    queryFn: async () => {
      const params = new URLSearchParams();
      if (resetUserSearch.trim()) params.set("search", resetUserSearch.trim());
      params.set("page", "1");
      params.set("pageSize", "100");
      const res = await fetch(`/api/admin/users?${params.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch users");
      return res.json();
    },
  });
  const resetUsers = resetUsersPayload?.users ?? [];

  const resetTimerMutation = useMutation({
    mutationFn: async ({ strategyId, userId }: { strategyId: number; userId: number }) => {
      const res = await apiRequest(
        "POST",
        `/api/admin/strategies/${strategyId}/reset-timer`,
        { userId }
      );
      return res.json();
    },
    onSuccess: () => {
      toast({ title: t.adminStrategies.resetTimerSuccess });
      setResetStrategyId(null);
      setResetUserSearch("");
    },
    onError: (error: Error) => {
      toast({ title: t.adminStrategies.error, description: error.message, variant: "destructive" });
    },
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <Target className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold" data-testid="text-admin-strategies-title">{t.adminStrategies.title}</h1>
        </div>
        <Dialog
          open={dialogOpen}
          onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) setEditing(undefined);
          }}
        >
          <DialogTrigger asChild>
            <Button onClick={handleCreate} data-testid="button-create-strategy">
              <Plus className="mr-2 h-4 w-4" /> {t.adminStrategies.create}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editing ? t.adminStrategies.editTitle : t.adminStrategies.createTitle}</DialogTitle>
            </DialogHeader>
            <StrategyForm
              key={`${editing?.id ?? "new"}-${editing?.latestVersion?.versionNumber ?? 0}`}
              strategy={editing}
              onClose={() => setDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {!isLoading && strategies && strategies.length > 0 && (
        <Card className="mb-6" data-testid="card-admin-strategy-play-stats">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <BarChart3 className="h-4 w-4 text-primary shrink-0" />
              {t.adminStrategies.playStatsTitle}
            </CardTitle>
            <p className="text-sm text-muted-foreground">{t.adminStrategies.playStatsHint}</p>
          </CardHeader>
          <CardContent className="pt-0">
            {playStatsLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t.adminStrategies.playStatsStrategy}</TableHead>
                    <TableHead className="text-right w-28">
                      {t.adminStrategies.playStatsSessions}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {strategyPlayStatsRows.map(({ strategy, sessionCount }) => (
                    <TableRow key={strategy.id}>
                      <TableCell className="font-medium" translate="no">
                        {strategy.name}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{sessionCount}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      <Dialog
        open={resetStrategyId !== null}
        onOpenChange={(open) => {
          if (!open) {
            setResetStrategyId(null);
            setResetUserSearch("");
          }
        }}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{t.adminStrategies.resetTimerDialogTitle}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label className="text-xs sm:text-sm font-medium mb-2 block">{t.adminUsers.searchPlaceholder}</Label>
              <Input
                placeholder={t.adminUsers.searchPlaceholder}
                value={resetUserSearch}
                onChange={(e) => setResetUserSearch(e.target.value)}
                className="w-full"
                data-testid="input-search-reset-users"
              />
            </div>

            {resetUsersLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : resetUsers.length > 0 ? (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {resetUsers.map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between gap-3 p-2 rounded-md bg-muted/40"
                    data-testid={`row-reset-user-${u.id}`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">
                        {formatUserContactLine(u)}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {u.role}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={resetTimerMutation.isPending}
                      onClick={() => {
                        if (!resetStrategyId) return;
                        resetTimerMutation.mutate({ strategyId: resetStrategyId, userId: u.id });
                      }}
                      data-testid={`button-reset-timer-${u.id}`}
                    >
                      {t.adminStrategies.resetTimerAction}
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-muted-foreground">
                {t.adminStrategies.resetTimerNoUsers}
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
      ) : strategies && strategies.length > 0 ? (
        <div className="space-y-3">
          {strategies.map((s) => {
            const v = s.latestVersion;
            return (
              <Card key={s.id} data-testid={`card-admin-strategy-${s.id}`}>
                <CardContent className="relative p-4">
                  <div className="relative flex flex-wrap items-center justify-between gap-4">
                    <div className="flex-1 min-w-0 pb-11 md:pb-0">
                      <div className="mb-1">
                        <h3 translate="no" className="font-semibold leading-snug whitespace-normal wrap-break-word pr-32 md:pr-0">
                          {s.name}
                        </h3>
                        <div className="absolute right-0 top-0 flex flex-col items-end gap-1 text-right md:static md:flex-row md:items-center md:gap-2">
                          <Badge variant="secondary">v{v?.versionNumber ?? 1}</Badge>
                          {s.isActive ? (
                            <Badge className="bg-green-600 text-white">{t.adminStrategies.active}</Badge>
                          ) : (
                            <Badge variant="secondary">{t.adminStrategies.paused}</Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-start gap-1 text-sm text-muted-foreground md:flex-row md:flex-wrap md:gap-4">
                        <span>{t.strategies.price}: {s.priceUnits} {t.topup.units}</span>
                        <span>
                          {t.adminStrategies.maxWins}: {v?.maxWins ?? 1}
                        </span>
                        <span>{t.play.recommendedChipReserve}: 980</span>
                        <span>{t.adminStrategies.recommendedCount}: {v?.recommendedCount ?? 5}</span>
                      </div>
                    </div>
                    <div className="absolute right-0 bottom-0 flex items-center gap-2 md:static">
                      <Button
                        size="icon"
                        variant="ghost"
                        title={s.isActive ? t.adminStrategies.pause : t.adminStrategies.resume}
                        onClick={() => pauseMutation.mutate({ id: s.id, isActive: !s.isActive })}
                        disabled={pauseMutation.isPending}
                        data-testid={`button-pause-strategy-${s.id}`}
                      >
                        {s.isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        title={t.adminStrategies.resetTimerMenuLabel}
                        onClick={() => {
                          setResetStrategyId(s.id);
                          setResetUserSearch("");
                        }}
                        disabled={resetTimerMutation.isPending}
                        data-testid={`button-reset-timer-strategy-${s.id}`}
                      >
                        <RotateCcw className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleEdit(s)}
                        data-testid={`button-edit-strategy-${s.id}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => deleteMutation.mutate(s.id)}
                        disabled={deleteMutation.isPending}
                        title={t.adminStrategies.delete}
                        data-testid={`button-delete-strategy-${s.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-1">{t.adminStrategies.noStrategiesTitle}</h3>
            <p className="text-sm text-muted-foreground">{t.adminStrategies.noStrategiesDesc}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
