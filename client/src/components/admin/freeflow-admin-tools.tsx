import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function FreeflowAdminTools() {
  const [topupId, setTopupId] = useState("");
  const [orderInfo, setOrderInfo] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [disputeAmount, setDisputeAmount] = useState("");
  const [disputeKind, setDisputeKind] = useState<"pay_in_research" | "pay_in_recalculate">(
    "pay_in_research",
  );
  const [disputeDesc, setDisputeDesc] = useState("");

  const { data: health } = useQuery({
    queryKey: ["/api/admin/billing/freeflow-health"],
    queryFn: async () => {
      const res = await fetch("/api/admin/billing/freeflow-health", { credentials: "include" });
      if (!res.ok) throw new Error("health");
      return res.json() as {
        configured?: boolean;
        apiPaymentMethods?: string[];
        exchangeRateUsdtRub?: string | null;
        amountMultiplier?: number;
        syncPaymentMethodsFromApi?: boolean;
      };
    },
  });

  const checkOrder = async () => {
    setActionMsg(null);
    setOrderInfo(null);
    const id = topupId.trim();
    if (!id) return;
    const res = await fetch(`/api/admin/billing/freeflow-order?topupId=${encodeURIComponent(id)}`, {
      credentials: "include",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setActionMsg(typeof data.message === "string" ? data.message : "Ошибка запроса");
      return;
    }
    setOrderInfo(JSON.stringify(data.order ?? data, null, 2));
  };

  const cancelOrder = async () => {
    setActionMsg(null);
    const id = parseInt(topupId.trim(), 10);
    if (!Number.isFinite(id)) {
      setActionMsg("Укажите ID пополнения");
      return;
    }
    const res = await fetch("/api/admin/billing/freeflow-order/cancel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ topupId: id }),
    });
    const data = await res.json().catch(() => ({}));
    setActionMsg(res.ok ? "Заказ отменён в FreeFlow" : (data.message as string) ?? "Ошибка");
    if (res.ok) void checkOrder();
  };

  const openDispute = async () => {
    setActionMsg(null);
    const id = parseInt(topupId.trim(), 10);
    if (!Number.isFinite(id) || !disputeAmount.trim()) {
      setActionMsg("Нужны ID пополнения и сумма спора");
      return;
    }
    const res = await fetch("/api/admin/billing/freeflow-dispute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        topupId: id,
        appealKind: disputeKind,
        description: disputeDesc,
        finalAmount: disputeAmount.trim(),
      }),
    });
    const data = await res.json().catch(() => ({}));
    setActionMsg(res.ok ? "Спор создан в FreeFlow" : (data.message as string) ?? "Ошибка");
  };

  if (health && health.configured === false) return null;

  return (
    <Card className="border-amber-500/25">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">FreeFlow (админ)</CardTitle>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Статус заказа, отмена зависшего processing, спор если оплата не зачислилась. Способы оплаты на
          чекауте — через Render (см. docs/FREEFLOW_API.md).
        </p>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        {health?.configured ? (
          <div className="text-xs text-muted-foreground space-y-1">
            {health.exchangeRateUsdtRub != null ? (
              <p>
                Курс API USDT–RUB: <strong>{health.exchangeRateUsdtRub}</strong> · на сайте 1 юнит ={" "}
                {health.amountMultiplier} ₽
              </p>
            ) : null}
            {health.apiPaymentMethods?.length ? (
              <p>Методы в API: {health.apiPaymentMethods.join(", ")}</p>
            ) : null}
            {health.syncPaymentMethodsFromApi ? (
              <p className="text-green-600 dark:text-green-400">FREEFLOW_SYNC_PAYMENT_METHODS включён</p>
            ) : (
              <p>Список методов из FREEFLOW_PAYMENT_METHODS (добавьте FREEFLOW_SYNC_PAYMENT_METHODS=1 на Render)</p>
            )}
          </div>
        ) : null}

        <div className="flex flex-wrap gap-2 items-end">
          <div className="space-y-1">
            <Label htmlFor="ff-topup-id">ID пополнения (наш)</Label>
            <Input
              id="ff-topup-id"
              className="w-32"
              value={topupId}
              onChange={(e) => setTopupId(e.target.value)}
              placeholder="123"
            />
          </div>
          <Button type="button" variant="secondary" onClick={checkOrder}>
            Статус в FreeFlow
          </Button>
          <Button type="button" variant="outline" onClick={cancelOrder}>
            Отменить заказ
          </Button>
        </div>

        {orderInfo ? (
          <pre className="text-[11px] bg-muted/40 rounded p-2 overflow-x-auto max-h-40">{orderInfo}</pre>
        ) : null}

        <div className="border-t border-border/60 pt-3 space-y-2">
          <p className="text-xs font-medium">Спор (dispute)</p>
          <div className="flex flex-wrap gap-2">
            <Select value={disputeKind} onValueChange={(v) => setDisputeKind(v as typeof disputeKind)}>
              <SelectTrigger className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pay_in_research">Поиск платежа</SelectItem>
                <SelectItem value="pay_in_recalculate">Перерасчёт</SelectItem>
              </SelectContent>
            </Select>
            <Input
              className="w-28"
              placeholder="Сумма ₽"
              value={disputeAmount}
              onChange={(e) => setDisputeAmount(e.target.value)}
            />
          </div>
          <Textarea
            placeholder="Комментарий к спору"
            value={disputeDesc}
            onChange={(e) => setDisputeDesc(e.target.value)}
            rows={2}
          />
          <Button type="button" size="sm" onClick={openDispute}>
            Создать спор
          </Button>
        </div>

        {actionMsg ? <p className="text-xs text-amber-600 dark:text-amber-400">{actionMsg}</p> : null}
      </CardContent>
    </Card>
  );
}
