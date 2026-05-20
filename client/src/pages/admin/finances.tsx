import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useI18n, type Language } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BadgeDollarSign, ChevronLeft, ChevronRight, Coins, Search, Clock3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { paginationPageItems } from "@/lib/paginationPageItems";
import { FreeflowAdminTools } from "@/components/admin/freeflow-admin-tools";

type AdminTopupRow = {
  id: number;
  userId: number;
  userEmail: string;
  unitsAmount: number;
  status: string;
  paymentMethod: "CARD" | "CRYPTO" | "ADMIN";
  createdByAdminId: number | null;
  createdAt: string;
  confirmedAt: string | null;
  note: string | null;
};
type DvnetMempoolRow = {
  id: number;
  txRef: string;
  userId: number | null;
  storeExternalId: string | null;
  amountUsd: number | null;
  blockchain: string | null;
  currency: string | null;
  status: "PENDING_CONFIRMATION" | "CONFIRMED" | string;
  topupId: number | null;
  createdAt: string;
  confirmedAt: string | null;
};

type TopupCreditFilter = "CONFIRMED" | "PENDING" | "EXPIRED";

type PeriodSummary = {
  totalAll: number;
  totalConfirmed: number;
  totalPending: number;
  totalExpired: number;
  countAll: number;
  countConfirmed: number;
  countPending: number;
  countExpired: number;
};

const LOCALE_BY_LANGUAGE: Record<Language, string> = {
  en: "en-US",
  ru: "ru-RU",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
  pt: "pt-BR",
  zh: "zh-CN",
  id: "id-ID",
  tr: "tr-TR",
};

function formatMonthYearWords(ym: string, language: Language): string {
  const [y, m] = ym.split("-").map((x) => parseInt(x, 10));
  const d = new Date(y, m - 1, 1);
  return new Intl.DateTimeFormat(LOCALE_BY_LANGUAGE[language] ?? "en-US", {
    month: "long",
    year: "numeric",
  }).format(d);
}

function currentLocalMonthYm(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

const ADMIN_FINANCES_TOPUPS_PAGE_SIZE = 40;

function signedUnits(n: number): string {
  return n > 0 ? `+${n}` : `${n}`;
}

export default function AdminFinances() {
  const { language, t } = useI18n();
  const mempoolTitle = t.adminFinances.mempoolTitle ?? "DV.net Mempool";
  const mempoolStatusLabel = t.adminFinances.mempoolStatus ?? "Status";
  const mempoolStatusAll = t.adminFinances.mempoolStatusAll ?? "All statuses";
  const mempoolStatusPending = t.adminFinances.mempoolStatusPending ?? "Pending confirmation";
  const mempoolStatusConfirmed = t.adminFinances.mempoolStatusConfirmed ?? "Confirmed";
  const mempoolUserPrefix = t.adminFinances.mempoolUserPrefix ?? "user";
  const mempoolNoUser = t.adminFinances.mempoolNoUser ?? "no user";
  const mempoolNoEvents = t.adminFinances.mempoolNoEvents ?? "No mempool events for selected period";
  const mempoolTopupPrefix = t.adminFinances.mempoolTopupPrefix ?? "topup";
  const receivedSummary = t.adminFinances.receivedSummary ?? "Received";
  const [search, setSearch] = useState("");
  const [method, setMethod] = useState<"ALL" | AdminTopupRow["paymentMethod"]>("ALL");
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");
  const [mempoolStatus, setMempoolStatus] = useState<"ALL" | "PENDING_CONFIRMATION" | "CONFIRMED">("ALL");
  const [topupCredit, setTopupCredit] = useState<TopupCreditFilter>("CONFIRMED");
  const [topupsPage, setTopupsPage] = useState(1);

  useEffect(() => {
    setTopupsPage(1);
  }, [search, method, fromDate, toDate, topupCredit]);

  const { data, isLoading } = useQuery<{
    rows: AdminTopupRow[];
    summary: PeriodSummary;
    monthSummary: { monthYm: string; totalAll: number };
    topupsTotal: number;
    topupsPage: number;
    topupsPageSize: number;
  }>({
    queryKey: [
      "/api/admin/finances/topups",
      search,
      method,
      fromDate,
      toDate,
      topupCredit,
      currentLocalMonthYm(),
      topupsPage,
    ],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (method !== "ALL") params.set("paymentMethod", method);
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);
      params.set("status", topupCredit);
      params.set("monthYm", currentLocalMonthYm());
      params.set("page", String(topupsPage));
      const url = `/api/admin/finances/topups?${params.toString()}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch finances");
      return res.json();
    },
  });

  const topupsTotal = data?.topupsTotal ?? 0;
  const topupsPageSize = data?.topupsPageSize ?? ADMIN_FINANCES_TOPUPS_PAGE_SIZE;
  const totalTopupPages = Math.max(1, Math.ceil(topupsTotal / topupsPageSize));

  useEffect(() => {
    if (data == null) return;
    if (topupsPage > totalTopupPages) setTopupsPage(totalTopupPages);
  }, [data, topupsPage, totalTopupPages]);

  const { data: mempoolData, isLoading: mempoolLoading } = useQuery<{ rows: DvnetMempoolRow[] }>({
    queryKey: ["/api/admin/finances/dvnet-mempool", search, fromDate, toDate, mempoolStatus],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);
      if (mempoolStatus !== "ALL") params.set("status", mempoolStatus);
      const url = `/api/admin/finances/dvnet-mempool${params.toString() ? `?${params.toString()}` : ""}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch DV.net mempool");
      return res.json();
    },
  });

  const creditLineLabel =
    topupCredit === "CONFIRMED"
      ? receivedSummary
      : topupCredit === "PENDING"
        ? (t.adminFinances.pendingSummary ?? "Pending")
        : (t.adminFinances.expiredSummary ?? "Cancelled");

  const creditLineAmount = data?.summary
    ? topupCredit === "CONFIRMED"
      ? data.summary.totalConfirmed
      : topupCredit === "PENDING"
        ? data.summary.totalPending
        : data.summary.totalExpired
    : 0;

  const monthSummaryYm = data?.monthSummary?.monthYm ?? currentLocalMonthYm();
  const monthWords = formatMonthYearWords(monthSummaryYm, language);
  const totalMonthBadgeText = (t.adminFinances.totalSummaryForMonth ?? "Total for {month}").replace(
    "{month}",
    monthWords,
  );

  const topupStatusLabel = (status: string) => {
    if (status === "CONFIRMED") return t.adminFinances.topupStatusConfirmed ?? "CONFIRMED";
    if (status === "PENDING") return t.adminFinances.topupStatusPending ?? "PENDING";
    if (status === "EXPIRED") return t.adminFinances.topupStatusExpired ?? "EXPIRED";
    return status;
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-8 min-w-0 overflow-x-hidden">
      <div className="mb-6 sm:mb-8 min-w-0">
        <h1 className="inline-flex items-center gap-2 text-xl sm:text-2xl font-display font-bold tracking-wide">
          <BadgeDollarSign className="h-5 w-5 sm:h-6 sm:w-6 shrink-0 text-amber-500/80" aria-hidden />
          <span>{t.adminFinances.title}</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">{t.adminFinances.subtitle}</p>
      </div>

      <div className="mb-4">
        <FreeflowAdminTools />
      </div>

      <Card className="mb-4 min-w-0 max-w-full">
        <CardContent className="p-4 sm:p-6 min-w-0 max-w-full overflow-hidden">
          <div className="flex flex-col gap-3 sm:gap-4 min-w-0">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 min-w-0">
              <div className="md:col-span-2 min-w-0">
                <Label className="text-xs sm:text-sm font-medium mb-2 block">{t.adminFinances.search}</Label>
                <div className="relative min-w-0">
                  <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9 w-full min-w-0 max-w-full"
                    placeholder={t.adminFinances.searchPlaceholder}
                  />
                </div>
              </div>
              <div className="min-w-0">
                <Label className="text-xs sm:text-sm font-medium mb-2 block">{t.adminFinances.method}</Label>
                <Select value={method} onValueChange={(v) => setMethod(v as "ALL" | AdminTopupRow["paymentMethod"])}>
                  <SelectTrigger className="w-full min-w-0 max-w-full font-description font-normal normal-case tracking-wide text-sm data-placeholder:font-description">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="font-description">
                    <SelectItem
                      value="ALL"
                      className="font-description font-normal normal-case tracking-normal text-sm"
                    >
                      {t.adminFinances.methodAll}
                    </SelectItem>
                    <SelectItem
                      value="CARD"
                      className="font-description font-normal normal-case tracking-normal text-sm"
                    >
                      {t.topup.methodCard}
                    </SelectItem>
                    <SelectItem
                      value="CRYPTO"
                      className="font-description font-normal normal-case tracking-normal text-sm"
                    >
                      {t.topup.methodCrypto}
                    </SelectItem>
                    <SelectItem
                      value="ADMIN"
                      className="font-description font-normal normal-case tracking-normal text-sm"
                    >
                      {t.topup.methodAdmin}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Моб.: Зачисление → С → По; ПК: одна строка С | По | Зачисление */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 min-w-0 w-full">
              <div className="order-2 min-w-0 max-w-full md:order-none">
                <Label className="text-xs sm:text-sm font-medium mb-2 block">{t.adminFinances.dateFrom}</Label>
                <div className="min-w-0 w-full max-w-full overflow-hidden rounded-md border border-input bg-background shadow-xs">
                  <Input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="w-full min-w-0 max-w-full border-0 bg-transparent font-description shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 h-9 px-2.5 sm:px-3 text-sm"
                  />
                </div>
              </div>
              <div className="order-3 min-w-0 max-w-full md:order-none">
                <Label className="text-xs sm:text-sm font-medium mb-2 block">{t.adminFinances.dateTo}</Label>
                <div className="min-w-0 w-full max-w-full overflow-hidden rounded-md border border-input bg-background shadow-xs">
                  <Input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="w-full min-w-0 max-w-full border-0 bg-transparent font-description shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 h-9 px-2.5 sm:px-3 text-sm"
                  />
                </div>
              </div>
              <div className="order-1 min-w-0 max-w-full md:order-none">
                <Label className="text-xs sm:text-sm font-medium mb-2 block">
                  {t.adminFinances.topupCreditLabel ?? "Credit status"}
                </Label>
                <Select
                  value={topupCredit}
                  onValueChange={(v) => setTopupCredit(v as TopupCreditFilter)}
                >
                  <SelectTrigger className="w-full min-w-0 max-w-full font-description font-normal normal-case tracking-wide text-sm data-placeholder:font-description">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="font-description">
                    <SelectItem value="CONFIRMED" className="font-description font-normal text-sm">
                      {t.adminFinances.topupCreditSuccess ?? "Successful"}
                    </SelectItem>
                    <SelectItem value="PENDING" className="font-description font-normal text-sm">
                      {t.adminFinances.topupCreditPending ?? "Pending"}
                    </SelectItem>
                    <SelectItem value="EXPIRED" className="font-description font-normal text-sm">
                      {t.adminFinances.topupCreditExpired ?? "Cancelled"}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="min-w-0 max-w-full">
        <CardHeader className="px-3 sm:px-6 pb-2 sm:pb-3">
          <CardTitle className="text-sm sm:text-base font-serif flex items-center gap-2">
            <Coins className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-amber-500/80" aria-hidden />
            <span>{t.adminFinances.topups}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6 min-w-0">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-12 w-full min-w-0" />)}
            </div>
          ) : data ? (
            <>
              <div className="mb-4 min-w-0">
                <div className="flex flex-wrap gap-2 min-w-0">
                  <Badge variant="secondary" className="text-[10px] sm:text-xs max-w-full whitespace-normal">
                    {creditLineLabel}: {signedUnits(creditLineAmount)} {t.topup.units}
                  </Badge>
                  <Badge variant="outline" className="text-[10px] sm:text-xs max-w-full whitespace-normal">
                    {totalMonthBadgeText}: {data.monthSummary?.totalAll ?? 0} {t.topup.units}
                  </Badge>
                </div>
              </div>

              {data.rows.length > 0 ? (
                <>
                  <div className="space-y-2 min-w-0">
                    {data.rows.map((row) => (
                      <div
                        key={row.id}
                        className="flex flex-row items-start sm:items-center justify-between gap-3 p-3 rounded-md bg-muted/40 min-w-0"
                      >
                        <div className="min-w-0 flex-1 pr-2 overflow-hidden">
                          <div className="text-sm font-medium break-all sm:truncate leading-snug">
                            {row.userEmail}
                          </div>
                          <div className="text-[11px] text-muted-foreground mt-1 min-w-0 space-y-1">
                            <div className="min-w-0">{new Date(row.createdAt).toLocaleString()}</div>
                            {row.note ? (
                              <div className="min-w-0 max-w-full break-words [overflow-wrap:anywhere] leading-snug text-pretty [word-break:break-word]">
                                {row.note}
                              </div>
                            ) : null}
                          </div>
                        </div>
                        <div className="flex flex-col gap-1.5 items-end shrink-0 sm:flex-row sm:items-center sm:gap-2">
                          <Badge variant="outline" className="text-[10px] sm:text-xs w-fit">
                            {row.paymentMethod === "CRYPTO"
                              ? t.topup.methodCrypto
                              : row.paymentMethod === "ADMIN"
                                ? t.topup.methodAdmin
                                : t.topup.methodCard}
                          </Badge>
                          <Badge
                            className={`text-[10px] sm:text-xs w-fit ${row.unitsAmount < 0 ? "bg-red-800 text-white hover:bg-red-800" : ""}`}
                          >
                            {row.unitsAmount > 0 ? "+" : ""}
                            {row.unitsAmount} {t.topup.units}
                          </Badge>
                          <Badge
                            variant={row.status === "CONFIRMED" ? "default" : "secondary"}
                            className={`text-[10px] sm:text-xs w-fit ${row.status === "CONFIRMED" ? "bg-green-700 text-white" : ""}`}
                          >
                            {topupStatusLabel(row.status)}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                  {totalTopupPages > 1 ? (
                    <div
                      className="flex flex-wrap items-center justify-center gap-2 pt-4"
                      data-testid="admin-finances-topups-pagination"
                    >
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 shrink-0 [&_svg]:size-4"
                        disabled={topupsPage <= 1 || isLoading}
                        onClick={() => setTopupsPage((p) => Math.max(1, p - 1))}
                        aria-label="Previous page"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden />
                      </Button>
                      {paginationPageItems(topupsPage, totalTopupPages).map((item, idx) =>
                        item === "gap" ? (
                          <span key={`gap-${idx}`} className="px-1 text-sm text-muted-foreground select-none">
                            …
                          </span>
                        ) : (
                          <Button
                            key={item}
                            type="button"
                            variant={topupsPage === item ? "default" : "outline"}
                            size="sm"
                            className={cn(
                              "min-w-9 px-2 text-sm font-normal normal-case tracking-normal tabular-nums",
                              isLoading && "pointer-events-none opacity-50",
                            )}
                            disabled={isLoading}
                            onClick={() => setTopupsPage(item)}
                            aria-current={topupsPage === item ? "page" : undefined}
                            data-testid={`admin-finances-topups-page-${item}`}
                          >
                            {item}
                          </Button>
                        ),
                      )}
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 shrink-0 [&_svg]:size-4"
                        disabled={topupsPage >= totalTopupPages || isLoading}
                        onClick={() => setTopupsPage((p) => Math.min(totalTopupPages, p + 1))}
                        aria-label="Next page"
                      >
                        <ChevronRight className="h-4 w-4" aria-hidden />
                      </Button>
                    </div>
                  ) : null}
                </>
              ) : (
                <p className="text-xs sm:text-sm text-muted-foreground text-center py-6">{t.adminFinances.empty}</p>
              )}
            </>
          ) : (
            <p className="text-xs sm:text-sm text-muted-foreground text-center py-6">{t.adminFinances.empty}</p>
          )}
        </CardContent>
      </Card>

      <Card className="mt-4 min-w-0 max-w-full">
        <CardHeader className="px-3 sm:px-6 pb-2 sm:pb-3">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between min-w-0">
            <CardTitle className="text-sm sm:text-base font-serif flex items-center gap-2 shrink-0 min-w-0">
              <Clock3 className="h-4 w-4 shrink-0" aria-hidden />
              {mempoolTitle}
            </CardTitle>
            <div className="w-full sm:w-auto sm:min-w-[12rem] shrink-0 min-w-0">
              <Label className="text-xs sm:text-sm font-medium mb-2 block">{mempoolStatusLabel}</Label>
              <Select value={mempoolStatus} onValueChange={(v) => setMempoolStatus(v as typeof mempoolStatus)}>
                <SelectTrigger className="w-full min-w-0 max-w-full font-description font-normal normal-case tracking-wide text-sm data-placeholder:font-description">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="font-description">
                  <SelectItem
                    value="ALL"
                    className="font-description font-normal normal-case tracking-normal text-sm"
                  >
                    {mempoolStatusAll}
                  </SelectItem>
                  <SelectItem
                    value="PENDING_CONFIRMATION"
                    className="font-description font-normal normal-case tracking-normal text-sm"
                  >
                    {mempoolStatusPending}
                  </SelectItem>
                  <SelectItem
                    value="CONFIRMED"
                    className="font-description font-normal normal-case tracking-normal text-sm"
                  >
                    {mempoolStatusConfirmed}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6 min-w-0">
          {mempoolLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full min-w-0" />)}
            </div>
          ) : mempoolData?.rows?.length ? (
            <div className="space-y-2 min-w-0">
              {mempoolData.rows.map((row) => (
                <div
                  key={row.id}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3 p-3 rounded-md bg-muted/40 min-w-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{row.txRef}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {row.storeExternalId ? `${mempoolUserPrefix}:${row.storeExternalId}` : `${mempoolUserPrefix}:${mempoolNoUser}`}
                      {row.blockchain ? ` · ${row.blockchain}` : ""}
                      {row.currency ? ` ${row.currency}` : ""}
                      {typeof row.amountUsd === "number" ? ` · $${row.amountUsd}` : ""}
                      {` · ${new Date(row.createdAt).toLocaleString()}`}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap sm:justify-end shrink-0">
                    <Badge
                      variant={row.status === "CONFIRMED" ? "default" : "secondary"}
                      className={`text-[10px] sm:text-xs ${row.status === "CONFIRMED" ? "bg-green-700 text-white" : ""}`}
                    >
                      {row.status === "CONFIRMED" ? mempoolStatusConfirmed : mempoolStatusPending}
                    </Badge>
                    {row.topupId ? (
                      <Badge variant="outline" className="text-[10px] sm:text-xs">
                        {mempoolTopupPrefix} #{row.topupId}
                      </Badge>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs sm:text-sm text-muted-foreground text-center py-6">{mempoolNoEvents}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
