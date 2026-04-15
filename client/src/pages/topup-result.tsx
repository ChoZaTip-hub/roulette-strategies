import { Link, useLocation } from "wouter";
import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";

type TopupResultPageProps = {
  status: "success" | "failed";
};

export default function TopupResultPage({ status }: TopupResultPageProps) {
  const { t } = useI18n();
  const [loc] = useLocation();

  const payloadStatus = useMemo(() => {
    if (typeof window === "undefined") return null;
    const q = new URLSearchParams(window.location.search);
    return q.get("status");
  }, [loc]);

  const isSuccess = status === "success";
  const title = isSuccess ? "Payment received" : "Payment not completed";
  const desc = isSuccess
    ? "If the provider already sent SUCCESS callback, units will appear in your balance shortly."
    : `Please try again or use another method.${payloadStatus ? ` Status: ${payloadStatus}` : ""}`;

  return (
    <div className="max-w-lg mx-auto px-3 sm:px-4 py-6 sm:py-10">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            {isSuccess ? (
              <CheckCircle2 className="h-5 w-5 text-green-600" />
            ) : (
              <XCircle className="h-5 w-5 text-destructive" />
            )}
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{desc}</p>
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/payment">{t.topup.title}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/dashboard">{t.nav.dashboard}</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
